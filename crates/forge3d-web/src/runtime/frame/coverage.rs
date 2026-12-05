use super::super::{
    offline::gpu::{CaptureTargets, Target},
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

pub(in crate::runtime) fn encode(
    runtime: &Forge3DRuntime,
    encoder: &mut wgpu::CommandEncoder,
    capture: &CaptureTargets,
    cache: &mut Option<CoverageTargets>,
) -> bool {
    let (
        Some(terrain),
        Some(context),
        Some(cache_pipelines),
        Some(textures),
        Some(lighting),
        Some(ibl),
    ) = (
        &runtime.terrain,
        &runtime.context,
        &runtime.terrain_pipeline_cache,
        &runtime.textures,
        &runtime.lighting,
        &runtime.ibl,
    )
    else {
        return false;
    };
    if !terrain.material.multisample_coverage
        || runtime.scene.is_some()
        || runtime.scatter.is_some()
        || runtime.environment.is_some()
        || runtime.clear_color != [0.0; 4]
    {
        return false;
    }
    let destination = &capture.color.texture;
    let size = destination.size();
    let destination_format = destination.format();
    // Four Rgba16Float color and Depth24Plus depth samples and one color resolve.
    let bytes_per_pixel = u64::from(SAMPLES) * (8 + 4) + 8;
    let bytes = u64::from(size.width) * u64::from(size.height) * bytes_per_pixel;
    if !runtime.memory.fits_after_release(&[], bytes) {
        return false;
    }
    let device = &context.device;
    if cache.as_ref().is_none_or(|targets| {
        targets.resolved.texture.size() != size || targets.destination != destination_format
    }) {
        *cache = Some(CoverageTargets::new(device, size, destination_format));
    }
    let targets = cache.as_ref().unwrap();
    let pipeline = cache_pipelines
        .sampled_variant(
            device,
            terrain.features,
            targets.resolved.texture.format(),
            SAMPLES,
            true,
        )
        .pipeline;
    let attachments = [Some(wgpu::RenderPassColorAttachment {
        view: &targets.color,
        depth_slice: None,
        resolve_target: Some(&targets.resolved.view),
        ops: wgpu::Operations {
            load: wgpu::LoadOp::Clear(wgpu::Color::TRANSPARENT),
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
    let (camera, textured) = terrain.profile_bind_groups(textures.bind_group_for(0));
    pass.set_pipeline(&pipeline);
    pass.set_bind_group(0, camera, &[]);
    pass.set_bind_group(1, &lighting.bind_group, &[]);
    pass.set_bind_group(2, textured, &[]);
    pass.set_bind_group(3, &ibl.bind_group, &[]);
    pass.set_vertex_buffer(0, terrain.vertex_buffer.slice(..));
    pass.set_index_buffer(terrain.index_buffer.slice(..), wgpu::IndexFormat::Uint32);
    pass.draw_indexed(0..terrain.index_count, 0, 0..1);
    drop(pass);
    targets
        .blitter
        .copy(device, encoder, &targets.resolved.view, &capture.color.view);
    true
}
