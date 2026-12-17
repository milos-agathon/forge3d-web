// #if scatter_surface
fn gltf_dfg_texel(index: u32) -> vec2f {
    return unpack2x16float(forge3d_ibl.physical_dfg[index / 4u][index % 4u]);
}

fn gltf_dfg(roughness: f32, ndotv: f32) -> vec2f {
    let p = clamp(vec2f(roughness, ndotv) * 16.0 - 0.5, vec2f(0.0), vec2f(15.0));
    let lo = vec2u(floor(p));
    let hi = min(lo + vec2u(1), vec2u(15));
    let f = fract(p);
    return mix(mix(gltf_dfg_texel(lo.y * 16u + lo.x),
                   gltf_dfg_texel(lo.y * 16u + hi.x), f.x),
               mix(gltf_dfg_texel(hi.y * 16u + lo.x),
                   gltf_dfg_texel(hi.y * 16u + hi.x), f.x), f.y);
}
// #endif
