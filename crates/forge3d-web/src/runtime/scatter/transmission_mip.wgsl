@group(0) @binding(0) var source: texture_2d<f32>;

@vertex
fn vs_main(@builtin(vertex_index) vertex: u32) -> @builtin(position) vec4f {
    let x = f32((vertex << 1u) & 2u);
    let y = f32(vertex & 2u);
    return vec4f(x * 2.0 - 1.0, y * 2.0 - 1.0, 0.0, 1.0);
}

@fragment
fn fs_main(@builtin(position) position: vec4f) -> @location(0) vec4f {
    let size = vec2f(textureDimensions(source));
    let output_size = max(floor(size * 0.5), vec2f(1.0));
    // Centre-aligned linear reduction also matches the reference mip footprint
    // on odd dimensions, where an area average would include the outer texels.
    let pixel = position.xy * size / output_size - 0.5;
    let limit = vec2i(size) - 1;
    let lo = clamp(vec2i(floor(pixel)), vec2i(0), limit);
    let hi = clamp(vec2i(floor(pixel)) + 1, vec2i(0), limit);
    let weight = fract(pixel);
    let a = mix(textureLoad(source, lo, 0), textureLoad(source, vec2i(hi.x, lo.y), 0), weight.x);
    let b = mix(textureLoad(source, vec2i(lo.x, hi.y), 0), textureLoad(source, hi, 0), weight.x);
    return mix(a, b, weight.y);
}
