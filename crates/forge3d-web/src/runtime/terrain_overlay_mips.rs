use forge3d_core::gpu::GpuContext;

const SHADER: &str = include_str!("terrain_overlay_mips.wgsl");

#[derive(Clone)]
pub(super) struct TerrainOverlayMips {
    pipeline: wgpu::RenderPipeline,
    input_layout: wgpu::BindGroupLayout,
}

impl TerrainOverlayMips {
    pub(super) fn new(device: &wgpu::Device) -> Self {
        let shader = device.create_shader_module(wgpu::ShaderModuleDescriptor {
            label: Some("terrain overlay mip shader"),
            source: wgpu::ShaderSource::Wgsl(SHADER.into()),
        });
        let pipeline = device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
            label: Some("terrain overlay mip pipeline"),
            layout: None,
            vertex: wgpu::VertexState {
                module: &shader,
                entry_point: Some("mip_vertex"),
                buffers: &[],
                compilation_options: Default::default(),
            },
            fragment: Some(wgpu::FragmentState {
                module: &shader,
                entry_point: Some("mip_fragment"),
                targets: &[Some(wgpu::TextureFormat::Rgba8UnormSrgb.into())],
                compilation_options: Default::default(),
            }),
            primitive: Default::default(),
            depth_stencil: None,
            multisample: Default::default(),
            multiview_mask: None,
            cache: None,
        });
        let input_layout = pipeline.get_bind_group_layout(0);
        Self {
            pipeline,
            input_layout,
        }
    }

    pub(super) fn generate(&self, context: &GpuContext, texture: &wgpu::Texture, layer: u32) {
        let mut encoder = context
            .device
            .create_command_encoder(&wgpu::CommandEncoderDescriptor {
                label: Some("terrain overlay mips"),
            });
        let view = |level| {
            texture.create_view(&wgpu::TextureViewDescriptor {
                dimension: Some(wgpu::TextureViewDimension::D2),
                base_mip_level: level,
                mip_level_count: Some(1),
                base_array_layer: layer,
                array_layer_count: Some(1),
                ..Default::default()
            })
        };
        let mut previous = view(0);
        for level in 1..texture.mip_level_count() {
            let target = view(level);
            let input = context
                .device
                .create_bind_group(&wgpu::BindGroupDescriptor {
                    label: Some("terrain overlay mip input"),
                    layout: &self.input_layout,
                    entries: &[wgpu::BindGroupEntry {
                        binding: 0,
                        resource: wgpu::BindingResource::TextureView(&previous),
                    }],
                });
            let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: Some("terrain overlay mip level"),
                color_attachments: &[Some(wgpu::RenderPassColorAttachment {
                    view: &target,
                    resolve_target: None,
                    depth_slice: None,
                    ops: wgpu::Operations {
                        load: wgpu::LoadOp::Clear(wgpu::Color::TRANSPARENT),
                        store: wgpu::StoreOp::Store,
                    },
                })],
                ..Default::default()
            });
            pass.set_pipeline(&self.pipeline);
            pass.set_bind_group(0, &input, &[]);
            pass.draw(0..3, 0..1);
            drop(pass);
            previous = target;
        }
        context.queue.submit([encoder.finish()]);
    }
}
