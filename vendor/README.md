# wgpu 29.0.3

Local fork of the published crate pinned in Cargo.lock. Keep both upstream licenses.
The pinned API only exposes synchronous pipeline creation. Browser scene shaders
can block the UI for seconds. The WebGPU backend now shares descriptor conversion
between the original method and an owned future using createRenderPipelineAsync.
The binding catches immediate exceptions as well as promise rejection. The blitter
builder accepts the same compiler so resolving a texture does not bypass the cache.

Local changes only. No upstream submission. Remove this patch once the upstream
API supports equivalent async creation and blitting. The registry .cargo-ok
extraction marker is excluded from version control.
