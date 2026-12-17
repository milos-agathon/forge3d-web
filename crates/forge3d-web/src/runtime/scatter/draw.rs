use super::*;

impl Draw {
    pub(super) fn encode(&self, pass: &mut wgpu::RenderPass<'_>) {
        pass.set_vertex_buffer(0, self.vertex.slice(..));
        pass.set_vertex_buffer(1, self.instances.slice(..));
        pass.set_index_buffer(self.index.slice(..), wgpu::IndexFormat::Uint32);
        pass.draw_indexed(0..self.index_count, 0, 0..self.count);
    }
}

impl ScatterResources {
    pub(in crate::runtime) fn draw_shadow(
        &self,
        pass: &mut wgpu::RenderPass<'_>,
        runtime: &Forge3DRuntime,
        cascade_layout: &wgpu::BindGroupLayout,
        cascade: &wgpu::BindGroup,
        bias: wgpu::DepthBiasState,
    ) {
        let draws = self
            .batches
            .iter()
            .filter(|batch| batch.input.casts_shadow)
            .flat_map(|batch| {
                batch
                    .levels
                    .iter()
                    .chain(&batch.clusters)
                    .map(|draw| (batch.input.material_index, draw))
            })
            .filter(|(_, draw)| draw.count != 0);
        let mut draws = draws.peekable();
        if draws.peek().is_none() {
            return;
        }

        let lighting = runtime.lighting.as_ref().unwrap();
        let textures = runtime.textures.as_ref().unwrap();
        let mut cached = self.shadow.borrow_mut();
        if cached
            .as_ref()
            .is_none_or(|(old_bias, _)| *old_bias != bias)
        {
            let device = &runtime.context.as_ref().unwrap().device;
            let layouts = [
                &self.layout,
                &lighting.bind_group_layout,
                &textures.bind_group_layout,
                cascade_layout,
            ];
            *cached = Some((
                bias,
                pipeline::create_shadow(device, layouts, &self.capture_shader, bias),
            ));
        }
        pass.set_pipeline(&cached.as_ref().unwrap().1);
        pass.set_bind_group(1, &lighting.bind_group, &[]);
        pass.set_bind_group(3, cascade, &[]);
        for (material_index, draw) in draws {
            pass.set_bind_group(0, &draw.group, &[]);
            pass.set_bind_group(2, textures.bind_group_for(material_index), &[]);
            draw.encode(pass);
        }
    }
}

pub(super) fn fallback(
    device: &wgpu::Device,
    format: wgpu::TextureFormat,
    dimension: wgpu::TextureViewDimension,
) -> wgpu::TextureView {
    device
        .create_texture(&wgpu::TextureDescriptor {
            label: Some("scatter-height-fallback"),
            size: wgpu::Extent3d {
                width: 1,
                height: 1,
                depth_or_array_layers: 1,
            },
            mip_level_count: 1,
            sample_count: 1,
            dimension: wgpu::TextureDimension::D2,
            format,
            usage: wgpu::TextureUsages::TEXTURE_BINDING,
            view_formats: &[],
        })
        .create_view(&wgpu::TextureViewDescriptor {
            dimension: Some(dimension),
            ..Default::default()
        })
}
pub(super) fn group(
    device: &wgpu::Device,
    layout: &wgpu::BindGroupLayout,
    camera: &wgpu::Buffer,
    settings: &wgpu::Buffer,
    height: &wgpu::TextureView,
    pages: Option<&wgpu::TextureView>,
    texture_uvs: &wgpu::Buffer,
) -> wgpu::BindGroup {
    let mut entries = vec![
            wgpu::BindGroupEntry {
                binding: 0,
                resource: camera.as_entire_binding(),
            },
            wgpu::BindGroupEntry {
                binding: 1,
                resource: settings.as_entire_binding(),
            },
            wgpu::BindGroupEntry {
                binding: 2,
                resource: wgpu::BindingResource::TextureView(height),
            },
            wgpu::BindGroupEntry { binding: 4, resource: texture_uvs.as_entire_binding() },
        ];
    if let Some(pages) = pages {
        entries.push(wgpu::BindGroupEntry { binding: 3, resource: wgpu::BindingResource::TextureView(pages) });
    }
    device.create_bind_group(&wgpu::BindGroupDescriptor {
        label: Some("scatter-draw"),
        layout,
        entries: &entries,
    })
}
pub(super) fn draw(
    context: &GpuContext,
    layout: &wgpu::BindGroupLayout,
    camera: &wgpu::Buffer,
    height: &wgpu::TextureView,
    pages: &wgpu::TextureView,
    fallback_uvs: &wgpu::Buffer,
    mesh: &ScatterMesh,
    color: [f32; 4],
    material_index: u32,
    capacity: usize,
) -> Draw {
    let vertices: Vec<LitVertex> = mesh
        .positions
        .chunks_exact(3)
        .zip(mesh.normals.chunks_exact(3))
        .enumerate()
        .map(|(index, (p, n))| LitVertex {
            position: p.try_into().unwrap(),
            normal: n.try_into().unwrap(),
            color: mesh.colors.get(index * 4..index * 4 + 4).map_or(color, |rgba|
                std::array::from_fn(|channel| rgba[channel] * color[channel])),
            uv: mesh
                .uvs
                .get(index * 2..index * 2 + 2)
                .map(|v| v.try_into().unwrap())
                .unwrap_or([0.0; 2]),
            material_index,
            tangent: mesh
                .tangents
                .get(index * 4..index * 4 + 4)
                .map(|v| v.try_into().unwrap())
                .unwrap_or([1.0, 0.0, 0.0, 1.0]),
            object_id: 0,
            previous_position: p.try_into().unwrap(),
        })
        .collect();
    let vertex = context
        .device
        .create_buffer_init(&wgpu::util::BufferInitDescriptor {
            label: Some("scatter-vertices"),
            contents: bytemuck::cast_slice(&vertices),
            usage: wgpu::BufferUsages::VERTEX,
        });
    let index = context
        .device
        .create_buffer_init(&wgpu::util::BufferInitDescriptor {
            label: Some("scatter-indices"),
            contents: bytemuck::cast_slice(&mesh.indices),
            usage: wgpu::BufferUsages::INDEX,
        });
    let instances = context.device.create_buffer(&wgpu::BufferDescriptor {
        label: Some("scatter-instances"),
        size: (capacity * 80) as u64,
        usage: wgpu::BufferUsages::VERTEX | wgpu::BufferUsages::COPY_DST,
        mapped_at_creation: false,
    });
    let settings = context.device.create_buffer(&wgpu::BufferDescriptor {
        label: Some("scatter-settings"),
        size: std::mem::size_of::<Settings>() as u64,
        usage: wgpu::BufferUsages::UNIFORM | wgpu::BufferUsages::COPY_DST,
        mapped_at_creation: false,
    });
    let texture_uv_lanes = (mesh.texture_uvs.len() / vertices.len() / 4) as u32;
    let texture_uvs = if texture_uv_lanes != 0 {
        context.device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
            label: Some("scatter-texture-uvs"),
            contents: bytemuck::cast_slice(&mesh.texture_uvs),
            usage: wgpu::BufferUsages::STORAGE,
        })
    } else {
        fallback_uvs.clone()
    };
    let bind = group(&context.device, layout, camera, &settings, height, Some(pages), &texture_uvs);
    Draw {
        vertex,
        index,
        instances,
        settings,
        texture_uvs,
        texture_uv_lanes,
        group: bind,
        index_count: mesh.indices.len() as u32,
        count: 0,
        max_height: mesh
            .positions
            .chunks_exact(3)
            .map(|p| p[1])
            .fold(0.0, f32::max),
    }
}
pub(super) fn pipelines(
    device: &wgpu::Device,
    layouts: [&wgpu::BindGroupLayout; 4],
    features: ShaderFeatures,
    format: wgpu::TextureFormat,
) -> (wgpu::RenderPipeline, wgpu::RenderPipeline, wgpu::ShaderModule) {
    let normal = device.create_shader_module(wgpu::ShaderModuleDescriptor {
        label: Some("scatter-shader"),
        source: wgpu::ShaderSource::Wgsl(shader::shader(features).into()),
    });
    let capture = device.create_shader_module(wgpu::ShaderModuleDescriptor {
        label: Some("scatter-capture-shader"),
        source: wgpu::ShaderSource::Wgsl(shader::shader(features.with_capture()).into()),
    });
    (
        pipeline::create(
            device,
            layouts,
            &normal,
            format,
            None,
            features.capture_blend(),
            true,
            1,
        ),
        pipeline::create(
            device,
            layouts,
            &normal,
            format,
            None,
            features.capture_blend(),
            false,
            1,
        ),
        capture,
    )
}
