use super::*;

pub(crate) fn build(
    runtime: &Forge3DRuntime,
    inputs: Vec<ScatterBatch>,
    scene_ids: &[u32],
    materials: &MaterialState,
    memory: &mut crate::runtime::memory::MemoryLedger,
) -> Result<Option<ScatterResources>, WebError> {
    if inputs.is_empty() {
        memory.release(KEY);
        memory.release(TEXTURES_KEY);
        return Ok(None);
    }
    let capture_starts = crate::runtime::capture_identity::scatter_starts(
        inputs.iter().map(|b| b.transforms.len() / 16),
        scene_ids,
    )?;
    let context = runtime
        .context
        .as_ref()
        .ok_or_else(|| invalid("scatter requires an active runtime"))?;
    let lighting = runtime
        .lighting
        .as_ref()
        .ok_or_else(|| invalid("scatter requires lighting resources"))?;
    let textures = runtime
        .textures
        .as_ref()
        .ok_or_else(|| invalid("scatter requires texture resources"))?;
    let ibl = runtime
        .ibl
        .as_ref()
        .ok_or_else(|| invalid("scatter requires IBL resources"))?;
    let mut report = MemoryReport {
        batch_count: inputs.len(),
        uniform_buffer_bytes: 256 + 64,
        texture_bytes: 8,
        ..Default::default()
    };
    for batch in &inputs {
        batch.validate().map_err(invalid)?;
        report.level_count += batch.levels.len();
        report.total_instances += batch.transforms.len() / 16;
        report.hlod_cluster_count += batch.clusters.len();
        for l in &batch.levels {
            report.vertex_buffer_bytes +=
                (l.mesh.positions.len() / 3 * std::mem::size_of::<LitVertex>() + l.mesh.texture_uvs.len() * 4) as u64;
            report.index_buffer_bytes += (l.mesh.indices.len() * 4) as u64;
            report.instance_buffer_bytes += (batch.transforms.len() / 16 * 80) as u64;
            report.uniform_buffer_bytes += std::mem::size_of::<Settings>() as u64;
        }
        for c in &batch.clusters {
            report.hlod_buffer_bytes += (c.mesh.positions.len() / 3
                * std::mem::size_of::<LitVertex>()
                + c.mesh.texture_uvs.len() * 4
                + c.mesh.indices.len() * 4
                + 80) as u64;
            report.uniform_buffer_bytes += std::mem::size_of::<Settings>() as u64;
        }
    }
    report.total_buffer_bytes = report
        .vertex_buffer_bytes
        .checked_add(report.index_buffer_bytes)
        .and_then(|n| n.checked_add(report.instance_buffer_bytes))
        .and_then(|n| n.checked_add(report.hlod_buffer_bytes))
        .and_then(|n| n.checked_add(report.uniform_buffer_bytes))
        .ok_or_else(|| invalid("scatter byte accounting overflow"))?;
    report.gpu_bytes = report.total_buffer_bytes + report.texture_bytes;
    let max_uv_bytes = u64::from(context.device.limits().max_storage_buffer_binding_size).min(runtime.max_buffer_size);
    if inputs.iter().any(|b| {
        (b.transforms.len() / 16 * 80) as u64 > runtime.max_buffer_size
            || b.levels.iter().any(|l| {
                (l.mesh.positions.len() / 3 * std::mem::size_of::<LitVertex>()) as u64
                    > runtime.max_buffer_size
                    || (l.mesh.indices.len() * 4) as u64 > runtime.max_buffer_size
                    || (l.mesh.texture_uvs.len() * 4) as u64 > max_uv_bytes
            })
            || b.clusters.iter().any(|c| {
                (c.mesh.positions.len() / 3 * std::mem::size_of::<LitVertex>()) as u64
                    > runtime.max_buffer_size
                    || (c.mesh.indices.len() * 4) as u64 > runtime.max_buffer_size
                    || (c.mesh.texture_uvs.len() * 4) as u64 > max_uv_bytes
            })
    }) {
        return Err(WebError::new(
            Forge3DErrorCode::ResourceLimitExceeded,
            "scatter exceeds maxBufferSize",
        ));
    }
    memory.replace_all(&[
        (KEY, MemoryCategory::Buffers, report.total_buffer_bytes),
        (TEXTURES_KEY, MemoryCategory::Textures, 8),
    ])?;
    let device = &context.device;
    let layout = pipeline::camera_layout(device, false);
    let camera = device.create_buffer(&wgpu::BufferDescriptor {
        label: Some("scatter-camera"),
        size: 256,
        usage: wgpu::BufferUsages::UNIFORM | wgpu::BufferUsages::COPY_DST,
        mapped_at_creation: false,
    });
    let fallback_uvs = device.create_buffer(&wgpu::BufferDescriptor {
        label: Some("scatter-default-texture-uvs"), size: 64, usage: wgpu::BufferUsages::STORAGE,
        mapped_at_creation: false,
    });
    let fallback_height = fallback(
        device,
        wgpu::TextureFormat::R32Float,
        wgpu::TextureViewDimension::D2,
    );
    let fallback_pages = fallback(
        device,
        wgpu::TextureFormat::R32Uint,
        wgpu::TextureViewDimension::D2Array,
    );
    let format = runtime
        .surface_state
        .as_ref()
        .ok_or_else(|| invalid("scatter requires a surface"))?
        .config
        .format;
    let features = crate::runtime::shader_variants::runtime_lighting_features(runtime)?;
    let layouts = [
        &layout,
        &lighting.bind_group_layout,
        &textures.scatter_bind_group_layout,
        &ibl.bind_group_layout,
    ];
    let (display, blended, capture_shader) = pipelines(device, layouts, features, format);
    let uses_transparency = inputs.iter().any(|batch| transparent_batch(batch, materials));
    let batches = inputs
        .into_iter()
        .zip(capture_starts)
        .map(|(input, start)| {
            let levels = input
                .levels
                .iter()
                .map(|l| {
                    draw(
                        context,
                        &layout,
                        &camera,
                        &fallback_height,
                        &fallback_pages,
                        &fallback_uvs,
                        &l.mesh,
                        input.color,
                        input.material_index,
                        input.transforms.len() / 16,
                    )
                })
                .collect();
            let clusters = input
                .clusters
                .iter()
                .map(|c| {
                    draw(
                        context,
                        &layout,
                        &camera,
                        &fallback_height,
                        &fallback_pages,
                        &fallback_uvs,
                        &c.mesh,
                        input.color,
                        input.material_index,
                        1,
                    )
                })
                .collect();
            Batch {
                input,
                levels,
                clusters,
                id_start: start,
            }
        })
        .collect();
    Ok(Some(ScatterResources {
        previous_time: None,
        batches,
        camera,
        layout,
        fallback_height,
        fallback_pages,
        features,
        format,
        pipeline: display,
        blended,
        capture_shader,
        primary: Default::default(),
        blended_primary: Default::default(),
        surface: Default::default(),
        shadow: Default::default(),
        transmission: Default::default(),
        sampled: Default::default(),
        uses_transparency,
        stats: Default::default(),
        memory: report,
    }))
}
