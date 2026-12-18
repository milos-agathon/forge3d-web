use crate::runtime::{offline::CapturePass, shadows::SHADOW_DEPTH_FORMAT, terrain::DEPTH_FORMAT};
const VERTEX_ATTRIBUTES: [wgpu::VertexAttribute; 8] = wgpu::vertex_attr_array![0=>Float32x3,1=>Float32x4,2=>Float32x3,3=>Float32x2,4=>Uint32,5=>Float32x4,6=>Uint32,12=>Float32x3];
const INSTANCE_ATTRIBUTES: [wgpu::VertexAttribute; 5] =
    wgpu::vertex_attr_array![7=>Float32x4,8=>Float32x4,9=>Float32x4,10=>Float32x4,11=>Float32x4];
pub(super) const VERTEX_BUFFERS: [wgpu::VertexBufferLayout<'static>; 2] = [
    wgpu::VertexBufferLayout {
        array_stride: std::mem::size_of::<super::LitVertex>() as u64,
        step_mode: wgpu::VertexStepMode::Vertex,
        attributes: &VERTEX_ATTRIBUTES,
    },
    wgpu::VertexBufferLayout {
        array_stride: std::mem::size_of::<super::Instance>() as u64,
        step_mode: wgpu::VertexStepMode::Instance,
        attributes: &INSTANCE_ATTRIBUTES,
    },
];
pub(super) fn camera_layout(device: &wgpu::Device, transmission: bool) -> wgpu::BindGroupLayout {
    let mut entries = vec![
        uniform(0),
        uniform(1),
        wgpu::BindGroupLayoutEntry {
            binding: 2,
            visibility: wgpu::ShaderStages::FRAGMENT,
            ty: wgpu::BindingType::Texture {
                sample_type: wgpu::TextureSampleType::Float { filterable: false },
                view_dimension: wgpu::TextureViewDimension::D2,
                multisampled: false,
            },
            count: None,
        },
        wgpu::BindGroupLayoutEntry {
            binding: 3,
            visibility: wgpu::ShaderStages::FRAGMENT,
            ty: wgpu::BindingType::Texture {
                sample_type: wgpu::TextureSampleType::Uint,
                view_dimension: wgpu::TextureViewDimension::D2Array,
                multisampled: false,
            },
            count: None,
        },
        wgpu::BindGroupLayoutEntry {
            binding: 4,
            visibility: wgpu::ShaderStages::VERTEX,
            ty: wgpu::BindingType::Buffer {
                ty: wgpu::BufferBindingType::Storage { read_only: true },
                has_dynamic_offset: false,
                min_binding_size: None,
            },
            count: None,
        },
    ];
    if transmission {
        // Optical scatter reads the copied scene colour at binding 2.
        // Dropping both terrain inputs leaves a slot for the transmission map.
        entries.retain(|entry| entry.binding != 3);
    }
    device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
        label: Some("scatter-camera-layout"),
        entries: &entries,
    })
}
fn uniform(binding: u32) -> wgpu::BindGroupLayoutEntry {
    wgpu::BindGroupLayoutEntry {
        binding,
        visibility: wgpu::ShaderStages::VERTEX_FRAGMENT,
        ty: wgpu::BindingType::Buffer {
            ty: wgpu::BufferBindingType::Uniform,
            has_dynamic_offset: false,
            min_binding_size: None,
        },
        count: None,
    }
}
pub(super) fn create(
    device: &wgpu::Device,
    layouts: [&wgpu::BindGroupLayout; 4],
    shader: &wgpu::ShaderModule,
    format: wgpu::TextureFormat,
    capture: Option<CapturePass>,
    blend: bool,
    write_depth: bool,
    samples: u32,
) -> super::cache::Job {
    let layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
        label: Some("scatter-layout"),
        bind_group_layouts: &layouts.map(Some),
        immediate_size: 0,
    });
    let mut targets = capture.map_or_else(
        || {
            vec![Some(wgpu::ColorTargetState {
                format,
                blend: Some(wgpu::BlendState::ALPHA_BLENDING),
                write_mask: wgpu::ColorWrites::ALL,
            })]
        },
        |pass| pass.color_targets_for(blend),
    );
    if blend && capture == Some(CapturePass::Primary) {
        targets[0].as_mut().unwrap().blend = Some(wgpu::BlendState::ALPHA_BLENDING);
    }
    super::cache::compile(
        device,
        &wgpu::RenderPipelineDescriptor {
            label: Some("scatter-pipeline"),
            layout: Some(&layout),
            vertex: wgpu::VertexState {
                module: shader,
                entry_point: Some("vs_main"),
                compilation_options: Default::default(),
                buffers: &VERTEX_BUFFERS,
            },
            fragment: Some(wgpu::FragmentState {
                module: shader,
                entry_point: Some(capture.map_or("fs_main", |pass| pass.entry_point())),
                compilation_options: Default::default(),
                targets: &targets,
            }),
            primitive: wgpu::PrimitiveState {
                cull_mode: None,
                ..Default::default()
            },
            depth_stencil: Some(wgpu::DepthStencilState {
                format: DEPTH_FORMAT,
                depth_write_enabled: Some(write_depth),
                depth_compare: Some(wgpu::CompareFunction::LessEqual),
                stencil: Default::default(),
                bias: Default::default(),
            }),
            multisample: wgpu::MultisampleState {
                count: samples,
                ..Default::default()
            },
            multiview_mask: None,
            cache: None,
        },
    )
}

pub(super) fn create_shadow(
    device: &wgpu::Device,
    layouts: [&wgpu::BindGroupLayout; 4],
    shader: &wgpu::ShaderModule,
    bias: wgpu::DepthBiasState,
) -> super::cache::Job {
    let layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
        label: Some("scatter-shadow-layout"),
        bind_group_layouts: &layouts.map(Some),
        immediate_size: 0,
    });
    super::cache::compile(
        device,
        &wgpu::RenderPipelineDescriptor {
            label: Some("scatter-shadow-depth"),
            layout: Some(&layout),
            vertex: wgpu::VertexState {
                module: shader,
                entry_point: Some("vs_scatter_shadow"),
                compilation_options: Default::default(),
                buffers: &VERTEX_BUFFERS,
            },
            fragment: Some(wgpu::FragmentState {
                module: shader,
                entry_point: Some("fs_scatter_shadow"),
                compilation_options: Default::default(),
                targets: &[],
            }),
            primitive: wgpu::PrimitiveState::default(),
            depth_stencil: Some(wgpu::DepthStencilState {
                format: SHADOW_DEPTH_FORMAT,
                depth_write_enabled: Some(true),
                depth_compare: Some(wgpu::CompareFunction::LessEqual),
                stencil: Default::default(),
                bias,
            }),
            multisample: Default::default(),
            multiview_mask: None,
            cache: None,
        },
    )
}
