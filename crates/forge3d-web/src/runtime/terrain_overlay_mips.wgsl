@group(0) @binding(0) var previous_level: texture_2d<f32>;

@vertex
fn mip_vertex(@builtin(vertex_index) index: u32) -> @builtin(position) vec4<f32> {
    let vertex = vec2<f32>(f32((index << 1u) & 2u), f32(index & 2u));
    return vec4<f32>(vertex * 2.0 - vec2<f32>(1.0), 0.0, 1.0);
}

@fragment
fn mip_fragment(@builtin(position) position: vec4<f32>) -> @location(0) vec4<f32> {
    let source_size = textureDimensions(previous_level);
    let target_size = max(source_size / 2u, vec2<u32>(1u));
    let scale = vec2<f32>(source_size) / vec2<f32>(target_size);
    let pixel = floor(position.xy);
    let start = pixel * scale;
    let end = min((pixel + vec2<f32>(1.0)) * scale, vec2<f32>(source_size));
    let first = vec2<i32>(floor(start));
    let last = vec2<i32>(ceil(end));
    // At odd dimensions a destination texel can overlap three source texels.
    // The sRGB source view decodes RGB before averaging and the target re-encodes it.
    var sum = vec4<f32>(0.0);
    for (var y = first.y; y < last.y; y += 1) {
        let wy = min(end.y, f32(y + 1)) - max(start.y, f32(y));
        for (var x = first.x; x < last.x; x += 1) {
            let wx = min(end.x, f32(x + 1)) - max(start.x, f32(x));
            sum += textureLoad(previous_level, vec2<i32>(x, y), 0) * (wx * wy);
        }
    }
    let span = end - start;
    return sum / (span.x * span.y);
}
