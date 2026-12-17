use super::super::{
    offline::gpu::Target,
    scatter::{OpticalTarget, ScatterLayer, TransmissionBackdrop},
    terrain::DEPTH_FORMAT,
    Forge3DRuntime,
};

const SAMPLES: u32 = 4;

pub(in crate::runtime) struct CoverageTargets {
    color: wgpu::TextureView,
    depth: wgpu::TextureView,
    resolved: Target,
    destination: wgpu::TextureFormat,
    blitter: wgpu::util::TextureBlitter,
}

impl CoverageTargets {
    fn new(device: &wgpu::Device, size: wgpu::Extent3d, destination: wgpu::TextureFormat) -> Self {
        let format = if destination == wgpu::TextureFormat::Rgba32Float {
            wgpu::TextureFormat::Rgba16Float
        } else {
            destination
        };
        let multisampled = |label, format| {
            device
                .create_texture(&wgpu::TextureDescriptor {
                    label: Some(label),
                    size,
                    mip_level_count: 1,
                    sample_count: SAMPLES,
                    dimension: wgpu::TextureDimension::D2,
                    format,
                    usage: wgpu::TextureUsages::RENDER_ATTACHMENT,
                    view_formats: &[],
                })
                .create_view(&Default::default())
        };
        Self {
            color: multisampled("viewport-sampled-color", format),
            depth: multisampled("viewport-sampled-depth", DEPTH_FORMAT),
            resolved: Target::new(
                device,
                "viewport-resolved-color",
                format,
                size.width,
                size.height,
            ),
            destination,
            blitter: wgpu::util::TextureBlitter::new(device, destination),
        }
    }
}

/// Resolve the terrain-only VP-22 display under its original admission rules.
pub(in crate::runtime) fn encode_terrain(
    runtime: &Forge3DRuntime,
    encoder: &mut wgpu::CommandEncoder,
    destination: &wgpu::TextureView,
) -> bool {
    if !runtime.terrain.as_ref().is_some_and(|terrain| terrain.material.multisample_coverage)
        || runtime.scene.is_some()
        || runtime.scatter.is_some()
        || runtime.environment.is_some()
        || runtime.clear_color != [0.0; 4]
    {
        return false;
    }
    let size = destination.texture().size();
    // Four Rgba16Float color and Depth24Plus depth samples and one color resolve.
    let bytes = u64::from(size.width) * u64::from(size.height) * (u64::from(SAMPLES) * (8 + 4) + 8);
    if !runtime.memory.fits_after_release(&[], bytes) {
        return false;
    }
    resolve_display(runtime, encoder, destination, true, None);
    true
}

/// Match the reference viewport's four contribution samples for imported draws.
/// Opaque, masked and blended surfaces then test terrain at the same samples.
pub(in crate::runtime) fn encode(
    runtime: &Forge3DRuntime,
    encoder: &mut wgpu::CommandEncoder,
    destination: &wgpu::TextureView,
    postfx: bool,
    transmission: Option<&TransmissionBackdrop>,
) {
    if runtime.scene.is_some()
        || runtime.environment.is_some()
        || !runtime
            .scatter
            .as_ref()
            .is_some_and(|scatter| scatter.has_authored_coverage(runtime))
    {
        runtime.coverage.borrow_mut().take();
        return;
    }
    resolve_display(runtime, encoder, destination, postfx, transmission);
}

fn resolve_display(
    runtime: &Forge3DRuntime,
    encoder: &mut wgpu::CommandEncoder,
    destination: &wgpu::TextureView,
    postfx: bool,
    transmission: Option<&TransmissionBackdrop>,
) {
    let texture = destination.texture();
    let target = rasterize(
        runtime,
        encoder,
        texture.size(),
        texture.format(),
        SampledPass::Display {
            postfx,
            transmission,
        },
    );
    let device = &runtime.context.as_ref().expect("live context").device;
    let cache = runtime.coverage.borrow();
    cache
        .as_ref()
        .unwrap()
        .blitter
        .copy(device, encoder, &target, destination);
}

pub(in crate::runtime) fn optical_background(
    runtime: &Forge3DRuntime,
    encoder: &mut wgpu::CommandEncoder,
    size: wgpu::Extent3d,
) -> Option<wgpu::TextureView> {
    let preview = runtime.transmission_preview?;
    if runtime.scene.is_some() || runtime.environment.is_some() {
        return None;
    }
    Some(rasterize(
        runtime,
        encoder,
        size,
        wgpu::TextureFormat::Rgba16Float,
        SampledPass::Backdrop(preview.background_color),
    ))
}

enum SampledPass<'a> {
    Display {
        postfx: bool,
        transmission: Option<&'a TransmissionBackdrop>,
    },
    Backdrop([f32; 3]),
}

fn rasterize(
    runtime: &Forge3DRuntime,
    encoder: &mut wgpu::CommandEncoder,
    size: wgpu::Extent3d,
    destination_format: wgpu::TextureFormat,
    content: SampledPass<'_>,
) -> wgpu::TextureView {
    let device = &runtime.context.as_ref().expect("live context").device;
    let mut cache = runtime.coverage.borrow_mut();
    if cache.as_ref().is_none_or(|targets| {
        targets.resolved.texture.size() != size || targets.destination != destination_format
    }) {
        *cache = Some(CoverageTargets::new(device, size, destination_format));
    }
    let targets = cache.as_ref().unwrap();
    let format = targets.resolved.texture.format();
    let (terrain_linear, optical_clear, transmission) = match content {
        SampledPass::Display {
            postfx,
            transmission,
        } => (postfx, None, transmission),
        SampledPass::Backdrop(background) => (true, Some(background), None),
    };
    let terrain_pipeline = runtime.terrain.as_ref().and_then(|terrain| {
        runtime.terrain_pipeline_cache.as_ref().map(|cache| {
            cache
                .sampled_variant(device, terrain.features, format, SAMPLES, terrain_linear)
                .pipeline
        })
    });
    let [r, g, b, a] = optical_clear.map_or(runtime.clear_color, |[r, g, b]| [r, g, b, 1.0]);
    let attachments = [Some(wgpu::RenderPassColorAttachment {
        view: &targets.color,
        depth_slice: None,
        resolve_target: Some(&targets.resolved.view),
        ops: wgpu::Operations {
            load: wgpu::LoadOp::Clear(wgpu::Color {
                r: r as f64,
                g: g as f64,
                b: b as f64,
                a: a as f64,
            }),
            store: wgpu::StoreOp::Discard,
        },
    })];
    let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
        label: Some("viewport-sampled-coverage"),
        color_attachments: &attachments,
        depth_stencil_attachment: Some(wgpu::RenderPassDepthStencilAttachment {
            view: &targets.depth,
            depth_ops: Some(wgpu::Operations {
                load: wgpu::LoadOp::Clear(1.0),
                store: wgpu::StoreOp::Discard,
            }),
            stencil_ops: None,
        }),
        ..Default::default()
    });
    if let (Some(terrain), Some(pipeline)) = (&runtime.terrain, terrain_pipeline) {
        let textures = runtime.textures.as_ref().unwrap();
        let (camera, textured) = terrain.profile_bind_groups(textures.bind_group_for(0));
        pass.set_pipeline(&pipeline);
        pass.set_bind_group(0, camera, &[]);
        pass.set_bind_group(1, &runtime.lighting.as_ref().unwrap().bind_group, &[]);
        pass.set_bind_group(2, textured, &[]);
        pass.set_bind_group(3, &runtime.ibl.as_ref().unwrap().bind_group, &[]);
        pass.set_vertex_buffer(0, terrain.vertex_buffer.slice(..));
        pass.set_index_buffer(terrain.index_buffer.slice(..), wgpu::IndexFormat::Uint32);
        if terrain.render_mode == 1 {
            pass.draw(0..3, 0..1);
        } else {
            pass.draw_indexed(0..terrain.index_count, 0, 0..1);
        }
    }
    let linear = optical_clear.is_some();
    let layer = if linear || transmission.is_some() {
        ScatterLayer::Opaque
    } else {
        ScatterLayer::All
    };
    if let Some(scatter) = runtime.scatter.as_ref() {
        scatter.draw_sampled(&mut pass, runtime, format, layer, linear);
    }
    if let (Some(scatter), Some(backdrop)) = (runtime.scatter.as_ref(), transmission) {
        scatter.draw_transmission(
            &mut pass,
            runtime,
            backdrop,
            OpticalTarget {
                format,
                capture: None,
                samples: SAMPLES,
                postfx: terrain_linear,
            },
        );
        scatter.draw_sampled(&mut pass, runtime, format, ScatterLayer::Blend, false);
    }
    drop(pass);
    targets.resolved.view.clone()
}
