use super::{unsupported, ParsedTextureSet, WebError};
use wgpu::util::DeviceExt;

// Extra optical maps share one fragment binding so a fully textured glTF material
// can coexist with environment maps and the transmission backdrop on WebGPU.
const FIRST_MAP: usize = 11;
const HEADER_WORDS: usize = 5 * (super::SEMANTIC_FIELDS.len() - FIRST_MAP);

pub(super) fn header_bytes(set: &ParsedTextureSet) -> u64 {
    if set.images[FIRST_MAP..].iter().any(Option::is_some) { HEADER_WORDS as u64 * 4 } else { 0 }
}

pub(super) fn empty(device: &wgpu::Device) -> wgpu::Buffer {
    device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
        label: Some("forge3d-empty-optical-maps"), contents: &[0; 4], usage: wgpu::BufferUsages::STORAGE,
    })
}

fn wrap_code(mode: wgpu::AddressMode) -> u32 {
    match mode { wgpu::AddressMode::ClampToEdge => 1, wgpu::AddressMode::MirrorRepeat => 2, _ => 0 }
}

pub(super) fn upload(device: &wgpu::Device, set: &ParsedTextureSet) -> Result<Option<wgpu::Buffer>, WebError> {
    if header_bytes(set) == 0 { return Ok(None); }
    let bytes = header_bytes(set) + set.images[FIRST_MAP..].iter().flatten().flat_map(|image| &image.levels)
        .map(|level| level.data.len() as u64).sum::<u64>();
    if bytes > u64::from(device.limits().max_storage_buffer_binding_size) {
        return Err(WebError::new(super::Forge3DErrorCode::ResourceLimitExceeded, "optical maps exceed maxStorageBufferBindingSize"));
    }
    let mut words = vec![0_u32; HEADER_WORDS];
    words.reserve((bytes / 4) as usize - HEADER_WORDS);
    for (slot, image) in set.images[FIRST_MAP..].iter().enumerate() {
        let Some(image) = image else { continue; };
        if !matches!(image.format, wgpu::TextureFormat::Rgba8Unorm | wgpu::TextureFormat::Rgba8UnormSrgb) {
            return Err(unsupported("optical material maps require rgba8unorm or rgba8unorm-srgb"));
        }
        let sampler = set.samplers[FIRST_MAP + slot].unwrap_or(set.sampler);
        let flags = wrap_code(sampler.address_mode_u) | (wrap_code(sampler.address_mode_v) << 2)
            | (u32::from(sampler.mag_filter == wgpu::FilterMode::Linear) << 4)
            | (u32::from(sampler.min_filter == wgpu::FilterMode::Linear) << 5)
            | (u32::from(sampler.mipmap_filter == wgpu::MipmapFilterMode::Linear) << 6)
            | (u32::from(image.format.is_srgb()) << 7);
        let header = [words.len() as u32, image.levels[0].width, image.levels[0].height, image.levels.len() as u32, flags];
        words[5*slot..5*slot+5].copy_from_slice(&header);
        for level in &image.levels {
            words.extend(level.data.chunks_exact(4).map(|pixel| u32::from_le_bytes([pixel[0],pixel[1],pixel[2],pixel[3]])));
        }
    }
    Ok(Some(device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
        label: Some("forge3d-optical-material-maps"), contents: bytemuck::cast_slice(&words), usage: wgpu::BufferUsages::STORAGE,
    })))
}
