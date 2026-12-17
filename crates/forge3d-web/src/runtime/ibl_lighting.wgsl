struct Forge3dIblUniform {
    enabled: u32,
    specular_mip_count: u32,
    pad0: vec2<u32>,
    intensity: f32,
    rotation_radians: f32,
    pad1: vec2<f32>,
    physical_dfg: array<vec4u,64>,
};

@group(3) @binding(0) var forge3d_ibl_specular: texture_cube<f32>;
@group(3) @binding(1) var forge3d_ibl_irradiance: texture_cube<f32>;
@group(3) @binding(2) var forge3d_ibl_sampler: sampler;
@group(3) @binding(3) var forge3d_ibl_brdf_lut: texture_2d<f32>;
@group(3) @binding(4) var<uniform> forge3d_ibl: Forge3dIblUniform;

fn forge3d_ibl_rotate_y(direction: vec3<f32>, radians: f32) -> vec3<f32> {
    let c = cos(radians);
    let s = sin(radians);
    return vec3<f32>(
        direction.x * c + direction.z * s,
        direction.y,
        direction.z * c - direction.x * s,
    );
}

fn forge3d_eval_ibl(
    n: vec3<f32>,
    v: vec3<f32>,
    base_color: vec3<f32>,
    metallic: f32,
    roughness: f32,
    specular_factor: f32,
    specular_color: vec3f,
    reflectance: f32,
    transmission: f32,
) -> vec3<f32> {
    return forge3d_layered_ibl(n,v,base_color,metallic,roughness,specular_factor,specular_color,reflectance,
        transmission,n,vec3f(0.0),0.0,vec4f(0.0),base_color,false);
}

fn forge3d_layered_ibl(n: vec3f, v: vec3f, base_color: vec3f, metallic: f32, roughness: f32,
    specular_factor: f32, specular_color: vec3f, reflectance: f32, transmission: f32,
    reflection_normal: vec3f, film: vec3f, film_weight: f32, sheen: vec4f, diffuse_albedo: vec3f, physical_environment: bool) -> vec3f {
    let rotation = forge3d_ibl.rotation_radians;
    // Equirectangular DataTexture row zero maps to the opposite pole in Three.js.
    let axes = vec3f(1.0, select(1.0, -1.0, physical_environment), 1.0);
    let rotated_normal = forge3d_ibl_rotate_y(n * axes, rotation);
    var reflection = reflect(-v, reflection_normal);
    if physical_environment {
        reflection = normalize(mix(reflection, reflection_normal, pow(clamp(roughness, 0.0, 1.0), 4.0)));
    }
    let rotated_reflection = forge3d_ibl_rotate_y(reflection * axes, rotation);
    let ndotv = clamp(dot(n, v), 0.0, 1.0);
    let rough = clamp(roughness, 0.0, 1.0);
    let mip_count = max(forge3d_ibl.specular_mip_count, 1u);
    var irradiance = textureSampleLevel(
        forge3d_ibl_irradiance,
        forge3d_ibl_sampler,
        rotated_normal,
        0.0,
    ).rgb;
    if physical_environment || forge3d_ibl.pad0.x != 0u {
        // The roughness-one prefilter is a normalized cosine-weighted average
        // of the hemisphere. It supplies Lambertian diffuse for Studio's clay.
        irradiance = textureSampleLevel(
            forge3d_ibl_specular,
            forge3d_ibl_sampler,
            rotated_normal,
            f32(mip_count - 1u),
        ).rgb;
    }
    let specular_mip = rough * rough * f32(mip_count - 1u);
    let prefiltered = textureSampleLevel(
        forge3d_ibl_specular,
        forge3d_ibl_sampler,
        rotated_reflection,
        specular_mip,
    ).rgb;
    let brdf = textureSampleLevel(
        forge3d_ibl_brdf_lut,
        forge3d_ibl_sampler,
        vec2<f32>(ndotv, rough),
        0.0,
    ).rg;
    let f0 = forge3d_weighted_f0(base_color, metallic, specular_factor, specular_color, reflectance);
    let grazing = forge3d_grazing_weight(metallic, specular_factor);
    let fresnel_weight = pow(1.0 - ndotv, 5.0);
    let schlick = mix(mix(f0, max(vec3f((1.0 - rough) * grazing), f0), fresnel_weight), film, film_weight);
    let dielectric_f0 = forge3d_weighted_f0(base_color, 0.0, specular_factor, specular_color, reflectance);
    let dielectric_schlick = mix(dielectric_f0, max(vec3f((1.0 - rough) * specular_factor), dielectric_f0), fresnel_weight);
    let kD = (vec3f(1.0) - forge3d_diffuse_fresnel(schlick, dielectric_schlick, specular_color)) * (1.0 - metallic);
    let diffuse = irradiance * diffuse_albedo * kD * (1.0 - transmission);
    let specular = prefiltered * (schlick * brdf.x + brdf.y * grazing);
    var sum = diffuse + specular;
    // #if scatter_surface
    if physical_environment {
        let dfg = gltf_dfg(rough, ndotv);
        let fr = mix(f0, film, film_weight);
        let single = fr * dfg.x + grazing * dfg.y;
        let missing = 1.0 - dfg.x - dfg.y;
        let average = fr + (1.0 - fr) / 21.0;
        let multiple = single * average * missing / max(vec3f(1e-6), 1.0 - missing * average);
        let dielectric = mix(dielectric_f0, film, film_weight);
        let dielectric_single = dielectric * dfg.x + specular_factor * dfg.y;
        let dielectric_average = dielectric + (1.0 - dielectric) / 21.0;
        let dielectric_total = dielectric_single / max(vec3f(1e-6), 1.0 - missing * dielectric_average);
        let albedo = diffuse_albedo * (1.0 - metallic) * (1.0 - transmission) * (1.0 - dielectric_total);
        sum = prefiltered * single + irradiance * (multiple + albedo);
    }
    if any(sheen.rgb > vec3f(0.0)) {
        let albedo = sheen_albedo(ndotv, sheen.w);
        sum = sum * (1.0 - max(sheen.r,max(sheen.g,sheen.b))*albedo) + irradiance * sheen.rgb * albedo;
    }
    // #endif
    return sum * max(forge3d_ibl.intensity, 0.0);
}
