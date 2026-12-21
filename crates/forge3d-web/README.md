# @forge3d/web

Start with the [Python migration guide](docs/migration.md), [all native example
workflows](docs/examples.md), [feature evidence](docs/features.md) and
[workflow support and tombstones](docs/workflow-support.md). The package includes
an [offline workflow gallery](examples/migration/index.html).

See [offline licenses, PNG arrays and benchmarks](docs/utilities.md) for W21 utilities and [verification](docs/w21-evidence.md).

Browser-delivered Forge3D WebGPU/WASM runtime for JavaScript and TypeScript. The current release surface renders MVP terrain scenes while the tracked target covers the complete Forge3D capability baseline.

```ts
import { Forge3DRuntime } from "@forge3d/web";

const canvas = document.querySelector("canvas") as HTMLCanvasElement;
const runtime = await Forge3DRuntime.create(canvas, {
  width: 640,
  height: 360,
  devicePixelRatio: window.devicePixelRatio,
  clearColor: [0.1, 0.16, 0.24, 1]
});

runtime.setTerrain({
  width: 2,
  height: 2,
  heights: new Float32Array([0, 0.4, 0.2, 0.8])
});
runtime.render();
```

```ts
import { TerrainDataset } from "@forge3d/web";

const dataset = TerrainDataset.fromArray({
  width: 257,
  height: 257,
  heights,              // row-major little-endian f32 elevations in meters
  spacing: [30, 30],    // physical cell size in meters
  nodata: -9999,
  crs: "EPSG:32633",
  colormap: "terrain"
});
const loaded = await TerrainDataset.fromSource({
  width: 257,
  height: 257,
  source: fileOrBlobOrArrayBufferOrUrl
});

dataset.statistics;            // min/max/mean/std/percentiles over valid cells
const slope = dataset.slopeAspect();   // CPU radians
const ao = dataset.heightAo({ enabled: true });
const query = dataset.query(0, 0);     // bilinear world-space sample

runtime.setTerrain({
  ...dataset.toTerrainInput(),
  heightAo: { enabled: true },
  sunVisibility: { enabled: true },
  debugView: "height-ao"
});
const gpuField = await runtime.computeTerrainAnalysis(
  dataset.toTerrainInput(),
  { kind: "height-ao", options: { enabled: true } }
);
const resident = await runtime.readTerrainAnalysis("sun-visibility");
```

CPU/WASM BVH construction, WebGPU LBVH/refit, SDF/CSG scenes and progressive
path tracing are available through `buildBvh`, `SdfSceneBuilder` and `PathTracer`.
The tracer exposes typed AOVs, both queue engines, ReSTIR, guiding, media and
content-keyed caching. See the [tracing guide](docs/tracing.md) and
[verification evidence](docs/w17-evidence.md).

## Install

CRS transforms and the native dataset registry are available through
`CrsTransformer` and `DatasetRegistry`. The package includes pinned PROJ
WASM/database/grid assets, both bundled native datasets, and verified persistent
offline caches. See the [CRS and dataset guide](docs/crs-datasets.md).

```bash
npm install @forge3d/web
```

The package is ESM-only and ships a JavaScript facade, a WebAssembly module, and hand-authored TypeScript declarations. It also ships the self-hosted Basis Universal 2.0.3 transcoder under `assets/basis/` for KTX2 textures. The lock-pinned `ktx-parse@1.1.0` module is vendored under `dist/vendor/`, so the package has no runtime dependencies. `dist/asset-manifest.json` records the SHA-256 of every self-hosted third-party asset.

## Interactive Viewer Status

The emitted facade exports `Forge3DViewer` and implements the shared
FND-01..FND-07 interaction, lifecycle, recovery, resource-budget, and test
foundation. `Forge3DRuntime` remains available for immediate low-level
rendering. Browser-family support is not independently release-ready until the
required branded and physical release matrix passes; shared code completion is
not a platform support claim.

The INF-00 repository trust, fixed inventory, controller, runner-distribution,
and JIT-broker contracts are checked in but remain in explicit provisioning
state. They do not report `LAB_INFRA_READY` until the protected-main canary,
four physical controller keys, runner-absence observation, and clean one-job
JIT canaries pass. See `docs/browser-lab-runbook.md` for the activation and
custody procedure.

## Browser Support

Forge3D Web requires browser WebGPU support through `navigator.gpu`. The
required source-browser configuration targets installed branded Chrome without
unsafe WebGPU or ANGLE-forcing flags. Applications should feature-detect WebGPU
before creating the runtime and present their own fallback UI when it is
unavailable.

The default `npm run test:browser` command and
`npm run test:browser:chromium` both select bundled Playwright Chromium with
explicit preflight flags. They are preflight/`ENGINE_PASS` only and cannot
establish branded Chrome or Edge support. `npm run test:browser:chrome` and
`npm run test:browser:edge` are the unflagged required-mode branded
configurations; they fail when `navigator.gpu` or adapter acquisition is
unavailable. These configurations do not claim that either branded lane has
passed or change the current support tiers.

The configured primary publication rows are Chrome stable on exact Windows
Intel Iris Xe, Apple M2 macOS, Linux Intel Iris Xe GNOME Wayland, and Linux RTX
3070 GNOME Wayland assets, plus Edge stable on the exact Windows Intel Iris Xe
and Apple M2 macOS assets. Every row remains `NOT_PROVEN` until one attested
`RELEASE_MATRIX_READY` set generates the release's `chromium-support.md` with
the actual four-component browser versions, OS builds, displays, and exact
run-attempt links. Edge Linux remains conditional/P2. Intel Mac, AMD/Linux,
unlisted hardware, non-Wayland Linux, derivative Chromium brands, Beta, and
preflight lanes do not establish support or a browser-version floor.

`npm run test:browser:firefox-preflight` selects Playwright's patched Firefox
build with default preferences and no Chromium launch flags. CI requires
WebGPU for that project and runs the complete source-browser suite in headed
mode on a GitHub-hosted Apple-Silicon runner, but records the source benchmark
as a probe. Its separately labelled artifact can establish at most
`ENGINE_PASS`; it is not branded Firefox, physical-browser, or exact
npm-tarball evidence and leaves Firefox at `NOT_PROVEN`.

`npm run test:browser:webkit` selects the bundled Playwright WebKit engine with
no Chromium launch arguments. Hosted CI runs it only as a non-blocking macOS
engine preflight with a structured JSON report. Raw suite success is required
for the `ENGINE_PASS` artifact. When the complete suite runs and every expected
test fails at exactly the missing-`navigator.gpu` capability boundary, the
optional check reports `NOT_PROVEN` and uploads no artifact; incomplete,
malformed, mixed, or unexpected reports fail the optional check. Playwright
WebKit is not shipping Safari. This preflight cannot establish Safari support,
so Safari remains `NOT_PROVEN`.

The protected browser-lab package also carries the SAF-03 stable-Safari
acceptance mechanism. It uses the exact `selenium-webdriver` 4.35.0 client with
Apple's `/usr/bin/safaridriver`, the installed tarball fixture, native pointer,
wheel, keyboard, resize, screenshot, disposal, 30 real visibility cycles, 30
persisted-true BFCache returns, a separate persisted-false reload control, and
the complete frozen FND-07 benchmark. Its closed v1 evidence is validated again
when the lane runs, when a matrix source is created, on the hosted finalizer,
and during evidence merge. Safari Technology Preview uses its separately
inventoried bundle driver and is probe-only; it can warn on product failure but
cleanup uncertainty fails the job. These mechanisms do not claim a physical
pass: Safari stays `NOT_PROVEN` until the protected physical matrix succeeds.

See `docs/support-matrix.md` for browser evidence status, product boundaries, tracked feature gaps, and release-lane requirements.

## MIME, CORS, And Range Requirements

Serve `.wasm` files with `Content-Type: application/wasm`. The package loads `dist/forge3d_web_bg.wasm` next to the generated bridge module, so bundlers and static hosts must preserve that asset URL. `Ktx2Loader` resolves `assets/basis/basis_transcoder.{js,wasm}` relative to `dist/` by default. Preserve those files, or pass `basisJsUrl`/`basisWasmUrl` to point at self-hosted copies. No CDN fallback exists.

`IblCache` stores precomputed IBL maps in CacheStorage, then OPFS. Where neither is available (for example, insecure contexts or strict storage policies), the report records `cacheBackend: "none"` and every load recomputes on the GPU.

URL terrain sources use browser `fetch`. Cross-origin terrain URLs need normal CORS headers. Byte-range terrain reads request `Range` headers when `byteOffset` or `byteLength` is supplied; servers that do not support range responses may return the full object, which the browser adapter validates before upload.

Cache `.wasm` assets with immutable content hashing, or invalidate the wasm asset whenever `dist/forge3d_web_bg.wasm` changes. Avoid long-lived cache headers on unhashed wasm URLs unless the deployment pipeline also performs explicit cache purges.

## Public API

- `Forge3DRuntime.create(canvas, options)`
- `Forge3DRuntime.getCapabilities()`
- `Forge3DViewer.create(canvas, options)`
- viewer orbit, pan, zoom, automatic resize, invalidation rendering, recovery,
  diagnostics, resource budgets, screenshots, and deterministic disposal
- `setTerrain({ width, height, heights, spacing, exaggeration, domain, nodata, crs, colormap, heightAo, sunVisibility, debugView })`
- `setTerrainFromSource({ width, height, source, byteOffset, byteLength, signal, onProgress })`
- `TerrainDataset.fromArray` / `TerrainDataset.fromSource` typed DEM ingestion
  with statistics, normalization, nodata fill, slope/aspect, contours, world
  queries, CPU AO/sun fields, worker-pool decoding, and named colormaps
- `readTerrainHeights()`, `computeTerrainAnalysis(terrain, request)`, and
  `readTerrainAnalysis(kind)` GPU analysis/readback
- `Forge3DScene` lighting, materials, textures, IBL, and shadows (W04):
  `addLight` (directional/point/spot/LTC rect, presets, soft falloff, bounds),
  `setMaterial` with 13 BRDF models and observable `resolveBrdfModel` routes,
  `TextureSet`/`Ktx2Loader`/`generateMeshTangents`/`extractGltfMaterialChannels`,
  `ImageBasedLighting` with GPU precompute and `IblCache`, and
  `ShadowConfig` (six filters) with a separate `CascadedShadowConfig`
- terrain `renderMode: "screen"` reproducing the native `terrain_pbr_pom`
  screen path, matched against a native golden at SSIM >= 0.98
- cameras, controllers, animation, and rigs (W05): perspective and
  orthographic `CameraInput`, the `Camera` class with world/screen
  conversion, native look-at/projection/TRS/DOF helpers, orbit and fly
  controllers with mode switching, key bindings and deterministic input
  replay, `CameraAnimation` keyframes, and clearance-verified
  `TerrainOrbitRig`/`TerrainRailRig`/`TerrainTargetFollowRig` bakes, all
  matched against a native oracle within 1e-5
- readback, AOVs, offline quality, frames, and video (W06): `capture()` and
  the offline session (`beginOfflineAccumulation`, `accumulateBatch`,
  `readAccumulationMetrics`, `resolveOfflineHdr`) return `Frame`, float
  `HdrFrame` and `AovFrame` (albedo, normal, depth, object ID, motion) with
  exact float readback; `renderOffline` ports native jittered accumulation,
  adaptive convergence and the AOV-guided A-trous denoiser on WebGPU; EXR
  `Blob`s via `readExr`/`writeExr`; deterministic PNG frame sequences with
  progress, cancellation and memory/OPFS/download sinks; and WebCodecs
  MP4/WebM export with typed unavailable-codec diagnostics
- terrain PBR/POM materials (W07): `terrain.material` ports the native
  `terrain_pbr_pom` land shading (triplanar material set, POM, height curves,
  clamps, snow/rock/wetness layers with TV4 variation and TV10 subsurface,
  micro-detail, specular-AA tiers, debug views) with deterministic fallback
  diagnostics in `getTerrainMaterialReport()`, matched against native
  `terrain-material-v1` goldens at SSIM >= 0.98
- terrain clipmaps, streaming, COGs, overlays, and virtual textures (W08):
  `terrain.geometry` clipmap rings at a camera-invariant triangle budget,
  `terrain.streaming` height pyramids driven by `TerrainStreamer` over
  `ArrayHeightSource`/`FunctionHeightSource`/`CogHeightSource`,
  `RangeScheduler` byte-range access with OPFS/IndexedDB/CacheStorage
  persistent caches and vendored-geotiff `CogDataset` (worker or main
  thread), composited `terrain.overlays` with CRS placement, and paged
  `material.virtualTexture` albedo with source registration and stats —
  matched against native `clipmap-seam-v1` and `terrain-vt-v1` goldens
- terrain scatter and local probes (W09): `TerrainScatterSource` generators,
  `TerrainScatterBatch` with QEM LOD/HLOD, wind, contact/blend and memory/stats,
  and `TerrainLightingProbes.bake` with native SH L2/reflections, grid blending,
  roughness mips, box projection and debug modes, retained across scene,
  worker, viewer recovery and HDR/AOV capture; see
  [terrain-scatter-probes.md](docs/terrain-scatter-probes.md)
- `setCamera(camera)`
- `resize({ width, height, devicePixelRatio })`
- `render()`
- `screenshot()`
- `dispose()`

See `docs/browser-api.md` for the stable TypeScript contract, lifecycle rules,
and error codes.

### Object pipeline preparation

`runtime.prepareObjectPipelines()` reports the current pipeline key set and a
`ready` promise. Its `generation` counts changes to that key set. Different scenes
can share the same keys, so pair the generation with your own scene identity.

While required object pipelines are pending, `runtime.render()` returns `false`
and the canvas keeps its last frame, which may show an earlier scene. The key
set can change during compilation. After each `false`, call
`runtime.prepareObjectPipelines()` again and await its new `ready` promise.
Repeat until `render()` returns `true`.

```ts
while (!runtime.render()) {
  await runtime.prepareObjectPipelines().ready;
}
```

If a required pipeline fails to compile, `ready` rejects and `render()` throws
a `Forge3DError` with `details.reason === "failed"`. Remove the affected batch
or replace the runtime before retrying.

**Breaking change from the previous release.** On a cold scene, even an
awaited `runtime.readRgba()` or `runtime.capture()` can now reject with
`details.reason === "pending"` while object pipelines compile. If you own
the runtime and keep the scene fixed, wait after applying all setters and
before reading or capturing. Neither operation needs an extra display frame.

```ts
await runtime.prepareObjectPipelines().ready;
const pixels = await runtime.readRgba();
const capture = await runtime.capture();
```

If the scene can change while waiting, check that it is still current.
On `"pending"`, prepare the current keys again and retry only the intended
operation. Propagate compilation failures.

`MapScene.render()` waits for its own object pipelines. You can abort via
`signal`. Compilation errors propagate and a 30-second preparation timeout
rejects with `SHADER_COMPILATION_FAILED` and `details.reason === "timeout"`.
An idle viewer schedules one redraw when its pending pipelines become ready
if the same runtime and scene are still active. A failed job for the current
scene goes to the viewer's error handler.

With picking enabled, save `submittedFrame` after a successful `render()`,
await `preparePickPipelines().ready` and pass the token to `pickPixel()`.
A new render or a change to owners, geometry or projection invalidates the pick.

Check `Forge3DError.details.reason` before retrying preparation or a readback.

- For `"pending"`, await `ready`. For `"capture_in_flight"`, await the active
  capture. In either case, reapply the intended state and revalidate the scene
  and pipeline readiness before retrying.
- For `"offline_accumulation"`, stop until the offline session ends.
- Stop on `"failed"` (including a rejected `ready`) or `"missing_during_encoding"`
  (a required pipeline was absent).

Error codes alone do not distinguish these cases.

## Current Surface And Parity Gaps

The current package includes canvas-backed WebGPU rendering, camera and resize
control, Float32 heightmaps, URL/File/Blob/ArrayBuffer terrain byte sources,
typed lights, BRDF materials, PBR/KTX2 textures, cached IBL, filtered and
cascaded shadows, perspective/orthographic cameras with orbit/fly controls,
camera keyframe animation and terrain camera rigs, screenshots, HDR/AOV/EXR
capture, offline accumulation and denoising, frame sequences, video export,
clipmap terrain geometry, streamed height pyramids, COG range reads with
persistent byte caches, raster overlays, albedo virtual texturing,
terrain scatter/LOD/HLOD/wind and local SH/reflection probes,
and TypeScript declarations. This is the implemented release
surface, not the final parity boundary.

| Capability | Current status | Parity owner |
|---|---|---|
| Worker `OffscreenCanvas` and browser-headless output | Current gap | [R10-R11](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#runtime-gpu-and-platform-foundations), [W02](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#w02--general-scenerender-graph-resources-diagnostics-and-config) |
| COPC/EPT/LAZ point streaming | Implemented; Chromium preflight evidence | [Typed datasets, bounded LOD, GPU points and picking](docs/pointcloud-tiles.md); W00 reference hardware qualification remains pending |
| OGC 3D Tiles | Implemented; Chromium preflight evidence | [Relative loaders, bounds, SSE, PNTS and W15 B3DM](docs/pointcloud-tiles.md) |
| COG, raster streaming/overlays, clipmaps, and virtual texturing | Supported | [T08-T11](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#terrain-and-large-raster-scenes), [W08](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#w08--clipmaps-streaming-cog-raster-overlays-and-virtual-textures), [browser-api.md](docs/browser-api.md#terrain-clipmaps-streaming-cogs-overlays-and-virtual-textures-w08) |
| Terrain scatter, LOD/HLOD, wind and local SH/reflection probes | Implemented and verified | [T13/T15](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#terrain-and-large-raster-scenes), [W09](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#w09--terrain-scatter-lodhlod-wind-and-lighting-probes), [API guide](docs/terrain-scatter-probes.md) |
| Mapbox Style subset | Current gap | [M03](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#product-scene-styling-packaging-cartography-and-utilities), [W19](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#w19--mapbox-style-bundles-variants-and-review-layers) |

Python wheels, PyO3/NumPy bindings, native windows, stdin/TCP control, and CMake
are delivery mechanisms rather than feature gaps. Their observable outcomes map
to browser equivalents in the
[exhaustive parity matrix](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#exhaustive-parity-matrix).
WebGL fallback and Node rendering are explicit entries in the
[tombstone ledger](https://github.com/milos-agathon/forge3d-web/blob/main/docs/superpowers/plans/2026-06-04-forge3d-browser-webgpu-wasm-runtime.md#truthfulness-lifecycle-and-tombstone-ledger),
not silent parity exclusions. Complete functional parity is not claimed while
any active row in the
[composite parity manifest](https://github.com/milos-agathon/forge3d-web/blob/main/docs/parity/forge3d-composite-baseline.json)
remains open.

## Release Verification

See `docs/release-checklist.md` for the full prerelease checklist and
`docs/browser-lab-runbook.md` for physical-laboratory activation. At minimum,
package verification runs:

```bash
npm run verify:parity
npm run typecheck
npm run build
npm run test:api
npm run test:package
npm run test:package-consumer
npm run test:browser:chrome
npm pack --dry-run
```

## License

Apache-2.0 OR MIT.

### W10 environment and water

UTC sun animation, Preetham/Hosek sky, depth-correct fog and bounded volumes, froxel/temporal paths, clouds/shadows and explicit water masks/waves/foam/reflections are implemented through `Forge3DEnvironment`. See the [environment and water guide](docs/environment-water.md) for APIs, limits and verification.

Label layers, HarfBuzz shaping, native diagnostic boundaries and deterministic placement are documented in [the label guide](docs/labels.md).
### W11 HDR and post-FX

An ordered `PostFxChain` provides AO/GI/reflections, bloom, DoF, lens, motion
blur, temporal/accumulation AA, denoise, tonemap and linear LUTs. Runtime,
scene, session, viewer and module workers retain the typed graph. See the
[HDR and post-FX guide](docs/postfx-hdr.md) and
[example source](https://github.com/milos-agathon/forge3d-web/blob/d5cf3b578d7a946e2ca4008c42537380889537b3/crates/forge3d-web/examples/test-w11-postfx.html). Run `npm run test:w11` and
`npm run test:package-consumer:w11` for native image and installed package gates.

Vector layers support point shapes/atlases, AA caps/joins, polygon extrusion, terrain draping, capability-selected transparency, stable IDs, picking and named selections. See [vector layers](docs/vector-layers.md).

See [Geometry, mesh IO and buildings](docs/geometry-mesh-io.md) for W15 typed meshes, transferable processing, browser import/export and building diagnostics.

See [MapScene and structured diagnostics](docs/mapscene-diagnostics.md) for W18 typed recipes, actual multilayer PNG output, resource validation and bundle-ready reports.
See [styles, bundles and review variants](docs/styles-bundles.md) for W19 local Mapbox styles, verified offline `.forge3d` archives, atomic variants and the [browser example](examples/style-bundle.html).

W20 cartography implements M05–M07: map plates, legends, geodetic scale bars, rotated north arrows, insets, standalone SVG and vector PDF Blob exports, plus the linear-sRGB colormap registry and CPT/JSON imports. See [cartography guide](docs/cartography.md) and [example](examples/cartography.html).

Codec integration and AOV-guided GPU denoising: [Codec registry](docs/codecs.md).
