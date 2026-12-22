struct PackedLight {
    kind: u32,
    enabled: u32,
    casts_shadow: u32,
    falloff_mode: u32,
    color_intensity: vec4<f32>,
    position_range: vec4<f32>,
    direction_inner_cos: vec4<f32>,
    right_width: vec4<f32>,
    up_height: vec4<f32>,
    soft_params: vec4<f32>,
};
struct LightingUniform {
    light_count: u32,
    area_mode: u32,
    area_sample_count: u32,
    debug_bounds: u32,
    exposure: f32,
    ltc_lut_size: f32,
    _pad: vec2<f32>,
};
struct PackedMaterial {
    brdf: u32,
    effective_brdf: u32,
    route_kind: u32,
    flags: u32,
    base_color: vec4<f32>,
    surface: vec4<f32>,
    lobes: vec4<f32>,
    emission: vec4<f32>,
    texture_factors: vec4<f32>,
    specular_color: vec4<f32>,
    optical: vec4<f32>,
    sheen_layer: vec4f,
    iridescence: vec4f,
    attenuation: vec4f,
    volume_scale: vec4f,
    diffuse_bump: vec4f,
};
struct MaterialUniform {
    material_count: u32,
    default_index: u32,
    _pad: vec2<u32>,
};
@group(1) @binding(0) var<storage, read> forge3d_lights: array<PackedLight>;
@group(1) @binding(1) var<uniform> forge3d_lighting: LightingUniform;
// LTC LUT: rows 0..64 = matrix, rows 64..128 = amplitude (.r).
@group(1) @binding(2) var forge3d_ltc_lut: texture_2d<f32>;
@group(1) @binding(4) var forge3d_ltc_sampler: sampler;
@group(1) @binding(5) var<storage, read> forge3d_materials: array<PackedMaterial>;
@group(1) @binding(6) var<uniform> forge3d_material_meta: MaterialUniform;

// Flags 0-4 select textures. Scatter uses bits 5-6 for alpha mode,
// 7-8 for sidedness, 9 for unlit, and 10-11 for ownership markers.
@group(2) @binding(0) var forge3d_tex_base_color: texture_2d<f32>;
@group(2) @binding(1) var forge3d_tex_normal: texture_2d<f32>;
@group(2) @binding(2) var forge3d_tex_metallic_roughness: texture_2d<f32>;
@group(2) @binding(3) var forge3d_tex_occlusion: texture_2d<f32>;
@group(2) @binding(4) var forge3d_tex_emissive: texture_2d<f32>;
@group(2) @binding(5) var forge3d_tex_sampler: sampler;
// #if scatter_surface
@group(2) @binding(6) var forge3d_normal_sampler: sampler;
@group(2) @binding(7) var forge3d_mr_sampler: sampler;
@group(2) @binding(8) var forge3d_occlusion_sampler: sampler;
@group(2) @binding(9) var forge3d_emissive_sampler: sampler;
@group(2) @binding(10) var forge3d_tex_clearcoat: texture_2d<f32>;
@group(2) @binding(11) var forge3d_tex_clearcoat_roughness: texture_2d<f32>;
@group(2) @binding(12) var forge3d_tex_clearcoat_normal: texture_2d<f32>;
// #if !compact_scatter
@group(2) @binding(13) var forge3d_tex_specular: texture_2d<f32>;
@group(2) @binding(14) var forge3d_tex_specular_color: texture_2d<f32>;
// #endif
@group(2) @binding(15) var forge3d_clearcoat_sampler: sampler;
@group(2) @binding(16) var forge3d_clearcoat_roughness_sampler: sampler;
@group(2) @binding(17) var forge3d_clearcoat_normal_sampler: sampler;
// #if !compact_scatter
@group(2) @binding(18) var forge3d_specular_sampler: sampler;
@group(2) @binding(19) var forge3d_specular_color_sampler: sampler;
// #endif
// #endif
// #if transmission
@group(0) @binding(2) var forge3d_opaque_scene: texture_2d<f32>;
@group(2) @binding(20) var forge3d_tex_transmission: texture_2d<f32>;
@group(2) @binding(21) var forge3d_transmission_sampler: sampler;

fn forge3d_sample_transmission(material: PackedMaterial, uv: vec2f) -> f32 {
    let sampled = textureSample(forge3d_tex_transmission, forge3d_transmission_sampler, uv).r;
    return material.specular_color.w * select(1.0, sampled, (material.flags & (1u << 21u)) != 0u);
}

fn forge3d_transmission_mip(uv: vec2f, level: i32) -> vec3f {
    let size = vec2f(textureDimensions(forge3d_opaque_scene, level));
    let limit = vec2i(size) - vec2i(1);
    let pixel = uv * size - vec2f(0.5);
    let a = clamp(vec2i(floor(pixel)), vec2i(0), limit);
    let b = clamp(vec2i(floor(pixel)) + vec2i(1), vec2i(0), limit);
    let w = fract(pixel);
    let top = mix(textureLoad(forge3d_opaque_scene, a, level).rgb,
                  textureLoad(forge3d_opaque_scene, vec2i(b.x, a.y), level).rgb, w.x);
    let bottom = mix(textureLoad(forge3d_opaque_scene, vec2i(a.x, b.y), level).rgb,
                     textureLoad(forge3d_opaque_scene, b, level).rgb, w.x);
    return mix(top, bottom, w.y);
}

fn forge3d_transmitted_background(pixel: vec2f, roughness: f32) -> vec3f {
    if roughness <= 0.0 { return textureLoad(forge3d_opaque_scene, vec2i(pixel), 0).rgb; }
    let maximum = i32(textureNumLevels(forge3d_opaque_scene)) - 1;
    if roughness >= 1.0 { return textureLoad(forge3d_opaque_scene, vec2i(0), maximum).rgb; }
    let uv = pixel / vec2f(textureDimensions(forge3d_opaque_scene));
    let lod = roughness * f32(maximum);
    let lower = i32(floor(lod));
    let upper = min(lower + 1, maximum);
    return mix(forge3d_transmission_mip(uv, lower), forge3d_transmission_mip(uv, upper), fract(lod));
}

fn gltf_volume_radiance(position: vec3f, pixel: vec2f, v: vec3f, n: vec3f, ior: f32,
    roughness: f32, thickness: f32, scale: vec3f, attenuation: vec4f) -> vec3f {
    let blur = roughness * clamp(2.0 * (ior - 1.0), 0.0, 1.0);
    if thickness <= 0.0 { return forge3d_transmitted_background(pixel, blur); }
    let ray = refract(-v, n, 1.0 / ior) * thickness * scale;
    let exit_clip = camera.view_projection * vec4f(position + ray, 1.0);
    let uv = clamp(exit_clip.xy / exit_clip.w * vec2f(.5,-.5) + .5, vec2f(0.0), vec2f(1.0));
    let size = vec2f(textureDimensions(forge3d_opaque_scene));
    var radiance = forge3d_transmitted_background(clamp(uv * size, vec2f(.5), size - .5), blur);
    if attenuation.w > 0.0 && length(ray) > 0.0 {
        radiance *= pow(attenuation.rgb, vec3f(length(ray) / attenuation.w));
    }
    return radiance;
}
// #endif

fn forge3d_material(index: u32) -> PackedMaterial {
    if (index < forge3d_material_meta.material_count) {
        return forge3d_materials[index];
    }
    return forge3d_materials[forge3d_material_meta.default_index];
}

fn forge3d_material_alpha(index: u32, uv: vec2<f32>) -> f32 {
    let material = forge3d_material(index);
    var alpha = material.base_color.a;
    // #if tex_base
    let texel = textureSample(
        forge3d_tex_base_color,
        forge3d_tex_sampler,
        uv,
    );
    if ((material.flags & 1u) != 0u) {
        alpha = alpha * texel.a;
    }
    // #endif
    return alpha;
}

fn forge3d_safe_direction(v: vec3<f32>) -> vec3<f32> {
    let len = length(v);
    if (len > 1e-6) {
        return v / len;
    }
    return vec3<f32>(0.0, 1.0, 0.0);
}

fn forge3d_radial_falloff(
    distance: f32,
    range: f32,
    inner_radius: f32,
    edge_softness: f32,
    mode: u32,
    exponent: f32,
) -> f32 {
    // Lane 4: the native light-buffer attenuation (inverse square with a
    // quadratic range window); soft radius controls do not apply.
    if (mode == 4u) {
        let ratio = clamp(distance / max(range, 1e-4), 0.0, 1.0);
        return (1.0 - ratio * ratio) / max(distance * distance, 1e-4);
    }
    // Lanes 0-3: the native soft-light-radius curves. The light reaches zero
    // at `range`; edge softness only widens the smoothstep window.
    if (distance >= range) {
        return 0.0;
    }
    var falloff = 1.0;
    if (distance > inner_radius) {
        let t = (distance - inner_radius) / max(range - inner_radius, 1e-5);
        switch mode {
            case 0u: {
                falloff = 1.0 - t;
            }
            case 2u: {
                falloff = 1.0 - t * t * t;
            }
            case 3u: {
                falloff = exp(-exponent * t);
            }
            default: {
                falloff = pow(1.0 - t, exponent);
            }
        }
    }
    if (edge_softness > 0.0) {
        let soft_outer = range + edge_softness;
        let soft_inner = inner_radius - edge_softness;
        let s = clamp((distance - soft_outer) / (soft_inner - soft_outer), 0.0, 1.0);
        falloff = falloff * s * s * (3.0 - 2.0 * s);
    }
    return falloff;
}

struct Forge3dTextureCoordinates {
    normal_mr: vec4f,
    occlusion_emissive: vec4f,
    clearcoat_roughness: vec4f,
    clearcoat_normal: vec4f,
    specular: vec4f,
    sheen: vec4f,
    film: vec4f,
    volume_anisotropy: vec4f,
    relief: vec4f,
}

fn forge3d_texture_coordinates(uv: vec2f) -> Forge3dTextureCoordinates {
    let pair = vec4f(uv, uv);
    return Forge3dTextureCoordinates(pair, pair, pair, pair, pair, pair, pair, pair, pair);
}

// #if scatter_layers
fn forge3d_apply_clearcoat(base: vec3f, coat: vec2f, normal: vec3f, view: vec3f, light: vec3f) -> vec3f {
    if coat.x <= 0.0 { return base; }
    let half_dir = forge3d_safe_direction(view + light);
    let nh = max(dot(normal, half_dir), 0.0);
    let vh = max(dot(view, half_dir), 0.0);
    let fresnel = coat.x * (0.04 + 0.96 * pow(1.0 - vh, 5.0));
    let a2 = pow(max(coat.y, 0.0525), 4.0);
    let denom = nh * nh * (a2 - 1.0) + 1.0;
    let distribution = a2 / max(3.14159265 * denom * denom, 1e-8);
    let visibility = 0.25 / max(vh * vh, 1e-5);
    let coat_light = fresnel * distribution * visibility * max(dot(normal, light), 0.0);
    return base * (1.0 - fresnel) + vec3f(coat_light);
}
// #endif

fn forge3d_evaluate_lighting(
    vertex_color: vec3f, world_position: vec3f, surface_normal: vec3f, view_direction: vec3f,
    material_index: u32, uv: vec2f, tangent: vec4f, view_depth: f32,
) -> vec3f {
    return forge3d_evaluate_textured_lighting(vertex_color, world_position, surface_normal, view_direction,
        material_index, uv, tangent, view_depth, forge3d_texture_coordinates(uv), vec2f(0.0), true);
}

fn forge3d_evaluate_textured_lighting(
    vertex_color: vec3<f32>,
    world_position: vec3<f32>,
    surface_normal: vec3<f32>,
    view_direction: vec3<f32>,
    material_index: u32,
    uv: vec2<f32>,
    tangent: vec4<f32>,
    view_depth: f32,
    coords: Forge3dTextureCoordinates,
    fragment_position: vec2f,
    front: bool,
) -> vec3<f32> {
    let material = forge3d_material(material_index);
    var specular_factor = material.emission.w;
    var specular_color = material.specular_color.rgb;
    let ior = material.optical.x;
    let reflectance = forge3d_dielectric_reflectance(ior);
    // #if transmission
    let transmission = forge3d_sample_transmission(material, coords.clearcoat_normal.zw);
    // #else
    let transmission = 0.0;
    // #endif
    // #if tex_base
    let tex_base = textureSample(
        forge3d_tex_base_color,
        forge3d_tex_sampler,
        uv,
    );
    // #endif
    // #if tex_normal
    let tex_normal = textureSample(
        forge3d_tex_normal,
        // #if scatter_surface
        forge3d_normal_sampler,
        // #else
        forge3d_tex_sampler,
        // #endif
        coords.normal_mr.xy,
    );
    // #endif
    // #if tex_metallic_roughness
    let tex_mr = textureSample(
        forge3d_tex_metallic_roughness,
        // #if scatter_surface
        forge3d_mr_sampler,
        // #else
        forge3d_tex_sampler,
        // #endif
        coords.normal_mr.zw,
    );
    // #endif
    // #if tex_occlusion
    let tex_occlusion = textureSample(
        forge3d_tex_occlusion,
        // #if scatter_surface
        forge3d_occlusion_sampler,
        // #else
        forge3d_tex_sampler,
        // #endif
        coords.occlusion_emissive.xy,
    );
    // #endif
    // #if tex_emissive
    let tex_emissive = textureSample(
        forge3d_tex_emissive,
        // #if scatter_surface
        forge3d_emissive_sampler,
        // #else
        forge3d_tex_sampler,
        // #endif
        coords.occlusion_emissive.zw,
    );
    // #endif
    // #if scatter_layers
    // Implicit gradients and explicit derivatives need uniform control flow,
    // including on either side of the unlit material's early return.
    let coat_weight = textureSample(forge3d_tex_clearcoat, forge3d_clearcoat_sampler, coords.clearcoat_roughness.xy).r;
    let coat_roughness = textureSample(forge3d_tex_clearcoat_roughness, forge3d_clearcoat_roughness_sampler, coords.clearcoat_roughness.zw).g;
    let coat_tex_normal = textureSample(forge3d_tex_clearcoat_normal, forge3d_clearcoat_normal_sampler, coords.clearcoat_normal.xy).xyz;
    // #if !compact_scatter
    let tex_specular = textureSample(forge3d_tex_specular, forge3d_specular_sampler, coords.specular.xy).a;
    let tex_specular_color = textureSample(forge3d_tex_specular_color, forge3d_specular_color_sampler, coords.specular.zw).rgb;
    if (material.flags & (1u << 19u)) != 0u { specular_factor *= tex_specular; }
    if (material.flags & (1u << 20u)) != 0u { specular_color *= tex_specular_color; }
    // #endif
    let diffuse_roughness = material.diffuse_bump.x * gltf_sample_map(material.flags, 6u, coords.relief.xy).r;
    let bump_gradient = material.diffuse_bump.y * gltf_bump_gradient(material.flags, coords.relief.zw);
    let map_sheen_color = gltf_sample_map(material.flags,0u,coords.sheen.xy);
    let map_sheen_roughness = gltf_sample_map(material.flags,1u,coords.sheen.zw);
    let map_film_weight = gltf_sample_map(material.flags,2u,coords.film.xy);
    let map_film_thickness = gltf_sample_map(material.flags,3u,coords.film.zw);
    let map_anisotropy = gltf_sample_map(material.flags,4u,coords.volume_anisotropy.xy);
    let map_thickness = gltf_sample_map(material.flags,5u,coords.volume_anisotropy.zw);
    let pos_dx = dpdx(world_position);
    let pos_dy = dpdy(world_position);
    let uv_dx = dpdx(coords.clearcoat_normal.xy);
    let uv_dy = dpdy(coords.clearcoat_normal.xy);
    // #endif
    var base_color = vertex_color * material.base_color.rgb;
    // #if tex_base
    if ((material.flags & 1u) != 0u) {
        base_color = base_color * tex_base.rgb;
    }
    // #endif
    if ((material.flags & 512u) != 0u) { return base_color; }
    var n = forge3d_safe_direction(surface_normal);
    // #if tex_normal
    if ((material.flags & 2u) != 0u) {
        let mapped = tex_normal.xyz * 2.0 - vec3<f32>(1.0);
        let t = forge3d_safe_direction(tangent.xyz);
        let bitangent = cross(n, t) * tangent.w;
        n = forge3d_safe_direction(
            t * mapped.x * material.texture_factors.x + bitangent * mapped.y * material.texture_factors.y + n * mapped.z,
        );
    }
    // #endif
    var surface = material.surface;
    // #if tex_metallic_roughness
    if ((material.flags & 4u) != 0u) {
        surface.x = surface.x * tex_mr.b;
        surface.y = surface.y * tex_mr.g;
    }
    // #endif
    let v = forge3d_safe_direction(view_direction);
    // #if scatter_layers
    n = gltf_bump_normal(n, pos_dx, -pos_dy, front, bump_gradient);
    let layered_coat = (material.flags & 32768u) != 0u;
    var sheen = material.sheen_layer;
    sheen = vec4f(sheen.rgb * map_sheen_color.rgb,
        max(.07,sheen.w * map_sheen_roughness.a));
    let film_thickness = mix(material.iridescence.z,material.iridescence.w,map_film_thickness.g);
    let film_weight = select(0.0, material.iridescence.x * map_film_weight.r, film_thickness > 0.0);
    let f0 = forge3d_weighted_f0(base_color, surface.x, specular_factor, specular_color, reflectance);
    let grazing = forge3d_grazing_weight(surface.x, specular_factor);
    var film = f0;
    if film_weight > 0.0 {
        film = film_reflectance(f0, clamp(dot(n,v),0.0,1.0), material.iridescence.y, film_thickness);
    }
    let tangent_dir = forge3d_safe_direction(tangent.xyz - n * dot(n,tangent.xyz));
    let bitangent = cross(n,tangent_dir) * tangent.w;
    let rotation = material.optical.y;
    let polar = map_anisotropy;
    let rg = polar.rg * 2.0 - 1.0;
    let authored_axis = select(vec2f(1,0), rg / max(length(rg),1e-6), (material.flags & (1u << 26u)) != 0u);
    let axis = mat2x2f(vec2f(cos(rotation),sin(rotation)), vec2f(-sin(rotation),cos(rotation))) * authored_axis;
    let layers = Forge3dLobes(sheen, film, film_weight, diffuse_roughness, max(material.lobes.y * polar.b,0.0),
        tangent_dir*axis.x + bitangent*axis.y, bitangent*axis.x - tangent_dir*axis.y);
    var coat = vec2f(select(0.0, surface.w, layered_coat), material.lobes.z);
    var coat_normal = forge3d_safe_direction(surface_normal);
    if layered_coat {
        surface.w = 0.0;
        coat.x *= select(1.0, coat_weight, (material.flags & 4096u) != 0u);
        coat.y *= select(1.0, coat_roughness, (material.flags & 8192u) != 0u);
        if ((material.flags & 16384u) != 0u) {
            let perpendicular_y = cross(pos_dy, coat_normal);
            let perpendicular_x = cross(coat_normal, pos_dx);
            let t = perpendicular_y * uv_dx.x + perpendicular_x * uv_dy.x;
            let b = perpendicular_y * uv_dx.y + perpendicular_x * uv_dy.y;
            let scale = inverseSqrt(max(max(dot(t, t), dot(b, b)), 1e-20));
            let mapped = coat_tex_normal * 2.0 - vec3f(1.0);
            coat_normal = forge3d_safe_direction((t * mapped.x + b * mapped.y) * scale * material.lobes.w + coat_normal * mapped.z);
        }
    }
    // #endif
    let shadow_visibility = forge3d_shadow_visibility(world_position, n, view_depth);
    var shadow_caster_consumed = false;
    var direct = vec3<f32>(0.0);
    var debug_hit = false;
    let count = min(forge3d_lighting.light_count, 64u);
    for (var i = 0u; i < count; i = i + 1u) {
        let light = forge3d_lights[i];
        // enabled bit 0 = emitting; bit 1 = rect two-sided (not casts_shadow).
        if ((light.enabled & 1u) == 0u) {
            continue;
        }
        let color_intensity = max(light.color_intensity.rgb, vec3<f32>(0.0))
            * max(light.color_intensity.a, 0.0);
        var contribution = vec3<f32>(0.0);
        var light_distance = 0.0;
        var finite_light = true;
        switch light.kind {
            // #if light_directional
            case 0u: {
                finite_light = false;
                let to_light = forge3d_safe_direction(-light.direction_inner_cos.xyz);
                let lambert = max(dot(n, to_light), 0.0);
                var base_brdf = forge3d_eval_brdf(
                    material.effective_brdf,
                    base_color,
                    surface,
                    material.lobes,
                    n,
                    v,
                    to_light,
                    specular_factor,
                    specular_color,
                    reflectance,
                    transmission,
                );
                // #if scatter_layers
                base_brdf = gltf_layered_brdf(base_brdf,layers,base_color,surface.x,surface.y,n,v,to_light,f0,grazing,transmission);
                // #endif
                contribution = base_brdf * color_intensity * lambert;
                // #if scatter_layers
                if coat.x > 0.0 {
                    contribution = forge3d_apply_clearcoat(base_brdf * lambert, coat, coat_normal, v, to_light) * color_intensity;
                }
                // #endif
                if (!shadow_caster_consumed && light.casts_shadow != 0u) {
                    shadow_caster_consumed = true;
                    contribution = contribution * shadow_visibility;
                }
            }
            // #endif
            // #if light_point_spot
            case 1u, 2u: {
                let range = max(light.position_range.a, 1e-5);
                let edge_softness = light.soft_params.y;
                let to_source = light.position_range.xyz - world_position;
                light_distance = length(to_source);
                if (light_distance > range + edge_softness) {
                    continue;
                }
                let to_light = to_source / max(light_distance, 1e-6);
                var falloff = forge3d_radial_falloff(
                    light_distance,
                    range,
                    light.soft_params.x,
                    edge_softness,
                    light.falloff_mode,
                    light.soft_params.z,
                );
                if (light.kind == 2u) {
                    let inner_cos = light.direction_inner_cos.w;
                    let outer_cos = light.soft_params.w;
                    let cone_cos = dot(
                        forge3d_safe_direction(light.direction_inner_cos.xyz),
                        -to_light,
                    );
                    let span = max(inner_cos - outer_cos, 1e-5);
                    let t = clamp((cone_cos - outer_cos) / span, 0.0, 1.0);
                    falloff = falloff * t * t * (3.0 - 2.0 * t);
                }
                let lambert = max(dot(n, to_light), 0.0);
                var base_brdf = forge3d_eval_brdf(
                    material.effective_brdf,
                    base_color,
                    surface,
                    material.lobes,
                    n,
                    v,
                    to_light,
                    specular_factor,
                    specular_color,
                    reflectance,
                    transmission,
                );
                // #if scatter_layers
                base_brdf = gltf_layered_brdf(base_brdf,layers,base_color,surface.x,surface.y,n,v,to_light,f0,grazing,transmission);
                // #endif
                contribution = base_brdf * color_intensity * lambert * falloff;
                // #if scatter_layers
                if coat.x > 0.0 {
                    contribution = forge3d_apply_clearcoat(base_brdf * lambert, coat, coat_normal, v, to_light) * color_intensity * falloff;
                }
                // #endif
            }
            // #endif
            // #if light_rect
            default: {
                let center = light.position_range.xyz;
                let range = max(light.position_range.a, 1e-5);
                let edge_softness = light.soft_params.y;
                let rect_normal = forge3d_safe_direction(light.direction_inner_cos.xyz);
                let to_fragment = world_position - center;
                light_distance = length(to_fragment);
                if (light_distance > range + edge_softness) {
                    continue;
                }
                let two_sided = (light.enabled & 2u) != 0u;
                if (!two_sided && dot(to_fragment, rect_normal) < 0.0) {
                    continue;
                }
                let right = forge3d_safe_direction(light.right_width.xyz);
                let up = forge3d_safe_direction(light.up_height.xyz);
                let half_width = max(light.right_width.a, 0.0) * 0.5;
                let half_height = max(light.up_height.a, 0.0) * 0.5;
                let area = max(
                    light.right_width.a * light.up_height.a,
                    1e-5,
                );
                var rect_term = 0.0;
                if (forge3d_lighting.area_mode == 0u) {
                    let closest = center
                        + right * clamp(dot(-to_fragment, right), -half_width, half_width)
                        + up * clamp(dot(-to_fragment, up), -half_height, half_height);
                    let to_closest = closest - world_position;
                    let closest_distance = length(to_closest);
                    let to_light = to_closest / max(closest_distance, 1e-6);
                    let angle = clamp(abs(dot(n, to_light)), 0.0, 1.0);
                    let lut_coord = vec2<i32>(
                        clamp(i32(angle * 63.0), 0, 63),
                        32,
                    );
                    let matrix_term = textureLoad(
                        forge3d_ltc_lut,
                        lut_coord,
                        0,
                    );
                    let amplitude_term = textureLoad(
                        forge3d_ltc_lut,
                        lut_coord + vec2<i32>(0, 64),
                        0,
                    ).r;
                    let lobe = max(
                        matrix_term.x * matrix_term.y
                            - matrix_term.z * matrix_term.w,
                        0.0,
                    );
                    let area_factor = area
                        / (closest_distance * closest_distance + area);
                    rect_term = area_factor
                        * max(amplitude_term * lobe, 0.0)
                        * max(dot(n, to_light), 0.0);
                } else {
                    let sample_count = min(forge3d_lighting.area_sample_count, 16u);
                    var accumulated = 0.0;
                    var sampled = 0.0;
                    for (var sample_index = 0u; sample_index < 16u; sample_index = sample_index + 1u) {
                        if (sample_index >= sample_count) {
                            continue;
                        }
                        let strata_x = f32(sample_index % 4u) + 0.5;
                        let strata_y = f32(sample_index / 4u) + 0.5;
                        let sample_point = center
                            + right * ((strata_x * 0.25 - 0.5) * light.right_width.a)
                            + up * ((strata_y * 0.25 - 0.5) * light.up_height.a);
                        let to_sample = sample_point - world_position;
                        let sample_distance = length(to_sample);
                        let to_light = to_sample / max(sample_distance, 1e-6);
                        accumulated = accumulated
                            + max(dot(n, to_light), 0.0)
                                / max(sample_distance * sample_distance, 1.0);
                        sampled = sampled + 1.0;
                    }
                    rect_term = accumulated / max(sampled, 1.0);
                }
                var area_brdf = forge3d_eval_brdf(
                    material.effective_brdf,
                    base_color,
                    surface,
                    material.lobes,
                    n,
                    v,
                    forge3d_safe_direction(-to_fragment),
                    specular_factor,
                    specular_color,
                    reflectance,
                    transmission,
                );
                // #if scatter_layers
                area_brdf = gltf_layered_brdf(area_brdf,layers,base_color,surface.x,surface.y,n,v,
                    forge3d_safe_direction(-to_fragment),f0,grazing,transmission);
                // #endif
                contribution = area_brdf * color_intensity * rect_term;
            }
            // #else
            default: {
                continue;
            }
            // #endif
        }
        // #if light_debug_bounds
        if (
            finite_light
            && forge3d_lighting.debug_bounds != 0u
        ) {
            let effective = max(
                light.position_range.a + light.soft_params.y,
                1e-5,
            );
            if (abs(light_distance - effective) / effective <= 0.02) {
                debug_hit = true;
            }
        }
        // #endif
        direct = direct + max(contribution, vec3<f32>(0.0));
    }
    // #if ibl
    // #if scatter_layers
    var reflection_normal = n;
    if layers.anisotropy > 0.0 {
        let bent = forge3d_safe_direction(cross(cross(layers.bitangent, v), layers.bitangent));
        reflection_normal = forge3d_safe_direction(mix(bent,n,pow(1.0 - layers.anisotropy*(1.0-surface.y),4.0)));
    }
    let ibl_ambient = forge3d_layered_ibl(n,v,base_color,surface.x,surface.y,specular_factor,specular_color,
        reflectance,transmission,reflection_normal,film,film_weight,sheen, gltf_rough_albedo(base_color, diffuse_roughness, abs(dot(n,v))),
        (material.flags & (1u << 30u)) != 0u);
    // #else
    let ibl_ambient = forge3d_eval_ibl(n, v, base_color, surface.x, surface.y, specular_factor, specular_color, reflectance, transmission);
    // #endif
    let material_ibl = forge3d_ibl.enabled != 0u && (forge3d_ibl.pad0.x == 0u || (material.flags & 131072u) != 0u);
    var ambient = select(base_color * (0.08 * (1.0 - transmission)), ibl_ambient, material_ibl);
    // #if scatter_layers
    if coat.x > 0.0 && material_ibl {
        let nv = max(dot(coat_normal, v), 0.0);
        let fresnel = coat.x * (0.04 + 0.96 * pow(1.0 - nv, 5.0));
        ambient = ambient * (1.0 - fresnel)
            + coat.x * forge3d_eval_ibl(coat_normal, v, vec3f(0.0), 0.0, coat.y, 1.0, vec3f(1.0), 0.04, 0.0);
    }
    // #endif
    // #else
    var ambient = base_color * (0.08 * (1.0 - transmission));
    // #endif
    // #if tex_occlusion
    if ((material.flags & 8u) != 0u) {
        ambient = ambient * mix(1.0, tex_occlusion.r, material.texture_factors.z);
    }
    // #endif
    // #if probes
    let local = local_probe_lighting(world_position, n, v, surface.y);
    let local_fresnel = forge3d_weighted_f0(base_color, surface.x, specular_factor, specular_color, reflectance);
    ambient = mix(ambient, base_color * local.irradiance * (1.0 - surface.x) * (1.0 - transmission), local.weight);
    ambient = ambient + local.reflection * local_fresnel * local.reflection_weight;
    // #endif
    var result = (ambient + direct) * max(forge3d_lighting.exposure, 0.0);
    // #if transmission
    let dielectric_f0 = min(specular_color * reflectance, vec3f(1.0));
    let fresnel = specular_factor * forge3d_schlick(abs(dot(n, v)), dielectric_f0);
    let through = transmission * (1.0 - surface.x) * (vec3f(1.0) - fresnel);
    // #if scatter_layers
    let thickness = material.optical.z * map_thickness.g;
    // #else
    let thickness = material.optical.z;
    // #endif
    var radiance = gltf_volume_radiance(world_position,fragment_position,v,n,ior,surface.y,thickness,
        material.volume_scale.xyz,material.attenuation);
    if material.optical.w > 0.0 && thickness > 0.0 {
        let spread = (ior-1.0) * .025 * material.optical.w;
        radiance.r = gltf_volume_radiance(world_position,fragment_position,v,n,max(1.0,ior-spread),surface.y,thickness,
            material.volume_scale.xyz,material.attenuation).r;
        radiance.b = gltf_volume_radiance(world_position,fragment_position,v,n,ior+spread,surface.y,thickness,
            material.volume_scale.xyz,material.attenuation).b;
    }
    result += through * base_color * radiance;
    // #endif
    var emission = material.emission.rgb;
    // #if tex_emissive
    if ((material.flags & 16u) != 0u) {
        emission = tex_emissive.rgb * select(vec3<f32>(1.0), emission, (material.flags & 262144u) != 0u);
    }
    // #endif
    result = result + emission;
    if (debug_hit) {
        result = mix(result, vec3<f32>(1.0, 0.0, 1.0), 0.75);
    }
    result = forge3d_shadow_debug_color(result, world_position, n, view_depth);
    // #if probes
    return local_probe_debug(max(result, vec3<f32>(0.0)), local);
    // #else
    return max(result, vec3<f32>(0.0));
    // #endif
}

// #if capture
// Capture AOV helpers: the material base color and shading normal exactly as
// forge3d_evaluate_lighting resolves them, before any light is applied.
fn forge3d_surface_albedo(vertex_color: vec3<f32>, material_index: u32, uv: vec2<f32>) -> vec3<f32> {
    let material = forge3d_material(material_index);
    var base_color = vertex_color * material.base_color.rgb;
    // #if tex_base
    let tex_base = textureSample(forge3d_tex_base_color, forge3d_tex_sampler, uv);
    if ((material.flags & 1u) != 0u) {
        base_color = base_color * tex_base.rgb;
    }
    // #endif
    return base_color;
}

fn forge3d_surface_normal(
    surface_normal: vec3<f32>,
    tangent: vec4<f32>,
    material_index: u32,
    uv: vec2<f32>,
) -> vec3<f32> {
    let material = forge3d_material(material_index);
    var n = forge3d_safe_direction(surface_normal);
    // #if tex_normal
    // #if scatter_surface
    let tex_normal = textureSample(forge3d_tex_normal, forge3d_normal_sampler, uv);
    // #else
    let tex_normal = textureSample(forge3d_tex_normal, forge3d_tex_sampler, uv);
    // #endif
    if ((material.flags & 2u) != 0u) {
        let mapped = tex_normal.xyz * 2.0 - vec3<f32>(1.0);
        let t = forge3d_safe_direction(tangent.xyz);
        let bitangent = cross(n, t) * tangent.w;
        n = forge3d_safe_direction(t * mapped.x * material.texture_factors.x + bitangent * mapped.y * material.texture_factors.y + n * mapped.z);
    }
    // #endif
    return n;
}
// #endif
