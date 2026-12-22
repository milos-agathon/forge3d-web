use crate::runtime::scene::pipelines::WORLD_SHADER;
use crate::runtime::shader_variants::{specialize, ShaderFeatures};
pub(super) fn shader(features: ShaderFeatures) -> String {
    output_shader(features, false, 0.0)
}
pub(super) fn output_shader(features: ShaderFeatures, linear_background: bool, optical_exposure: f32) -> String {
    composed_shader(features,linear_background,optical_exposure,false)
}
pub(super) fn pick_shader(features:ShaderFeatures)->String {
    let source = composed_shader(features.with_capture(),false,0.,true);
    format!("{source}\n{PICK}")
}
fn composed_shader(features:ShaderFeatures, linear_background:bool, optical_exposure:f32, pick:bool)->String {
    let input = "@builtin(vertex_index) vertex_index: u32,\n@location(7) instance_row0: vec4<f32>,\n@location(8) instance_row1: vec4<f32>,\n@location(9) instance_row2: vec4<f32>,\n@location(10) instance_row3: vec4<f32>,\n@location(11) instance_meta: vec4<f32>,\n";
    let source = compose_world_id(WORLD_SHADER, input, pick).expect("valid scatter composition points");
    specialize(&format!("{source}\nconst scatter_linear_background = {linear_background};\nconst scatter_optical_exposure: f32 = {optical_exposure};\n{HELPERS}"), features.with_scatter_surface())
}
#[cfg(test)]
fn compose_world(template: &str, input: &str) -> Result<String, String> {
    compose_world_id(template,input,false)
}
fn compose_world_id(template: &str, input: &str, pick:bool) -> Result<String, String> {
    crate::runtime::shader_composition::compose(template, &[
        ("instance-input", input),
        ("vertex-position", VERTEX),
        ("vertex-normal", "output.normal_u = vec4f(scatter_normal, input.uv.x);"),
        ("vertex-tangent", "output.tangent = scatter_tangent;"),
        ("vertex-world", "output.position_v = vec4f(scatter_position, input.uv.y);"),
        ("vertex-previous", "output.previous_position = scatter_previous_position;"),
        ("vertex-id", if pick { "output.ids.y = select(u32(input.instance_meta.x), input.object_id, input.object_id != 0u);" } else { "output.ids.y = u32(input.instance_meta.x);" }),
        ("face-normal", FACE_NORMAL),
        ("shade", "return scatter_shade(lit, alpha, input.position_v.xyz, forge3d_safe_direction(normal), input.ids.x, front, input.texture_uv3.zw);"),
        ("surface-coverage", &format!("{FACE_NORMAL}\nlet authored = ((forge3d_material(input.ids.x).flags >> 5u) & 3u) != 0u;\nlet alpha = input.color.a * forge3d_material_alpha(input.ids.x, world_uv(input));\nlet visibility = scatter_shade(vec3<f32>(1.0), select(1.0, alpha, authored), input.position_v.xyz, forge3d_safe_direction(normal), input.ids.x, front, input.texture_uv3.zw);\nvar output: CaptureSurfaceOutput;")),
    ])
}
const PICK:&str = r#"
@fragment
fn fs_pick(input: VertexOutput, @builtin(front_facing) front: bool) -> @location(0) vec4f {
    _ = scatter_shade(vec3f(1.), world_alpha(input), input.position_v.xyz,
        forge3d_safe_direction(input.normal_u.xyz), input.ids.x, front, input.texture_uv3.zw);
    return unpack4x8unorm(input.ids.y);
}
"#;
const FACE_NORMAL: &str = r#"
    let sidedness = (forge3d_material(input.ids.x).flags >> 7u) & 3u;
    let face_direction = select(-1.0, 1.0, front || sidedness != 2u);
    let normal = input.normal_u.xyz * face_direction;
    let tangent = vec4<f32>(input.tangent.xyz * face_direction, input.tangent.w * face_direction);
"#;
const VERTEX: &str = r#"
    let matrix = transpose(mat4x4<f32>(input.instance_row0, input.instance_row1, input.instance_row2, input.instance_row3));
    var scatter_position = (matrix * vec4<f32>(input.position, 1.0)).xyz;
    var scatter_previous_position = scatter_position;
    let c0 = matrix[0].xyz; let c1 = matrix[1].xyz; let c2 = matrix[2].xyz;
    let determinant = dot(c0, cross(c1, c2));
    var scatter_normal = forge3d_safe_direction((cross(c1, c2) * input.normal.x + cross(c2, c0) * input.normal.y + cross(c0, c1) * input.normal.z) / determinant);
    let amplitude = length(scatter_settings.wind_vector.xyz);
    if (amplitude > 1e-6) {
        let normalized_height = clamp(input.position.y / max(scatter_settings.wind_vector.w, 1e-4), 0.0, 1.0);
        let bend = smoothstep(scatter_settings.wind_fade.x, scatter_settings.wind_fade.x + scatter_settings.wind_fade.y, normalized_height);
        let direction_local = scatter_settings.wind_vector.xyz / amplitude;
        let direction_world = normalize((matrix * vec4<f32>(direction_local, 0.0)).xyz);
        let spatial = dot(scatter_position, direction_world) * 0.1;
        let sway = sin(scatter_settings.wind_phase.x + spatial) * (1.0 - scatter_settings.wind_phase.w) * amplitude;
        let gust = sin(scatter_settings.wind_phase.y + spatial * 0.37) * scatter_settings.wind_phase.z;
        let old_sway = sin(scatter_settings.previous_phase.x + spatial) * (1.0 - scatter_settings.previous_phase.w) * amplitude;
        let old_gust = sin(scatter_settings.previous_phase.y + spatial * 0.37) * scatter_settings.previous_phase.z;
        var old_displacement = (matrix * vec4<f32>(direction_local * (old_sway + old_gust) * bend, 0.0)).xyz;
        var displacement = (matrix * vec4<f32>(direction_local * (sway + gust) * bend, 0.0)).xyz;
        if (scatter_settings.wind_fade.w > scatter_settings.wind_fade.z) {
            displacement *= 1.0 - smoothstep(scatter_settings.wind_fade.z, scatter_settings.wind_fade.w, distance(scatter_position, camera.camera_position.xyz));
            old_displacement *= 1.0 - smoothstep(scatter_settings.wind_fade.z, scatter_settings.wind_fade.w, distance(scatter_position, camera.camera_position.xyz));
        }
        scatter_position += displacement;
        scatter_previous_position += old_displacement;
        scatter_normal = normalize(scatter_normal + direction_world * length(displacement) * 0.3 * max(dot(scatter_normal, normalize(c1)), 0.0));
    }
    let tangent_raw = (matrix * vec4<f32>(input.tangent.xyz, 0.0)).xyz;
    let tangent_direction = forge3d_safe_direction(tangent_raw - scatter_normal * dot(scatter_normal, tangent_raw));
    let scatter_tangent = vec4<f32>(tangent_direction, input.tangent.w * select(1.0, -1.0, determinant < 0.0));
    output.position = view_projection * vec4<f32>(scatter_position, 1.0);
    var coords = forge3d_texture_coordinates(input.uv);
    let lanes = u32(scatter_settings.blend.w);
    if lanes != 0u {
        let base = input.vertex_index * lanes;
        coords.normal_mr = scatter_texture_coordinates[base];
        coords.occlusion_emissive = scatter_texture_coordinates[base + 1u];
        coords.clearcoat_roughness = scatter_texture_coordinates[base + 2u];
        coords.clearcoat_normal = scatter_texture_coordinates[base + 3u];
        if lanes >= 5u {
            coords.specular = scatter_texture_coordinates[base + 4u];
        }
        if lanes >= 8u {
            coords.sheen = scatter_texture_coordinates[base + 5u];
            coords.film = scatter_texture_coordinates[base + 6u];
            coords.volume_anisotropy = scatter_texture_coordinates[base + 7u];
        }
        if lanes >= 9u { coords.relief = scatter_texture_coordinates[base + 8u]; }
    }
    output.texture_uv0 = coords.normal_mr;
    output.texture_uv1 = coords.occlusion_emissive;
    output.texture_uv2 = coords.clearcoat_roughness;
    output.texture_uv3 = coords.clearcoat_normal;
    output.texture_uv4 = coords.specular;
    output.texture_uv5 = coords.sheen;
    output.texture_uv6 = coords.film;
    output.texture_uv7 = coords.volume_anisotropy;
    output.relief_uv = coords.relief;
"#;
const HELPERS: &str = r#"
struct ScatterSettings {
    wind_phase: vec4<f32>, wind_vector: vec4<f32>, wind_fade: vec4<f32>,
    blend: vec4<f32>, contact: vec4<f32>, height_mapping: vec4<f32>, height_scale: vec4<f32>, streaming: vec4<u32>,
    previous_phase: vec4<f32>,
}
@group(0) @binding(1) var<uniform> scatter_settings: ScatterSettings;
@group(0) @binding(4) var<storage, read> scatter_texture_coordinates: array<vec4f>;
// #if transmission
// #else
@group(0) @binding(2) var scatter_height: texture_2d<f32>;
@group(0) @binding(3) var scatter_pages: texture_2d_array<u32>;
fn scatter_height_load(texel: vec2<i32>) -> f32 {
    let dims = vec2<i32>(scatter_settings.streaming.xy);
    let tc0 = clamp(texel, vec2<i32>(0), dims - vec2<i32>(1));
    let levels = u32(scatter_settings.height_scale.z);
    if (levels == 0u) { return textureLoad(scatter_height, tc0, 0).r; }
    for (var lod = 0u; lod < levels; lod++) {
        let tc = tc0 >> vec2<u32>(lod); let tile_size = scatter_settings.streaming.z;
        let entry = textureLoad(scatter_pages, tc / i32(tile_size), i32(lod), 0).r;
        if (entry != 0u) {
            let slot = entry - 1u;
            let origin = vec2<u32>(slot % scatter_settings.streaming.w, slot / scatter_settings.streaming.w) * tile_size;
            return textureLoad(scatter_height, vec2<i32>(origin + vec2<u32>(tc) % tile_size), 0).r;
        }
    }
    return 0.0;
}
fn scatter_height_delta(position: vec3<f32>) -> f32 {
    let uv = clamp((position.xz - scatter_settings.height_mapping.xy) * scatter_settings.height_mapping.zw, vec2<f32>(0.0), vec2<f32>(1.0));
    let coord = uv * vec2<f32>(scatter_settings.streaming.xy - vec2<u32>(1));
    let base = vec2<i32>(floor(coord)); let frac = fract(coord);
    let h = mix(mix(scatter_height_load(base), scatter_height_load(base + vec2<i32>(1,0)), frac.x), mix(scatter_height_load(base + vec2<i32>(0,1)), scatter_height_load(base + vec2<i32>(1,1)), frac.x), frac.y);
    return position.y - (h - scatter_settings.height_scale.x) * scatter_settings.height_scale.y;
}
// #endif
fn scatter_aces_display(rgb: vec3f) -> vec3f {
    let value = aces_fitted_linear(rgb);
    return select(12.92 * value, 1.055 * pow(value, vec3f(1.0 / 2.4)) - .055, value > vec3f(.0031308));
}
fn scatter_shade(lit: vec3<f32>, initial_alpha: f32, position: vec3<f32>, normal: vec3<f32>, index: u32, front: bool, transmission_uv: vec2f) -> vec4<f32> {
    let material = forge3d_material(index);
    // #if transmission
    let weight = select(0.0, forge3d_sample_transmission(material, transmission_uv), scatter_optical_exposure > 0.0);
    // #endif
    let mode = (material.flags >> 5u) & 3u;
    let sidedness = (material.flags >> 7u) & 3u;
    if (!front && sidedness == 1u) { discard; }
    var alpha = initial_alpha; var shaded = lit;
    if (mode == 2u && alpha < material.texture_factors.w) { discard; }
    if (mode == 1u || mode == 2u) { alpha = 1.0; }
    // #if transmission
    // #else
    if (scatter_settings.height_scale.w > 0.5) {
        let delta = scatter_height_delta(position);
        if (scatter_settings.blend.x > 0.5) { alpha *= smoothstep(-max(scatter_settings.blend.y,1e-4), max(scatter_settings.blend.z,1e-4), delta); }
        if (scatter_settings.contact.x > 0.5) {
            let proximity = 1.0 - smoothstep(0.0, max(scatter_settings.contact.y,1e-4), abs(delta));
            let sides = mix(1.0, clamp(1.0 - abs(normal.y), 0.0, 1.0), scatter_settings.contact.w);
            shaded *= 1.0 - proximity * sides * scatter_settings.contact.z;
        }
    }
    // #endif
    if (alpha <= select(1e-3, 0.0, mode == 3u)) { discard; }
    let marker = (material.flags >> 10u) & 3u;
    if (marker != 0u) { return vec4<f32>(select(0.0, 1.0, marker == 2u), 0.0, 0.0, 1.0); }
    if (!scatter_linear_background && (material.flags & 65536u) != 0u) {
        let mapped = scatter_aces_display(shaded);
        // #if transmission
        shaded = mix(mapped, shaded * scatter_optical_exposure, weight);
        // #else
        shaded = mapped;
        // #endif
    }
    return vec4<f32>(shaded, alpha);
}

// The depth pipeline binds a cascade matrix in place of the IBL/shadow sampling group.
@group(3) @binding(0) var<uniform> scatter_light_projection: mat4x4<f32>;

@vertex
fn vs_scatter_shadow(input: VertexInput) -> VertexOutput {
    return world_vertex(input, scatter_light_projection);
}

@fragment
fn fs_scatter_shadow(input: VertexOutput, @builtin(front_facing) front: bool) {
    // Apply the same material alpha and terrain coverage as the display fragment.
    _ = scatter_shade(vec3<f32>(1.0), world_alpha(input), input.position_v.xyz,
        forge3d_safe_direction(input.normal_u.xyz), input.ids.x, front, input.texture_uv3.zw);
}
"#;

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn damaged_world_composition_is_rejected() {
        assert!(compose_world(
            &WORLD_SHADER.replace("@compose-begin vertex-normal", "removed"),
            ""
        )
        .is_err());
        assert!(compose_world(
            &format!(
                "{WORLD_SHADER}\n// @compose-begin vertex-normal\n// @compose-end vertex-normal"
            ),
            ""
        )
        .is_err());
    }
    #[test]
    fn scatter_material_bindings_match_device_profile() {
        use std::collections::BTreeSet;
        for limit in [16, 17, 18, 24] {
            let f = ShaderFeatures::ALL.with_scatter_limit(limit);
            for (source, optical) in [
                (shader(f), false),
                (shader(f.with_transmission()), true),
                (pick_shader(f), false),
            ] {
                let module = naga::front::wgsl::parse_str(&source)
                    .unwrap_or_else(|e| panic!("{}", e.emit_to_string(&source)));
                naga::valid::Validator::new(
                    naga::valid::ValidationFlags::all(),
                    naga::valid::Capabilities::all(),
                ).validate(&module).unwrap();
                let bindings: BTreeSet<_> = module.global_variables.iter()
                    .filter_map(|(_, v)| v.binding.as_ref())
                    .filter(|b| b.group == 2)
                    .map(|b| b.binding)
                    .collect();
                let layout: BTreeSet<_> = crate::runtime::textures::scatter_layout_entries(limit, optical)
                    .into_iter().map(|e| e.binding).collect();
                assert_eq!(bindings, layout);
                assert_eq!(source.contains("textureSample(forge3d_tex_specular,"), limit >= 18);
                assert_eq!(source.contains("textureSample(forge3d_tex_specular_color,"), limit >= 18);
            }
        }
    }

    #[test]
    fn scatter_display_and_capture_variants_validate() {
        for flags in [ShaderFeatures::from_bits(0), ShaderFeatures::ALL,
            ShaderFeatures::from_bits(0).with_transmission(), ShaderFeatures::ALL.with_transmission(),
            // Everything except the optional glTF layers, whose helpers must not be referenced.
            ShaderFeatures::from_bits(ShaderFeatures::ALL.bits() & !(1 << 58)),
            ShaderFeatures::from_bits(ShaderFeatures::ALL.bits() & !(1 << 58)).with_transmission()] {
            let source = shader(flags);
            let module = naga::front::wgsl::parse_str(&source)
                .unwrap_or_else(|e| panic!("{}", e.emit_to_string(&source)));
            // WebGPU charges front_facing against the fragment input budget too.
            for entry in module.entry_points.iter().filter(|ep| ep.stage == naga::ShaderStage::Fragment) {
                let counted = |binding: &Option<naga::Binding>| matches!(binding,
                    Some(naga::Binding::Location { .. } | naga::Binding::BuiltIn(naga::BuiltIn::FrontFacing)));
                let inputs: usize = entry.function.arguments.iter().map(|arg| {
                    match &module.types[arg.ty].inner {
                        naga::TypeInner::Struct { members, .. } => members.iter().filter(|m| counted(&m.binding)).count(),
                        _ => usize::from(counted(&arg.binding)),
                    }
                }).sum();
                assert!(inputs <= 16, "{} uses {} fragment inputs", entry.name, inputs);
            }
            naga::valid::Validator::new(
                naga::valid::ValidationFlags::all(),
                naga::valid::Capabilities::all(),
            )
            .validate(&module)
            .unwrap();
        }
    }
}
