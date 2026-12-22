//! Replay the submitted terrain and scatter buffers. No scene mutations, shading
//! readback, history advancement or presentation. IDs 0/1 mean clear/ground.
// R32Uint is not multisampleable on WebView2. Four unblended UNORM
// channels round-trip every byte, with no hardware color resolve.
use super::*;
use crate::runtime::{shader_variants::specialize, terrain, texture_readback::map_readback_buffer};
use wgpu::{TextureFormat as Format, TextureUsages as Usage};

pub(in crate::runtime) const KEY: &str = "pick:target";

pub(super) fn validate_ranges(
    inputs: &[ScatterBatch],
    owners: &[Vec<(u32, u32)>],
) -> Result<(), WebError> {
    if owners.is_empty() {
        return Ok(());
    }
    if inputs.len() != owners.len() {
        return Err(invalid("Expected one owner list per batch"));
    }
    for (batch, ranges) in inputs.iter().zip(owners) {
        if ranges.is_empty() {
            continue;
        }
        let mut start = 0;
        for &(end, id) in ranges {
            if end <= start || !(2..crate::runtime::capture_identity::SCATTER_BASE).contains(&id) {
                return Err(invalid("Invalid pick vertex range or owner"));
            }
            start = end;
        }
        if batch.levels.len() != 1
            || !batch.clusters.is_empty()
            || batch.transforms.len() != 16
            || batch.levels[0].mesh.positions.len() / 3 != start as usize
        {
            return Err(invalid("Pick ranges must cover one uninstanced mesh"));
        }
    }
    Ok(())
}

pub(super) fn samples(r: &Forge3DRuntime) -> u32 {
    if r.environment.is_some() || r.scene.is_some() {
        return 1;
    }
    let authored = r.scatter.as_ref().map_or_else(
        || {
            r.terrain
                .as_ref()
                .is_some_and(|t| t.material.multisample_coverage)
                && r.postfx.is_some()
                && r.clear_color == [0.; 4]
        },
        |s| {
            s.batches.iter().any(|b| {
                scatter_material(&b.input, &r.lighting.as_ref().unwrap().material_state)
                    .is_some_and(|m| m.raster.alpha != MaterialAlpha::Legacy)
            })
        },
    );
    if authored {
        4
    } else {
        1
    }
}

fn job(
    device: &wgpu::Device,
    label: &str,
    layout: &wgpu::PipelineLayout,
    source: String,
    buffers: &[wgpu::VertexBufferLayout],
    samples: u32,
    resolve: bool,
) -> cache::Job {
    let module = device.create_shader_module(wgpu::ShaderModuleDescriptor {
        label: Some(label),
        source: wgpu::ShaderSource::Wgsl(source.into()),
    });
    cache::compile(
        device,
        &wgpu::RenderPipelineDescriptor {
            label: Some(label),
            layout: Some(layout),
            vertex: wgpu::VertexState {
                module: &module,
                entry_point: Some("vs_main"),
                buffers,
                compilation_options: Default::default(),
            },
            fragment: Some(wgpu::FragmentState {
                module: &module,
                entry_point: Some("fs_pick"),
                compilation_options: Default::default(),
                targets: &[Some(wgpu::ColorTargetState {
                    format: if resolve {
                        Format::Rgba32Uint
                    } else {
                        Format::Rgba8Unorm
                    },
                    blend: None,
                    write_mask: wgpu::ColorWrites::ALL,
                })],
            }),
            depth_stencil: (!resolve).then_some(wgpu::DepthStencilState {
                format: terrain::DEPTH_FORMAT,
                depth_write_enabled: Some(true),
                depth_compare: Some(wgpu::CompareFunction::LessEqual),
                stencil: Default::default(),
                bias: Default::default(),
            }),
            primitive: Default::default(),
            multisample: wgpu::MultisampleState {
                count: samples,
                ..Default::default()
            },
            multiview_mask: None,
            cache: None,
        },
    )
}
pub(super) fn object_job(
    device: &wgpu::Device,
    layouts: [&wgpu::BindGroupLayout; 4],
    features: ShaderFeatures,
    n: u32,
) -> cache::Job {
    let layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
        label: Some("pick-objects-layout"),
        bind_group_layouts: &layouts.map(Some),
        immediate_size: 0,
    });
    job(
        device,
        "pick-objects",
        &layout,
        shader::pick_shader(features),
        &pipeline::VERTEX_BUFFERS,
        n,
        false,
    )
}
fn ground_source(f: ShaderFeatures) -> String {
    let source = format!(
        "{}\n{}",
        terrain::TERRAIN_SHADER,
        r#"
@fragment fn fs_pick(input: VertexOutput) -> @location(0) vec4f {
    var covered = is_valid_height(input.height);
    // #if terrain_clipmap
    covered = covered && all(input.uv >= vec2f(0.)) && all(input.uv <= vec2f(1.));
    // #endif
    // #if terrain_screen
    if params.render_mode == 1u { covered = terrain_radiance_sample(input).covered; }
    // #endif
    if !covered { discard; }
    return unpack4x8unorm(1u);
}"#
    );
    specialize(&source, f)
}
pub(super) fn ground_job(
    device: &wgpu::Device,
    layout: &wgpu::PipelineLayout,
    f: ShaderFeatures,
    n: u32,
) -> cache::Job {
    job(
        device,
        "pick-terrain",
        layout,
        ground_source(f),
        &[wgpu::VertexBufferLayout {
            array_stride: std::mem::size_of::<terrain::TerrainVertex>() as u64,
            step_mode: wgpu::VertexStepMode::Vertex,
            attributes: &wgpu::vertex_attr_array![0=>Float32x3,1=>Float32x2],
        }],
        n,
        false,
    )
}

// A two-texel resolve carries all four integer IDs and the exact depth bits.
// firstInstance encodes the pixel, so no per-click uniform upload is needed.
fn resolve_source(n: u32) -> String {
    let ms = if n == 4 { "multisampled_" } else { "" };
    format!(
        r#"
@group(0) @binding(0) var ids: texture_{ms}2d<f32>;
@group(0) @binding(1) var depths: texture_depth_{ms}2d;
struct Out {{ @builtin(position) pos:vec4f, @location(0) @interpolate(flat) pixel:u32 }}
@vertex fn vs_main(@builtin(vertex_index) v:u32,@builtin(instance_index) p:u32)-> Out {{
    return Out(vec4f(f32((v<<1u)&2u)*2.-1., f32(v&2u)*2.-1.,0.,1.),p);
}}
@fragment fn fs_pick(input:Out)->@location(0) vec4u {{
    let w=textureDimensions(ids).x;
    let xy=vec2i(i32(input.pixel%w),i32(input.pixel/w));
    var result=vec4u(0);
    for(var i=0;i<{n};i++){{
        result[i]=select(pack4x8unorm(textureLoad(ids,xy,i)),bitcast<u32>(textureLoad(depths,xy,i)),input.pos.x>1.);
    }}
    return result;
}}"#
    )
}
pub(super) fn resolve_job(device: &wgpu::Device, n: u32) -> cache::Job {
    let entry = |binding, sample_type| wgpu::BindGroupLayoutEntry {
        binding,
        visibility: wgpu::ShaderStages::FRAGMENT,
        ty: wgpu::BindingType::Texture {
            sample_type,
            view_dimension: wgpu::TextureViewDimension::D2,
            multisampled: n == 4,
        },
        count: None,
    };
    let group = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
        label: Some("pick-samples"),
        entries: &[
            entry(0, wgpu::TextureSampleType::Float { filterable: false }),
            entry(1, wgpu::TextureSampleType::Depth),
        ],
    });
    let layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
        label: Some("pick-resolve-layout"),
        bind_group_layouts: &[Some(&group)],
        immediate_size: 0,
    });
    job(
        device,
        "pick-resolve",
        &layout,
        resolve_source(n),
        &[],
        1,
        true,
    )
}

pub(in crate::runtime) struct Target {
    ids: wgpu::TextureView,
    depth: wgpu::TextureView,
    result: wgpu::TextureView,
    group: wgpu::BindGroup,
    buffer: wgpu::Buffer,
}
impl Target {
    fn new(
        device: &wgpu::Device,
        width: u32,
        height: u32,
        n: u32,
        resolve: &wgpu::RenderPipeline,
    ) -> Self {
        let view = |label, format, width, height, sample_count, usage| {
            device
                .create_texture(&wgpu::TextureDescriptor {
                    label: Some(label),
                    size: wgpu::Extent3d {
                        width,
                        height,
                        depth_or_array_layers: 1,
                    },
                    mip_level_count: 1,
                    sample_count,
                    dimension: wgpu::TextureDimension::D2,
                    format,
                    usage: Usage::RENDER_ATTACHMENT | usage,
                    view_formats: &[],
                })
                .create_view(&Default::default())
        };
        let ids = view(
            "pick-ids",
            Format::Rgba8Unorm,
            width,
            height,
            n,
            Usage::TEXTURE_BINDING,
        );
        let depth = view(
            "pick-depth",
            terrain::DEPTH_FORMAT,
            width,
            height,
            n,
            Usage::TEXTURE_BINDING,
        );
        let result = view("pick-result", Format::Rgba32Uint, 2, 1, 1, Usage::COPY_SRC);
        let group = device.create_bind_group(&wgpu::BindGroupDescriptor {
            label: Some("pick-samples"),
            layout: &resolve.get_bind_group_layout(0),
            entries: &[
                wgpu::BindGroupEntry {
                    binding: 0,
                    resource: wgpu::BindingResource::TextureView(&ids),
                },
                wgpu::BindGroupEntry {
                    binding: 1,
                    resource: wgpu::BindingResource::TextureView(&depth),
                },
            ],
        });
        let buffer = device.create_buffer(&wgpu::BufferDescriptor {
            label: Some("pick-pixel"),
            size: 32,
            usage: wgpu::BufferUsages::MAP_READ | wgpu::BufferUsages::COPY_DST,
            mapped_at_creation: false,
        });
        Self {
            ids,
            depth,
            result,
            group,
            buffer,
        }
    }
}
fn attachment(view: &wgpu::TextureView) -> Option<wgpu::RenderPassColorAttachment<'_>> {
    Some(wgpu::RenderPassColorAttachment {
        view,
        depth_slice: None,
        resolve_target: None,
        ops: wgpu::Operations {
            load: wgpu::LoadOp::Clear(wgpu::Color::TRANSPARENT),
            store: wgpu::StoreOp::Store,
        },
    })
}
pub(in crate::runtime) async fn read(
    r: &mut Forge3DRuntime,
    x: u32,
    y: u32,
) -> Result<Vec<u32>, WebError> {
    if !r.picking || x >= r.width || y >= r.height {
        return Err(invalid("Invalid pick request"));
    }
    if r.scene.as_ref().is_some_and(|s| s.world_bundle.is_some()) {
        return Err(WebError::new(
            Forge3DErrorCode::UnsupportedFeature,
            "pickPixel does not support world-bundle scene geometry",
        )
        .with_reason("world_geometry"));
    }
    if r.scatter.is_none() && r.terrain.is_none() {
        return Ok(vec![0; 8]);
    }
    match r.pick_pipelines.prepare_pick(r).usable() {
        Ok(true) => {}
        Ok(false) => return Err(invalid("Pick pipelines pending").with_reason("pending")),
        Err(_) => {
            return Err(WebError::new(
                Forge3DErrorCode::ShaderCompilationFailed,
                "Pick pipeline compilation failed",
            )
            .with_reason("failed"))
        }
    }
    // Pop both scopes before yielding so unrelated GPU work cannot enter them.
    let device = &r.context.as_ref().unwrap().device;
    let oom = device.push_error_scope(wgpu::ErrorFilter::OutOfMemory);
    let validation = device.push_error_scope(wgpu::ErrorFilter::Validation);
    let submitted = submit(r, x, y);
    let validation = validation.pop();
    let oom = oom.pop();
    let (validation, oom) = (validation.await, oom.await);
    if let Some(error) = oom.or(validation) {
        r.release_pick_target();
        let (code, reason) = match error {
            wgpu::Error::OutOfMemory { .. } => {
                (Forge3DErrorCode::OutOfMemory, "pick_out_of_memory")
            }
            _ => (Forge3DErrorCode::InternalError, "pick_validation"),
        };
        return Err(
            WebError::new(code, format!("Pick target or submission failed: {error}"))
                .with_reason(reason),
        );
    }
    submitted?;
    let ctx = r.context.as_ref().unwrap();
    let target = r.pick_target.as_ref().unwrap();
    let bytes = map_readback_buffer(ctx, &target.buffer, 32).await?;
    Ok(bytes
        .chunks_exact(4)
        .map(|v| u32::from_le_bytes(v.try_into().unwrap()))
        .collect())
}

fn submit(r: &mut Forge3DRuntime, x: u32, y: u32) -> Result<(), WebError> {
    let n = samples(r);
    let lookup = |key| {
        r.pick_pipelines
            .pipeline(key)
            .ok_or_else(|| invalid("Pick pipeline unavailable"))
    };
    let resolve = lookup(Key::Resolve(n))?;
    let ctx = r.context.as_ref().unwrap();
    if r.pick_target
        .as_ref()
        .is_none_or(|t| t.ids.texture().sample_count() != n)
    {
        r.memory.replace(
            KEY,
            MemoryCategory::Textures,
            u64::from(r.width) * u64::from(r.height) * u64::from(n) * 8 + 64,
        )?;
        r.pick_target = None;
        r.pick_target = Some(Target::new(&ctx.device, r.width, r.height, n, &resolve));
    }
    let target = r.pick_target.as_ref().unwrap();
    let mut encoder = ctx.device.create_command_encoder(&Default::default());
    {
        let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
            label: Some("pick-surfaces"),
            color_attachments: &[attachment(&target.ids)],
            depth_stencil_attachment: Some(wgpu::RenderPassDepthStencilAttachment {
                view: &target.depth,
                depth_ops: Some(wgpu::Operations {
                    load: wgpu::LoadOp::Clear(1.),
                    store: wgpu::StoreOp::Store,
                }),
                stencil_ops: None,
            }),
            ..Default::default()
        });
        pass.set_scissor_rect(x, y, 1, 1);
        let textures = r.textures.as_ref().unwrap();
        pass.set_bind_group(1, &r.lighting.as_ref().unwrap().bind_group, &[]);
        pass.set_bind_group(3, &r.ibl.as_ref().unwrap().bind_group, &[]);
        if let Some(t) = &r.terrain {
            let (camera, maps) = t.profile_bind_groups(textures.bind_group_for(0));
            let masked = r
                .environment
                .as_ref()
                .and_then(|e| e.reflection.material_group(r));
            pass.set_pipeline(&lookup(Key::Ground(t.features, n))?);
            pass.set_bind_group(0, camera, &[]);
            pass.set_bind_group(2, masked.as_ref().unwrap_or(maps), &[]);
            pass.set_vertex_buffer(0, t.vertex_buffer.slice(..));
            pass.set_index_buffer(t.index_buffer.slice(..), wgpu::IndexFormat::Uint32);
            if t.render_mode == 1 {
                pass.draw(0..3, 0..1)
            } else {
                pass.draw_indexed(0..t.index_count, 0, 0..1)
            }
        }
        if let Some(s) = &r.scatter {
            pass.set_pipeline(&lookup(Key::Pick(s.features, n))?);
            for b in &s.batches {
                pass.set_bind_group(
                    2,
                    textures.scatter_bind_group_for(b.input.material_index),
                    &[],
                );
                for draw in b.levels.iter().chain(&b.clusters).filter(|d| d.count != 0) {
                    pass.set_bind_group(0, &draw.group, &[]);
                    draw.encode(&mut pass);
                }
            }
        }
    }
    {
        let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
            label: Some("pick-resolve"),
            color_attachments: &[attachment(&target.result)],
            ..Default::default()
        });
        pass.set_pipeline(&resolve);
        pass.set_bind_group(0, &target.group, &[]);
        let i = y * r.width + x;
        pass.draw(0..3, i..i + 1);
    }
    encoder.copy_texture_to_buffer(
        target.result.texture().as_image_copy(),
        wgpu::TexelCopyBufferInfo {
            buffer: &target.buffer,
            layout: Default::default(),
        },
        target.result.texture().size(),
    );
    ctx.queue.submit([encoder.finish()]);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn pick_shaders_validate() {
        let f = ShaderFeatures::from_bits(0);
        for source in [
            resolve_source(1),
            resolve_source(4),
            ground_source(f),
            shader::pick_shader(f),
            shader::pick_shader(ShaderFeatures::ALL),
        ] {
            let m = naga::front::wgsl::parse_str(&source)
                .unwrap_or_else(|e| panic!("{}", e.emit_to_string(&source)));
            naga::valid::Validator::new(
                naga::valid::ValidationFlags::all(),
                naga::valid::Capabilities::all(),
            )
            .validate(&m)
            .unwrap();
        }
    }
}
