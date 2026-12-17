// Optical layers for authored glTF scatter materials.
// #if scatter_surface
struct Forge3dLobes {
    sheen: vec4f,
    film: vec3f,
    film_weight: f32,
    diffuse_roughness: f32,
    anisotropy: f32,
    tangent: vec3f,
    bitangent: vec3f,
}

fn film_sensitivity(path_nm: f32, shift: vec3f) -> vec3f {
    // Fourier-domain XYZ sensitivity fit (Belcour and Barla, 2017).
    let phase = 2.0 * FORGE3D_PI * path_nm * 1e-9;
    let variance = vec3f(4.3278e9, 9.3046e9, 6.6121e9);
    var xyz = vec3f(5.4856e-13, 4.4201e-13, 5.2481e-13) * sqrt(2.0 * FORGE3D_PI * variance)
        * cos(vec3f(1.6810e6, 1.7953e6, 2.2084e6) * phase + shift) * exp(-phase * phase * variance);
    xyz.x += 9.7470e-14 * sqrt(2.0 * FORGE3D_PI * 4.5282e9) * cos(2.2399e6 * phase + shift.x) * exp(-4.5282e9 * phase * phase);
    let xyz_to_rgb = mat3x3f(vec3f(3.2404542, -.969266, .0556434), vec3f(-1.5371385, 1.8760108, -.2040259),
        vec3f(-.4985314, .041556, 1.0572252));
    return xyz_to_rgb * (xyz / 1.0685e-7);
}

fn film_reflectance(f0: vec3f, cosine: f32, film_ior: f32, thickness: f32) -> vec3f {
    let eta = mix(1.0, film_ior, smoothstep(0.0, 0.03, thickness));
    let cosine2 = sqrt(max(0.0, 1.0 - (1.0 - cosine * cosine) / (eta * eta)));
    let r12 = forge3d_schlick(cosine, vec3f(forge3d_dielectric_reflectance(eta))).r;
    let root = sqrt(clamp(f0, vec3f(0.0), vec3f(.9999)));
    let substrate = (1.0 + root) / (1.0 - root);
    let ratio = (substrate - eta) / (substrate + eta);
    let r23 = forge3d_schlick(cosine2, ratio * ratio);
    let shift = vec3f(FORGE3D_PI) + select(vec3f(0.0), vec3f(FORGE3D_PI), substrate < vec3f(eta));
    let product = clamp(r12 * r23, vec3f(1e-5), vec3f(.9999));
    let transmitted = 1.0 - r12;
    let series = transmitted * transmitted * r23 / (1.0 - product);
    var amplitude = series - transmitted;
    var response = r12 + series;
    let path = 2.0 * eta * thickness * cosine2;
    for (var order = 1; order <= 2; order++) {
        amplitude *= sqrt(product);
        response += 2.0 * amplitude * film_sensitivity(f32(order) * path, f32(order) * shift);
    }
    return max(response, vec3f(0.0));
}

fn sheen_albedo(cosine: f32, r: f32) -> f32 {
    let a = -1.9362 + 1.0678 * r + .4573 * r * r - .8469 / (r + .1);
    let b = -.6014 + .5538 * r - .4670 * r * r - .1255 / (r + .1);
    return clamp(exp(a * cosine + b), 0.0, 1.0);
}

// Energy-preserving Oren–Nayar diffuse (Portsmouth et al., JCGT 2025).
fn gltf_fon_albedo(cosine: f32, roughness: f32, a: f32) -> f32 {
    let x = 1.0 - clamp(cosine,0.0,1.0);
    let g = x * (.0571085289 + x * (.491881867 + x * (-.332181442 + x * .0714429953)));
    return a * (1.0 + roughness * g);
}
fn gltf_rough_average(roughness: f32, a: f32) -> f32 {
    return a * (1.0 + (2.0/3.0 - 28.0/(15.0*FORGE3D_PI)) * roughness);
}
fn gltf_rough_multiple(rho: vec3f, average: f32) -> vec3f {
    return rho * rho * average / max(vec3f(1e-7), 1.0 - rho * (1.0-average));
}
fn gltf_rough_albedo(base: vec3f, roughness: f32, nv: f32) -> vec3f {
    if roughness <= 1e-7 { return base; }
    let rho = clamp(base,vec3f(0.0),vec3f(1.0));
    let a = 1.0 / (1.0 + (.5-2.0/(3.0*FORGE3D_PI)) * roughness);
    let directional = gltf_fon_albedo(nv,roughness,a);
    return mix(gltf_rough_multiple(rho,gltf_rough_average(roughness,a)),rho,directional);
}
fn gltf_rough_brdf(base: vec3f, roughness: f32, nl: f32, nv: f32, lv: f32) -> vec3f {
    let rho = clamp(base,vec3f(0.0),vec3f(1.0));
    let s = lv - nl * nv;
    let angular = select(s, s / max(max(nl,nv),1e-7), s > 0.0);
    let a = 1.0 / (1.0 + (.5-2.0/(3.0*FORGE3D_PI)) * roughness);
    let average = gltf_rough_average(roughness,a);
    let multiple = (1.0-gltf_fon_albedo(nv,roughness,a))*(1.0-gltf_fon_albedo(nl,roughness,a))/max(1e-7,1.0-average);
    return (rho*a*(1.0+roughness*angular) + gltf_rough_multiple(rho,average)*multiple) / FORGE3D_PI;
}

fn gltf_layered_brdf(ordinary: vec3f, layers: Forge3dLobes, base: vec3f, metallic: f32, roughness: f32,
    n: vec3f, v: vec3f, l: vec3f, f0: vec3f, grazing: f32, transmission: f32) -> vec3f {
    let nl = max(dot(n,l), 1e-5);
    let nv = max(dot(n,v), 1e-5);
    let h = forge3d_half_vector(v,l);
    let nh = clamp(dot(n,h), 0.0, 1.0);
    var response = ordinary;
    let fresnel = mix(mix(f0, vec3f(grazing), pow(1.0 - clamp(dot(v,h),0.0,1.0),5.0)), layers.film, layers.film_weight);
    if layers.anisotropy > 0.0 || layers.film_weight > 0.0 {
        let alpha_b = max(roughness * roughness, .00275625);
        let alpha_t = mix(alpha_b, 1.0, layers.anisotropy * layers.anisotropy);
        let t = layers.tangent;
        let b = layers.bitangent;
        let visibility = .5 / max(nl * length(vec3f(alpha_t * dot(t,v), alpha_b * dot(b,v), nv))
            + nv * length(vec3f(alpha_t * dot(t,l), alpha_b * dot(b,l), nl)), 1e-7);
        let normal_h = vec3f(dot(t,h) / alpha_t, dot(b,h) / alpha_b, nh);
        let denom = max(dot(normal_h,normal_h), 1e-7);
        let distribution = 1.0 / (FORGE3D_PI * alpha_t * alpha_b * denom * denom);
        response = forge3d_diffuse_lambert(base, metallic) * (1.0-transmission) * (1.0-fresnel) + fresnel * visibility * distribution;
    }
    if layers.diffuse_roughness > 1e-7 {
        let rough_diffuse = gltf_rough_brdf(base,layers.diffuse_roughness,nl,nv,dot(l,v));
        response += (rough_diffuse - base / FORGE3D_PI) * (1.0-metallic) * (1.0-transmission) * (1.0-fresnel);
    }
    let s = layers.sheen;
    let strength = max(s.r,max(s.g,s.b));
    if strength > 0.0 {
        let inverse_alpha = 1.0 / (s.w * s.w);
        let charlie = (2.0 + inverse_alpha) * pow(max(1.0-nh*nh, .0078125), .5*inverse_alpha) / (2.0*FORGE3D_PI);
        let neubelt = min(1.0, .25 / max(nl + nv - nl*nv, 1e-7));
        response = response * (1.0 - strength * max(sheen_albedo(nv,s.w), sheen_albedo(nl,s.w))) + s.rgb * charlie * neubelt;
    }
    return response;
}
// #endif
