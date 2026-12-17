// #if scatter_surface
@group(2) @binding(22) var<storage, read> gltf_map_words: array<u32>;

fn gltf_wrap_index(i: i32, size: i32, mode: u32) -> i32 {
    if mode == 1u { return clamp(i,0,size-1); }
    let period = select(size, 2*size, mode == 2u);
    let repeated = ((i % period) + period) % period;
    return select(repeated, period - 1 - repeated, repeated >= size);
}

fn gltf_map_texel(start: u32, size: vec2u, coord: vec2i, flags: u32) -> vec4f {
    let x = gltf_wrap_index(coord.x,i32(size.x),flags & 3u);
    let y = gltf_wrap_index(coord.y,i32(size.y),(flags >> 2u) & 3u);
    let value = unpack4x8unorm(gltf_map_words[start + u32(y)*size.x + u32(x)]);
    if (flags & 128u) == 0u { return value; }
    let rgb = select(value.rgb / 12.92, pow((value.rgb + .055) / 1.055, vec3f(2.4)), value.rgb > vec3f(.04045));
    return vec4f(rgb,value.a);
}

fn gltf_map_mip(header: u32, level: u32, base_size: vec2u, uv: vec2f, flags: u32, linear: bool) -> vec4f {
    var size = base_size;
    var start = gltf_map_words[header];
    for (var i=0u; i<level; i++) {
        start += size.x*size.y;
        size = max(size / 2u, vec2u(1));
    }
    let position = uv * vec2f(size);
    if !linear { return gltf_map_texel(start,size,vec2i(floor(position)),flags); }
    let base = vec2i(floor(position-.5));
    let weight = fract(position-.5);
    return mix(mix(gltf_map_texel(start,size,base,flags),gltf_map_texel(start,size,base+vec2i(1,0),flags),weight.x),
        mix(gltf_map_texel(start,size,base+vec2i(0,1),flags),gltf_map_texel(start,size,base+vec2i(1,1),flags),weight.x),weight.y);
}

fn gltf_sample_map_grad(flags: u32, slot: u32, uv: vec2f, dx: vec2f, dy: vec2f) -> vec4f {
    if (flags & (1u << (22u+slot))) == 0u { return vec4f(1.0); }
    let header = slot*5u;
    let size = vec2u(gltf_map_words[header+1u],gltf_map_words[header+2u]);
    let highest = gltf_map_words[header+3u]-1u;
    let sampling = gltf_map_words[header+4u];
    let rho = max(length(dx*vec2f(size)),length(dy*vec2f(size)));
    let lod = clamp(log2(max(rho,1.0)),0.0,f32(highest));
    let linear = (sampling & select(16u,32u,rho>1.0)) != 0u;
    if (sampling & 64u) == 0u { return gltf_map_mip(header,u32(round(lod)),size,uv,sampling,linear); }
    let lower = u32(floor(lod));
    let first = gltf_map_mip(header,lower,size,uv,sampling,linear);
    if lower == highest { return first; }
    return mix(first,gltf_map_mip(header,lower+1u,size,uv,sampling,linear),fract(lod));
}

fn gltf_sample_map(flags: u32, slot: u32, uv: vec2f) -> vec4f {
    return gltf_sample_map_grad(flags, slot, uv, dpdx(uv), dpdy(uv));
}

// Mikkelsen's forward differences. Use WebGL's upward screen-space Y axis
// for the neighbour sample as well as for the corresponding surface tangent.
fn gltf_bump_gradient(flags: u32, uv: vec2f) -> vec2f {
    let dx = dpdx(uv);
    let dy = -dpdy(uv);
    if (flags & (1u << 29u)) == 0u || (flags & 2u) != 0u { return vec2f(0.0); }
    let height = gltf_sample_map_grad(flags, 7u, uv, dx, dy).r;
    return vec2f(gltf_sample_map_grad(flags, 7u, uv + dx, dx, dy).r,
                 gltf_sample_map_grad(flags, 7u, uv + dy, dx, dy).r) - height;
}

fn gltf_bump_normal(n: vec3f, position_dx: vec3f, position_dy: vec3f, front: bool, slope: vec2f) -> vec3f {
    if all(slope == vec2f(0.0)) { return n; }
    let tx = forge3d_safe_direction(position_dx);
    let ty = forge3d_safe_direction(position_dy);
    let r1 = cross(ty,n);
    let r2 = cross(n,tx);
    let det = dot(tx,r1) * select(-1.0, 1.0, front);
    if abs(det) < 1e-8 { return n; }
    return normalize(abs(det)*n - sign(det)*(slope.x*r1 + slope.y*r2));
}
// #endif
