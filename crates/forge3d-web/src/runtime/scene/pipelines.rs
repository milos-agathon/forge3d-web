use super::geometry::{LitVertex, OverlayVertex};
use crate::runtime::terrain::DEPTH_FORMAT;

pub(crate) const WORLD_SHADER: &str = concat!(
    include_str!("../aces_fitted.wgsl"),
    include_str!("../brdf.wgsl"),
    include_str!("../gltf_lobes.wgsl"),
    include_str!("../gltf_dfg.wgsl"),
    include_str!("../gltf_maps.wgsl"),
    include_str!("../ibl_lighting.wgsl"),
    include_str!("../shadow_lighting.wgsl"),
    include_str!("../lighting.wgsl"),
    include_str!("../terrain_probes.wgsl"),
    r#"
struct CameraUniform {
    view_projection: mat4x4<f32>,
    camera_position: vec4<f32>,
    camera_forward: vec4<f32>,
    // #if capture
    motion_current: mat4x4<f32>,
    motion_previous: mat4x4<f32>,
    capture_params: vec4<f32>,
    capture_ids: vec4<u32>,
    // #endif
};

struct VertexInput {
// @compose-begin instance-input
// @compose-end instance-input
    @location(0) position: vec3<f32>,
    @location(1) color: vec4<f32>,
    @location(2) normal: vec3<f32>,
    @location(3) uv: vec2<f32>,
    @location(4) material_index: u32,
    @location(5) tangent: vec4<f32>,
    // #if capture
    @location(6) object_id: u32,
    @location(12) previous_position: vec3<f32>,
    // #endif
};

struct VertexOutput {
    // #if capture
    @builtin(position) @invariant position: vec4<f32>,
    // #else
    @builtin(position) position: vec4<f32>,
    // #endif
    @location(0) color: vec4<f32>,
    // Pack the base UV into unused components. Capture also consumes a
    // fragment input for front_facing on WebGPU devices with the 16-variable limit.
    @location(1) normal_u: vec4f,
    @location(2) position_v: vec4f,
    // Material slot and capture object ID share one flat varying.
    @interpolate(flat) @location(3) ids: vec2u,
    @location(4) tangent: vec4<f32>,
    // #if scatter_surface
    @location(5) relief_uv: vec4f,
    @location(7) texture_uv0: vec4f,
    @location(8) texture_uv1: vec4f,
    @location(9) texture_uv2: vec4f,
    @location(10) texture_uv3: vec4f,
    @location(11) texture_uv4: vec4f,
    @location(12) texture_uv5: vec4f,
    @location(13) texture_uv6: vec4f,
    @location(14) texture_uv7: vec4f,
    // #endif
    // #if capture
    @location(6) previous_position: vec3<f32>,
    // #endif
};

fn world_uv(input: VertexOutput) -> vec2f {
    return vec2f(input.normal_u.w, input.position_v.w);
}

@group(0) @binding(0) var<uniform> camera: CameraUniform;

@vertex
fn vs_main(input: VertexInput) -> VertexOutput {
    return world_vertex(input, camera.view_projection);
}

fn world_vertex(input: VertexInput, view_projection: mat4x4<f32>) -> VertexOutput {
    var output: VertexOutput;
    // @compose-begin vertex-position
output.position = view_projection * vec4<f32>(input.position, 1.0);
// @compose-end vertex-position
    output.color = input.color;
    // @compose-begin vertex-normal
output.normal_u = vec4f(input.normal, input.uv.x);
// @compose-end vertex-normal
    // @compose-begin vertex-world
output.position_v = vec4f(input.position, input.uv.y);
// @compose-end vertex-world
    output.ids.x = input.material_index;
    // @compose-begin vertex-tangent
output.tangent = input.tangent;
// @compose-end vertex-tangent
    // #if capture
    // @compose-begin vertex-id
output.ids.y = input.object_id;
// @compose-end vertex-id
    // @compose-begin vertex-previous
output.previous_position = input.previous_position;
// @compose-end vertex-previous
    // #endif
    return output;
}

@fragment
fn fs_main(input: VertexOutput, @builtin(front_facing) front: bool) -> @location(0) vec4<f32> {
    if (camera.camera_position.w < 0.0 && input.position_v.y < camera.camera_forward.w) { discard; }
    return world_shade(input, front);
}

fn world_shade(input: VertexOutput, front: bool) -> vec4<f32> {
    // @compose-begin face-normal
    let normal = input.normal_u.xyz;
    let tangent = input.tangent;
    // @compose-end face-normal
    // camera_forward.w flags an orthographic camera: parallel view rays.
    var view_vector = camera.camera_position.xyz - input.position_v.xyz;
    if (camera.camera_forward.w > 0.5) {
        view_vector = -camera.camera_forward.xyz;
    }
    let view_direction = forge3d_safe_direction(view_vector);
    let view_depth = dot(
        camera.camera_forward.xyz,
        input.position_v.xyz - camera.camera_position.xyz,
    );
    // #if scatter_surface
    let lit = forge3d_evaluate_textured_lighting(input.color.rgb, input.position_v.xyz, normalize(normal),
        view_direction, input.ids.x, world_uv(input), tangent, view_depth,
        Forge3dTextureCoordinates(input.texture_uv0, input.texture_uv1, input.texture_uv2, input.texture_uv3, input.texture_uv4,
            input.texture_uv5, input.texture_uv6, input.texture_uv7, input.relief_uv), input.position.xy, front);
    // #else
    let lit = forge3d_evaluate_lighting(
        input.color.rgb,
        input.position_v.xyz,
        normalize(normal),
        view_direction,
        input.ids.x,
        world_uv(input),
        tangent,
        view_depth,
    );
    // #endif
    let alpha = world_alpha(input);
    // @compose-begin shade
return vec4<f32>(lit, alpha);
// @compose-end shade
}

fn world_alpha(input: VertexOutput) -> f32 {
    return input.color.a * forge3d_material_alpha(input.ids.x, world_uv(input));
}

// #if capture
struct CapturePrimaryOutput {
    @location(0) color: vec4<f32>,
    @location(1) depth: f32,
    @location(2) id: u32,
    @location(3) motion: vec2<f32>,
};

struct CaptureSurfaceOutput {
    @location(0) albedo: vec4<f32>,
    @location(1) normal: vec4<f32>,
};

@fragment
fn fs_capture_primary(input: VertexOutput, @builtin(front_facing) front: bool) -> CapturePrimaryOutput {
    var output: CapturePrimaryOutput;
    output.color = world_shade(input, front);
    let view_depth = dot(
        camera.camera_forward.xyz,
        input.position_v.xyz - camera.camera_position.xyz,
    );
    let near = camera.capture_params.x;
    let far = camera.capture_params.y;
    output.depth = clamp((view_depth - near) / max(far - near, 1e-5), 0.0, 1.0);
    output.id = input.ids.y;
    let current = camera.motion_current * vec4<f32>(input.position_v.xyz, 1.0);
    let previous = camera.motion_previous * vec4<f32>(input.previous_position, 1.0);
    var motion = vec2<f32>(0.0);
    if (abs(current.w) > 1e-12 && abs(previous.w) > 1e-12) {
        motion = (current.xy / current.w - previous.xy / previous.w)
            * vec2<f32>(0.5 * camera.capture_params.z, -0.5 * camera.capture_params.w);
    }
    output.motion = motion;
    return output;
}

@fragment
fn fs_capture_surface(input: VertexOutput, @builtin(front_facing) front: bool) -> CaptureSurfaceOutput {
    // @compose-begin surface-coverage
let normal = input.normal_u.xyz;
let tangent = input.tangent;
var output: CaptureSurfaceOutput;
// @compose-end surface-coverage
    output.albedo = vec4<f32>(
        forge3d_surface_albedo(input.color.rgb, input.ids.x, world_uv(input)),
        forge3d_material(input.ids.x).surface.x,
    );
    output.normal = vec4<f32>(
        // #if scatter_layers
        gltf_bump_normal(forge3d_surface_normal(normal, tangent, input.ids.x, input.texture_uv0.xy),
            dpdx(input.position_v.xyz), -dpdy(input.position_v.xyz), front,
            gltf_bump_gradient(forge3d_material(input.ids.x).flags, input.relief_uv.zw) * forge3d_material(input.ids.x).diffuse_bump.y),
        // #else
        // #if scatter_surface
        forge3d_surface_normal(normal, tangent, input.ids.x, input.texture_uv0.xy),
        // #else
        forge3d_surface_normal(normal, tangent, input.ids.x, world_uv(input)),
        // #endif
        // #endif
        forge3d_material(input.ids.x).surface.y,
    );
    return output;
}
// #endif
"#,
);

pub(super) const OVERLAY_SHADER: &str = r#"
struct VertexInput {
    @location(0) position: vec3<f32>,
    @location(1) color: vec4<f32>,
};

struct VertexOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) color: vec4<f32>,
};

@vertex
fn vs_main(input: VertexInput) -> VertexOutput {
    var output: VertexOutput;
    output.position = vec4<f32>(input.position, 1.0);
    output.color = input.color;
    return output;
}

@fragment
fn fs_main(input: VertexOutput) -> @location(0) vec4<f32> {
    return input.color;
}
"#;

const LIT_VERTEX_ATTRIBUTES: [wgpu::VertexAttribute; 6] = wgpu::vertex_attr_array![
    0 => Float32x3,
    1 => Float32x4,
    2 => Float32x3,
    3 => Float32x2,
    4 => Uint32,
    5 => Float32x4
];
/// Capture pipelines also read the per-node object ID (AOV `id`).
const CAPTURE_VERTEX_ATTRIBUTES: [wgpu::VertexAttribute; 8] = wgpu::vertex_attr_array![
    0 => Float32x3,
    1 => Float32x4,
    2 => Float32x3,
    3 => Float32x2,
    4 => Uint32,
    5 => Float32x4,
    6 => Uint32,
    12 => Float32x3
];
const OVERLAY_VERTEX_ATTRIBUTES: [wgpu::VertexAttribute; 2] =
    wgpu::vertex_attr_array![0 => Float32x3, 1 => Float32x4];

fn lit_vertex_layout() -> wgpu::VertexBufferLayout<'static> {
    wgpu::VertexBufferLayout {
        array_stride: std::mem::size_of::<LitVertex>() as wgpu::BufferAddress,
        step_mode: wgpu::VertexStepMode::Vertex,
        attributes: &LIT_VERTEX_ATTRIBUTES,
    }
}

fn capture_vertex_layout() -> wgpu::VertexBufferLayout<'static> {
    wgpu::VertexBufferLayout {
        array_stride: std::mem::size_of::<LitVertex>() as wgpu::BufferAddress,
        step_mode: wgpu::VertexStepMode::Vertex,
        attributes: &CAPTURE_VERTEX_ATTRIBUTES,
    }
}

fn overlay_vertex_layout() -> wgpu::VertexBufferLayout<'static> {
    wgpu::VertexBufferLayout {
        array_stride: std::mem::size_of::<OverlayVertex>() as wgpu::BufferAddress,
        step_mode: wgpu::VertexStepMode::Vertex,
        attributes: &OVERLAY_VERTEX_ATTRIBUTES,
    }
}

pub(super) fn create_world_pipeline(
    device: &wgpu::Device,
    format: wgpu::TextureFormat,
    camera_layout: &wgpu::BindGroupLayout,
    lighting_layout: &wgpu::BindGroupLayout,
    texture_layout: &wgpu::BindGroupLayout,
    ibl_layout: &wgpu::BindGroupLayout,
    shader: &wgpu::ShaderModule,
) -> wgpu::RenderPipeline {
    let targets = [Some(wgpu::ColorTargetState {
        format,
        blend: None,
        write_mask: wgpu::ColorWrites::ALL,
    })];
    build_world_pipeline(
        device,
        [camera_layout, lighting_layout, texture_layout, ibl_layout],
        shader,
        "fs_main",
        lit_vertex_layout(),
        &targets,
    )
}

/// World pipeline writing one capture pass (`fs_capture_primary` or
/// `fs_capture_surface`) into the offline capture targets.
#[cfg_attr(not(target_arch = "wasm32"), allow(dead_code))]
pub(crate) fn create_world_capture_pipeline(
    device: &wgpu::Device,
    layouts: [&wgpu::BindGroupLayout; 4],
    shader: &wgpu::ShaderModule,
    pass: crate::runtime::offline::CapturePass,
    blend: bool,
) -> wgpu::RenderPipeline {
    build_world_pipeline(
        device,
        layouts,
        shader,
        pass.entry_point(),
        capture_vertex_layout(),
        &pass.color_targets_for(blend),
    )
}

fn build_world_pipeline(
    device: &wgpu::Device,
    [camera_layout, lighting_layout, texture_layout, ibl_layout]: [&wgpu::BindGroupLayout; 4],
    shader: &wgpu::ShaderModule,
    fragment_entry: &str,
    vertex_layout: wgpu::VertexBufferLayout<'static>,
    targets: &[Option<wgpu::ColorTargetState>],
) -> wgpu::RenderPipeline {
    let layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
        label: Some("forge3d-web-scene-world-pipeline-layout"),
        bind_group_layouts: &[
            Some(camera_layout),
            Some(lighting_layout),
            Some(texture_layout),
            Some(ibl_layout),
        ],
        immediate_size: 0,
    });
    device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
        label: Some("forge3d-web-scene-world-pipeline"),
        layout: Some(&layout),
        vertex: wgpu::VertexState {
            module: shader,
            entry_point: Some("vs_main"),
            compilation_options: wgpu::PipelineCompilationOptions::default(),
            buffers: &[vertex_layout],
        },
        fragment: Some(wgpu::FragmentState {
            module: shader,
            entry_point: Some(fragment_entry),
            compilation_options: wgpu::PipelineCompilationOptions::default(),
            targets,
        }),
        primitive: wgpu::PrimitiveState {
            topology: wgpu::PrimitiveTopology::TriangleList,
            strip_index_format: None,
            front_face: wgpu::FrontFace::Ccw,
            cull_mode: None,
            unclipped_depth: false,
            polygon_mode: wgpu::PolygonMode::Fill,
            conservative: false,
        },
        depth_stencil: Some(wgpu::DepthStencilState {
            format: DEPTH_FORMAT,
            depth_write_enabled: Some(true),
            depth_compare: Some(wgpu::CompareFunction::LessEqual),
            stencil: wgpu::StencilState::default(),
            bias: wgpu::DepthBiasState::default(),
        }),
        multisample: wgpu::MultisampleState::default(),
        multiview_mask: None,
        cache: None,
    })
}

pub(super) fn create_overlay_pipeline(
    device: &wgpu::Device,
    format: wgpu::TextureFormat,
    shader: &wgpu::ShaderModule,
) -> wgpu::RenderPipeline {
    let layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
        label: Some("forge3d-web-scene-overlay-pipeline-layout"),
        bind_group_layouts: &[],
        immediate_size: 0,
    });
    device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
        label: Some("forge3d-web-scene-overlay-pipeline"),
        layout: Some(&layout),
        vertex: wgpu::VertexState {
            module: shader,
            entry_point: Some("vs_main"),
            compilation_options: wgpu::PipelineCompilationOptions::default(),
            buffers: &[overlay_vertex_layout()],
        },
        fragment: Some(wgpu::FragmentState {
            module: shader,
            entry_point: Some("fs_main"),
            compilation_options: wgpu::PipelineCompilationOptions::default(),
            targets: &[Some(wgpu::ColorTargetState {
                format,
                blend: Some(wgpu::BlendState::ALPHA_BLENDING),
                write_mask: wgpu::ColorWrites::ALL,
            })],
        }),
        primitive: wgpu::PrimitiveState {
            topology: wgpu::PrimitiveTopology::TriangleList,
            strip_index_format: None,
            front_face: wgpu::FrontFace::Ccw,
            cull_mode: None,
            unclipped_depth: false,
            polygon_mode: wgpu::PolygonMode::Fill,
            conservative: false,
        },
        depth_stencil: None,
        multisample: wgpu::MultisampleState::default(),
        multiview_mask: None,
        cache: None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn world_shader_binds_the_shared_lighting_group() {
        assert!(WORLD_SHADER.contains("forge3d_evaluate_lighting"));
        assert!(WORLD_SHADER.contains("forge3d_eval_brdf"));
        assert!(WORLD_SHADER.contains("@group(1) @binding(0)"));
        assert!(WORLD_SHADER.contains("@group(1) @binding(4)"));
        assert!(WORLD_SHADER.contains("@group(1) @binding(5)"));
        assert!(WORLD_SHADER.contains("@group(1) @binding(6)"));
        assert!(!OVERLAY_SHADER.contains("forge3d_evaluate_lighting"));
    }

    #[test]
    fn world_shader_dispatches_all_thirteen_brdf_constants() {
        for model in 0u32..13 {
            assert!(
                WORLD_SHADER.contains(&format!("case {model}u")),
                "missing dispatch constant {model}"
            );
        }
        assert!(WORLD_SHADER.contains("material_index"));
    }

    #[test]
    fn vertex_layouts_match_the_struct_sizes() {
        assert_eq!(lit_vertex_layout().array_stride, 84);
        assert_eq!(capture_vertex_layout().array_stride, 84);
        assert_eq!(CAPTURE_VERTEX_ATTRIBUTES[6].offset, 68);
        assert_eq!(
            CAPTURE_VERTEX_ATTRIBUTES[6].format,
            wgpu::VertexFormat::Uint32
        );
        assert_eq!(LIT_VERTEX_ATTRIBUTES[4].offset, 48);
        assert_eq!(LIT_VERTEX_ATTRIBUTES[4].format, wgpu::VertexFormat::Uint32);
        assert_eq!(LIT_VERTEX_ATTRIBUTES[5].offset, 52);
        assert_eq!(
            LIT_VERTEX_ATTRIBUTES[5].format,
            wgpu::VertexFormat::Float32x4
        );
        assert_eq!(overlay_vertex_layout().array_stride, 28);
    }
}
