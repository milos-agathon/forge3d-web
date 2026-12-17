use super::*;
use crate::runtime::offline::gpu::Target;
use std::cell::RefCell;

#[derive(Clone, Copy)]
pub(in crate::runtime) enum ScatterLayer {
    All,
    Opaque,
    Blend,
}

impl ScatterLayer {
    pub(super) fn includes(self, blended: bool, transmissive: bool) -> bool {
        match self {
            Self::All => true,
            Self::Opaque => !transmissive && !blended,
            Self::Blend => !transmissive && blended,
        }
    }
}

#[derive(Default)]
pub(super) struct Transmission {
    backdrop: RefCell<Option<Backdrop>>,
    world: RefCell<Option<Target>>,
    present: RefCell<Option<(wgpu::TextureFormat, wgpu::util::TextureBlitter)>>,
    display: RefCell<Option<OpticalPipelines>>,
    capture: RefCell<Option<OpticalPipelines>>,
    sampled: RefCell<Option<OpticalPipelines>>,
}

struct OpticalPipelines {
    features: ShaderFeatures,
    format: wgpu::TextureFormat,
    exposure: f32,
    samples: u32,
    layout: wgpu::BindGroupLayout,
    opaque: wgpu::RenderPipeline,
    blended: wgpu::RenderPipeline,
}

pub(in crate::runtime) struct TransmissionBackdrop {
    view: wgpu::TextureView,
    exposure: f32,
}

pub(in crate::runtime) struct OpticalTarget {
    pub format: wgpu::TextureFormat,
    pub capture: Option<CapturePass>,
    pub samples: u32,
    pub postfx: bool,
}

struct Backdrop {
    target: Target,
    downsample: wgpu::RenderPipeline,
    mips: Vec<(wgpu::BindGroup, wgpu::TextureView)>,
}

impl Backdrop {
    fn new(device: &wgpu::Device, world: &wgpu::Texture) -> Self {
        let size = world.size();
        let format = world.format();
        let mip_level_count = 1 + size.width.max(size.height).ilog2();
        let texture = device.create_texture(&wgpu::TextureDescriptor {
            label: Some("scatter-transmission-backdrop"),
            size,
            mip_level_count,
            sample_count: 1,
            dimension: wgpu::TextureDimension::D2,
            format,
            usage: wgpu::TextureUsages::COPY_DST
                | wgpu::TextureUsages::TEXTURE_BINDING
                | wgpu::TextureUsages::RENDER_ATTACHMENT,
            view_formats: &[],
        });
        let view = texture.create_view(&Default::default());
        let bindings = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: Some("scatter-transmission-downsample"),
            entries: &[wgpu::BindGroupLayoutEntry {
                binding: 0,
                visibility: wgpu::ShaderStages::FRAGMENT,
                ty: wgpu::BindingType::Texture {
                    sample_type: wgpu::TextureSampleType::Float { filterable: false },
                    view_dimension: wgpu::TextureViewDimension::D2,
                    multisampled: false,
                },
                count: None,
            }],
        });
        let layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
            label: Some("scatter-transmission-downsample"),
            bind_group_layouts: &[Some(&bindings)],
            immediate_size: 0,
        });
        let shader = device.create_shader_module(wgpu::include_wgsl!("transmission_mip.wgsl"));
        let downsample = device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
            label: Some("scatter-transmission-downsample"),
            layout: Some(&layout),
            vertex: wgpu::VertexState {
                module: &shader,
                entry_point: Some("vs_main"),
                compilation_options: Default::default(),
                buffers: &[],
            },
            fragment: Some(wgpu::FragmentState {
                module: &shader,
                entry_point: Some("fs_main"),
                compilation_options: Default::default(),
                targets: &[Some(wgpu::ColorTargetState {
                    format,
                    blend: None,
                    write_mask: wgpu::ColorWrites::ALL,
                })],
            }),
            primitive: Default::default(),
            depth_stencil: None,
            multisample: Default::default(),
            multiview_mask: None,
            cache: None,
        });
        let mip = |base_mip_level| texture.create_view(&wgpu::TextureViewDescriptor {
            base_mip_level,
            mip_level_count: Some(1),
            ..Default::default()
        });
        let mut previous = mip(0);
        let mut mips = Vec::new();
        for level in 1..mip_level_count {
            let source = device.create_bind_group(&wgpu::BindGroupDescriptor {
                label: Some("scatter-transmission-downsample"),
                layout: &bindings,
                entries: &[wgpu::BindGroupEntry {
                    binding: 0,
                    resource: wgpu::BindingResource::TextureView(&previous),
                }],
            });
            previous = mip(level);
            mips.push((source, previous.clone()));
        }
        Self { target: Target { texture, view }, downsample, mips }
    }

    fn copy_from(&self, encoder: &mut wgpu::CommandEncoder, source: &wgpu::Texture) {
        encoder.copy_texture_to_texture(
            source.as_image_copy(),
            self.target.texture.as_image_copy(),
            source.size(),
        );
        for (source, view) in &self.mips {
            let colors = [Some(wgpu::RenderPassColorAttachment {
                view,
                depth_slice: None,
                resolve_target: None,
                ops: wgpu::Operations {
                    load: wgpu::LoadOp::Clear(wgpu::Color::TRANSPARENT),
                    store: wgpu::StoreOp::Store,
                },
            })];
            let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: Some("scatter-transmission-downsample"),
                color_attachments: &colors,
                ..Default::default()
            });
            pass.set_pipeline(&self.downsample);
            pass.set_bind_group(0, source, &[]);
            pass.draw(0..3, 0..1);
        }
    }
}

fn target_view(cache: &RefCell<Option<Target>>, device: &wgpu::Device, texture: &wgpu::Texture, name: &str) -> wgpu::TextureView {
    let mut cache = cache.borrow_mut();
    if cache.as_ref().is_none_or(|cached| cached.texture.size() != texture.size() || cached.texture.format() != texture.format()) {
        *cache = Some(Target::new(device, name, texture.format(), texture.width(), texture.height()));
    }
    cache.as_ref().expect("allocated transmission target").view.clone()
}

impl ScatterResources {
    pub(crate) fn has_transmission(&self, runtime: &Forge3DRuntime) -> bool {
        let materials = &runtime.lighting.as_ref().expect("live lighting").material_state;
        self.batches.iter().any(|batch| transmissive(&batch.input, materials)
            && batch.levels.iter().chain(&batch.clusters).any(|draw| draw.count != 0))
    }

    /// The browser swap texture only promises render-attachment usage.
    /// Render glass scenes into a copyable world target when needed.
    pub(crate) fn transmission_world(&self, runtime: &Forge3DRuntime, output: &wgpu::TextureView) -> Option<wgpu::TextureView> {
        let texture = output.texture();
        if texture.usage().contains(wgpu::TextureUsages::COPY_SRC) {
            return None;
        }
        let device = &runtime.context.as_ref().expect("live context").device;
        Some(target_view(&self.transmission.world, device, texture, "scatter-transmission-world"))
    }

    pub(crate) fn present_transmission_world(
        &self, runtime: &Forge3DRuntime, encoder: &mut wgpu::CommandEncoder,
        source: &wgpu::TextureView, output: &wgpu::TextureView,
    ) {
        let device = &runtime.context.as_ref().expect("live context").device;
        let format = output.texture().format();
        let mut cached = self.transmission.present.borrow_mut();
        if cached.as_ref().is_none_or(|(cached_format, _)| *cached_format != format) {
            *cached = Some((format, wgpu::util::TextureBlitter::new(device, format)));
        }
        cached.as_ref().expect("allocated blitter").1.copy(device, encoder, source, output);
    }

    pub(crate) fn copy_transmission_backdrop(
        &self, runtime: &Forge3DRuntime, encoder: &mut wgpu::CommandEncoder, source: &wgpu::TextureView,
    ) -> TransmissionBackdrop {
        let device = &runtime.context.as_ref().expect("live context").device;
        let linear = crate::runtime::frame::coverage::optical_background(runtime, encoder, source.texture().size());
        let texture = linear.as_ref().unwrap_or(source).texture();
        let mut cache = self.transmission.backdrop.borrow_mut();
        if cache.as_ref().is_none_or(|cached| {
            cached.target.texture.size() != texture.size() || cached.target.texture.format() != texture.format()
        }) {
            *cache = Some(Backdrop::new(device, texture));
        }
        let backdrop = cache.as_ref().expect("allocated transmission backdrop");
        backdrop.copy_from(encoder, texture);
        TransmissionBackdrop {
            view: backdrop.target.view.clone(),
            exposure: linear.and(runtime.transmission_preview).map_or(0.0, |preview| preview.exposure_scale),
        }
    }

    pub(crate) fn draw_transmission(
        &self, pass: &mut wgpu::RenderPass<'_>, runtime: &Forge3DRuntime, backdrop: &TransmissionBackdrop,
        target: OpticalTarget,
    ) {
        let device = &runtime.context.as_ref().expect("live context").device;
        let lighting = runtime.lighting.as_ref().expect("live lighting");
        let textures = runtime.textures.as_ref().expect("live textures");
        let ibl = runtime.ibl.as_ref().expect("live environment");
        let features = self.features.with_transmission();
        let OpticalTarget { format, capture, samples, postfx } = target;
        let mut cache = if samples > 1 {
            self.transmission.sampled.borrow_mut()
        } else if capture.is_some() {
            self.transmission.capture.borrow_mut()
        } else {
            self.transmission.display.borrow_mut()
        };
        let exposure = if postfx { backdrop.exposure } else { 0.0 };
        if cache.as_ref().is_none_or(|p| {
            p.features != features || p.format != format || p.exposure != exposure || p.samples != samples
        }) {
            let layout = pipeline::camera_layout(device, true);
            let shader_features = if capture.is_some() { features.with_capture() } else { features };
            let module = device.create_shader_module(wgpu::ShaderModuleDescriptor {
                label: Some("scatter-transmission-shader"),
                source: wgpu::ShaderSource::Wgsl(shader::output_shader(shader_features, false, exposure).into()),
            });
            let layouts = [&layout, &lighting.bind_group_layout, &textures.transmission_bind_group_layout, &ibl.bind_group_layout];
            let opaque = pipeline::create(device, layouts, &module, format, capture, features.capture_blend(), true, samples);
            let blended = pipeline::create(device, layouts, &module, format, capture, features.capture_blend(), false, samples);
            *cache = Some(OpticalPipelines { features, format, exposure, samples, layout, opaque, blended });
        }
        let pipelines = cache.as_ref().expect("allocated transmission pipelines");
        pass.set_bind_group(1, &lighting.bind_group, &[]);
        pass.set_bind_group(3, &ibl.bind_group, &[]);
        for batch in &self.batches {
            if !transmissive(&batch.input, &lighting.material_state) {
                continue;
            }
            let pipeline = if blend_without_depth(&batch.input, &lighting.material_state) {
                &pipelines.blended
            } else {
                &pipelines.opaque
            };
            pass.set_pipeline(pipeline);
            pass.set_bind_group(2, textures.transmission_bind_group_for(batch.input.material_index), &[]);
            for draw in batch.levels.iter().chain(&batch.clusters).filter(|draw| draw.count != 0) {
                let binding = group(device, &pipelines.layout, &self.camera, &draw.settings, &backdrop.view, None, &draw.texture_uvs);
                pass.set_bind_group(0, &binding, &[]);
                pass.set_vertex_buffer(0, draw.vertex.slice(..));
                pass.set_vertex_buffer(1, draw.instances.slice(..));
                pass.set_index_buffer(draw.index.slice(..), wgpu::IndexFormat::Uint32);
                pass.draw_indexed(0..draw.index_count, 0, 0..draw.count);
            }
        }
    }
}
