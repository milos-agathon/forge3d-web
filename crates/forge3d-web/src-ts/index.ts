import { loadWasmBridge, selectedWasmBridge } from './wasm-realm.js';
import { RuntimeOperations } from './runtime-operations.js';
import { Forge3DError } from './runtime-failure.js';
export type { CartographicColor } from './cartography-common.js';
export { Colormap, ColormapRegistry, colormaps, colormapFromStops, hexToRgb, hexToRgba, rgbToNormalized, interpolateHexColors, elevationStopsFromHexColors, OKABE_ITO, CORE_COLORMAP_STOPS } from './colormaps.js';
export type { ColormapStop, ColormapEndcaps, ColormapProvider } from './colormaps.js';
export { parseColormapJson, parseColormapCpt, loadColormap } from './colormap-io.js';
export { BBox, PlateRegion, fitPlateImage, positionPlateElement } from './map-layout.js';
export type { PositionAnchor, MapPlateConfig, PlateLayout } from './map-layout.js';
export { MapPlate } from './map-plate.js';
export type { PlateTitleOptions, PlateInsetOptions } from './map-plate.js';
export type { PlatePixels, PlateImage, CartographicRenderOptions } from './cartography-canvas.js';
export { loadCartographicFonts, CARTOGRAPHIC_FONT_FAMILY } from './cartography-canvas.js';
export { Legend } from './map-legend.js';
export type { LegendConfig } from './map-legend.js';
export { ScaleBar } from './map-scale-bar.js';
export type { ScaleBarConfig, ScaleBarMetrics } from './map-scale-bar.js';
export { NorthArrow } from './map-north-arrow.js';
export type { NorthArrowConfig } from './map-north-arrow.js';
export { Bounds, VectorScene, project2dToScreen, project3dTo2d, vectorSceneFromLayers } from './vector-export-scene.js';
export type { ExportPoint, ExportVectorStyle, ExportLabelStyle, ExportPolygon, ExportPolyline, ExportLabel, ExportScreenLabel } from './vector-export-scene.js';
export { generateSvg, exportSvg, validateSvg } from './vector-export.js';
export type { VectorExportOptions, VectorSvgOptions, VectorExportFont } from './vector-export.js';
export { exportPdf } from './vector-pdf.js';
export type { VectorPdfOptions, VectorPdfFont } from './vector-pdf.js';
export { CodecRegistry } from './codec-registry.js';
export type * from './codec-types.js';
export type { CodecDenoiseTarget, CodecDenoiseOptions, CodecDenoiserSelection } from './codec-denoiser.js';
export {validateStyleSupport} from './diagnostic-style.js';
export type {DiagnosticStyleLayer} from './diagnostic-style.js';
export { MapScene } from './map-scene.js';
export { SceneState } from './scene-review.js';
export type { SceneStateInput, SceneVariant, ReviewLayer, ScenePreset, CameraBookmark } from './scene-review.js';
export { StyleSpec, parseStyle, loadStyle, parseStyleColor, styleLayerVisible, styleToVectorStyle, styleToLabelStyle, styleLabelRecords, compileStyle, styleFeaturesFromGeoJson, loadStyleLayers } from './map-style.js';
export type { StyleSpecInput, StyleLayer } from './map-style.js';
export { evaluateStyleExpression, evaluateStyleFilter } from './style-expressions.js';
export type { StyleEvalContext } from './style-expressions.js';
export { SpriteAtlas, loadSpriteAtlas, decodeGlyphRanges, loadGlyphRange, loadGlyphRanges } from './style-assets.js';
export type { SpriteEntry, StyleAssetOptions, StyleGlyph, GlyphRange } from './style-assets.js';
export { BUNDLE_VERSION, saveBundle, loadBundle, isBundle, LoadedBundle } from './bundle.js';
export type { BundleManifest, BundleOptions, SaveBundleOptions } from './bundle.js';
export type { BundleLimits } from './bundle-archive.js';
export type { MapSceneRenderResult, MapSceneReviewRecord } from './map-scene.js';
export { SceneRecipe, TerrainSource, RasterOverlay, VectorOverlay, MapSceneBuildingLayer, MapSceneLabelLayer, MapScenePointCloudLayer, MapSceneTiles3DLayer, OrbitCamera, LightingPreset, OutputSpec, ReproducibilityProfile, MAP_SCENE_RECIPE_SCHEMA } from './map-recipe.js';
export type * from './map-scene-types.js';
export { Diagnostic, LayerSummary, SupportMatrixEntry, ValidationReport, RenderFailurePolicy, SeverityPolicy, SEVERITIES, SUPPORT_LEVELS, stableDiagnosticJson } from './diagnostics.js';
export type * from './diagnostics.js';
export { REQUIRED_DIAGNOSTIC_CODES, P1_FEATURE_DIAGNOSTIC_CODES, P2_FEATURE_DIAGNOSTIC_CODES, diagnosticFor, crsMismatchDiagnostic, missingGlyphsDiagnostic, unicodeCoverageGapDiagnostic, unsupportedStyleFieldDiagnostic, unsupportedStyleLayerTypeDiagnostic, proGatedPathDiagnostic, placeholderFallbackDiagnostic, experimentalFeatureDiagnostic, vtUnsupportedFamilyDiagnostic, pythonPublic3dtilesIncompleteDiagnostic, estimatedGpuMemoryDiagnostic, labelRejectionSummaryDiagnostic, missingLabelFieldDiagnostic, unsupportedTileFormatDiagnostic, unsupportedTileFeatureDiagnostic, missingExternalAssetDiagnostic, missingTexturePathDiagnostic, missingUvsDiagnostic, unsupportedTextureFormatDiagnostic, unavailableCacheLodStatsDiagnostic, unsupportedInstancingPathDiagnostic, unavailableTerrainSamplerDiagnostic, validateLabelSupport } from './diagnostic-paths.js';
export type { DiagnosticScope } from './diagnostic-paths.js';
export { getMapSceneSupportMatrix, MAP_SCENE_LAYER_KINDS } from './map-support.js';
export { cloneMesh, meshBounds, meshBytes, recomputeMeshNormals, attachMeshTangents, transferMesh, mergeMeshes, MeshLayer, MESH_IDENTITY, MAX_MESH_BYTES } from './mesh.js';
export type { MeshBuffers, MeshInput, MeshBounds } from './mesh.js';
export { generatePrimitive, extrudePolygon, generateRibbon, generateTube, generateThickPolyline } from './geometry.js';
export type { PrimitiveKind, PrimitiveOptions, ExtrudeOptions, RibbonOptions, TubeOptions, JoinStyle } from './geometry.js';
export { validateMesh, weldMesh, transformMesh, centerMesh, scaleMesh, flipMeshAxis, swapMeshAxes, subdivideMesh, subdivideMeshAdaptive, displaceHeightmap, displaceProcedural, simplifyMesh, generateMeshLods, planarMeshUv, sphericalMeshUv } from './mesh-processing.js';
export type { MeshValidationIssue, MeshValidationReport, WeldOptions, SubdivisionOptions, AdaptiveSubdivisionOptions, HeightmapDisplacement } from './mesh-processing.js';
export { parseObj, parseMtl, encodeObj, encodeMtl } from './mesh-obj.js';
export type { ObjImport, ObjMaterial } from './mesh-obj.js';
export { parseStl, encodeStl } from './mesh-stl.js';
export { loadGltf, decodeGltf, encodeGlb } from './mesh-gltf.js';
export type { GltfLoadOptions, GltfAsset, GltfPrimitive } from './mesh-gltf.js';
export { MeshIo, loadObj, loadMesh, exportMesh, exportMeshToSink } from './mesh-io.js';
export type { MeshFormat, MeshLoadOptions, MeshExportOptions, MeshIoOptions } from './mesh-io.js';
export { loadHdr, exportHdr, loadImage, exportImage } from './image-io.js';
export type { RasterImage } from './image-io.js';
export { BuildingLayer, loadBuildings, parseGeoJsonBuildings, parseCityJsonBuildings, meshFromMultiPolygonZ, loadBuildingTilesMetadata } from './buildings.js';
export type { BuildingInput, BuildingRecord, BuildingLayerOptions, BuildingLoadOptions } from './buildings.js';
export { buildingMaterialFromName, buildingMaterialFromTags, roofMaterialFromTags, parseBuildingColor, inferRoofType } from './building-materials.js';
export type { BuildingMaterial, RoofType } from './building-materials.js';
export { diagnoseBuildingTextures } from './building-diagnostics.js';
export type { BuildingTextureRequest, BuildingDiagnostic, BuildingTextureReport } from './building-diagnostics.js';
export { createMeshWorkerHandler } from './mesh-worker.js';
export type { MeshWorkerRequest } from './mesh-worker.js';
import { VectorLayers } from "./vector-layers.js";
import { CrsTransformer } from "./crs.js";
import { reprojectVectorLayer, type CrsLayerTarget } from "./crs-layers.js";
import { compileVectorHighlights, compileVectorPacket, type VectorPacket } from "./vector-geometry.js";
import type { VectorSnapshot, VectorReport, VectorPickMap, VectorPickRegion, VectorProjectionReport } from "./vector-types.js";
export { VectorLayers, VectorLayer } from "./vector-layers.js";
export { VectorPicker, pickVectorTerrain } from "./vector-picking.js";
export type { VectorPickTarget } from "./vector-picking.js";
export type * from "./vector-types.js";
import { Forge3DEnvironment, normalizeEnvironment } from "./environment.js";
import { PostFxChain, normalizePostFx, resolvePostFx } from "./postfx.js";
import type { PostFxInput, PostFxChainInput, PostFxSnapshot, PostFxReport, PostFxFrame } from "./postfx.js";
export { PostFxChain, normalizePostFx, createIdentityColorLut } from "./postfx.js";
export type * from "./postfx.js";
import type { EnvironmentInput, EnvironmentSnapshot, EnvironmentMemoryReport } from "./environment.js";
export { Forge3DEnvironment, sunPosition, environmentMemoryReport } from "./environment.js";
export type * from "./environment.js";
import {
  registerRuntimeInternals,
  registerMapRuntimeFactory,
  getSceneVectorPacket,
  type OfflineWasmExports,
} from "./runtime-internals.js";
import {
  captureOnce,
  captureResultFromNative,
  DenoiseSettings,
  nativeBeginOptions,
  nativeResolveOptions,
  renderOffline as renderOfflineTarget,
} from "./offline.js";
import { HdrFrame, type AovFrame } from "./frames.js";
import {
  normalizeMemoryReport,
  normalizeRenderStats,
} from "./native-reports.js";
import { getTerrainColormap, TerrainDataset } from "./terrain-dataset.js";
import { normalizeTerrainMaterial } from "./terrain-material.js";
import type { TextureSet } from "./textures.js";
import { cloneCameraInput } from "./camera.js";
import type { ScatterBatchSnapshot, ScatterFrameStats, ScatterMemoryReport } from "./scatter-types.js";
import type { TerrainProbeSnapshot } from "./terrain-probes.js";
import { TerrainScatterBatch, normalizeScatterBatches } from "./terrain-scatter.js";
import type { ScatterBatchInput } from "./scatter-types.js";
import { TerrainLightingProbes, validateProbeSnapshot, type TerrainProbeMemoryReport } from "./terrain-probes.js";
import { ownedOverlayData } from "./overlay-ownership.js";
import { applyTerrainOverlayLayerUpdates, cloneTerrainOverlayLayerUpdate } from "./terrain-overlay.js";
export { TerrainScatterBatch, ScatterWindSettings, TerrainScatterSource, makeScatterTransform, seededScatterTransforms, gridScatterTransforms, bilinearScatterSample, simplifyScatterMesh, autoScatterLodLevels, scatterMeshBounds, scatterTransformBounds } from "./terrain-scatter.js";
export type * from "./scatter-types.js";
export { TerrainLightingProbes, getTerrainProbeMaterialDefaults } from "./terrain-probes.js";
export type { TerrainProbeGrid, TerrainProbeBakeOptions, TerrainProbeSnapshot, TerrainProbeMemoryReport, ProbeReflectionMaterial, ProbeReflectionLighting } from "./terrain-probes.js";

export type { Forge3DErrorCode } from './runtime-failure.js';

/** Readiness of the current object pipeline key set. */
export interface ObjectPipelinePreparation {
  /** Counts changes of pipeline key set. Different scenes can share a generation.
   * Pair this value with your own scene identity when awaiting readiness. */
  readonly generation: number;
  readonly pending: number;
  readonly failed?: boolean;
  readonly ready: Promise<void>;
}

export interface Forge3DRuntimeOptions {
  powerPreference?: "none" | "low-power" | "high-performance";
  wasmUrl?: string | URL;
  width?: number;
  height?: number;
  devicePixelRatio?: number;
  clearColor?: [number, number, number, number];
  /** Linear light behind a transparent preview canvas and its display exposure compensation. */
  transmissionPreview?: { backgroundColor: [number, number, number]; exposureScale: number };
  alphaMode?: "opaque" | "premultiplied";
  colorSpace?: "srgb";
  diagnostics?: boolean;
  quality?: RenderQuality;
  memoryBudgetBytes?: number;
  overflowPolicy?: MemoryOverflowPolicy;
  timestampMode?: TimestampMode;
}

type WasmRuntimeOptions = Omit<Forge3DRuntimeOptions, "wasmUrl">;

export interface Forge3DRuntimeCapabilities {
  deviceState: "ready" | "lost" | "disposed";
  maxTextureDimension2D: number;
  maxBufferSize: number;
  surfaceFormat: string;
  adapterInfo?: AdapterInfo;
  isFallbackAdapter?: boolean;
  features?: string[];
  limits?: Record<string, number>;
  surfaceFormats?: string[];
  preferredCanvasFormat?: string;
  timestampQuery?: boolean;
  /** W08 (E0): negotiated per-stage limits the W08 features were checked against. */
  maxSampledTexturesPerShaderStage?: number;
  maxStorageBuffersPerShaderStage?: number;
  /** W08 (E0): clipmap geometry supported at the negotiated limits. */
  terrainClipmap?: boolean;
  /** W08 (E0): streamed heightfield supported at the negotiated limits. */
  terrainStreaming?: boolean;
  /** W08 (E0): overlay stack supported at the negotiated limits. */
  terrainOverlays?: boolean;
  /** W08 (E0): virtual texturing supported at the negotiated limits. */
  terrainVirtualTexture?: boolean;
}

export type ViewerStatus =
  | "initializing"
  | "ready"
  | "recovering"
  | "failed"
  | "disposed";

export type ViewerResourcePreset = "desktop" | "mobile";

export interface OrbitView {
  target: [number, number, number];
  distance: number;
  yawDegrees: number;
  pitchDegrees: number;
  fovYDegrees: number;
  near: number;
  far: number;
}

export interface OrbitControlsOptions {
  enabled?: boolean;
  keyboard?: boolean;
  orbitSpeed?: number;
  panSpeed?: number;
  zoomSpeed?: number;
  minDistance?: number;
  maxDistance?: number;
  minPitchDegrees?: number;
  maxPitchDegrees?: number;
  /** Initial camera mode for viewer controls (default `"orbit"`). */
  mode?: CameraControllerMode;
  /** Fly (FPS) movement and look settings. */
  fly?: FlyControlsOptions;
  /** Keyboard bindings by `KeyboardEvent.code`. */
  bindings?: CameraKeyBindings;
}

export interface ViewerResizeOptions {
  maxDevicePixelRatio?: number;
}

export interface ViewerRecoveryOptions {
  deviceLoss?: "none" | "once";
}

export interface ViewerResourceBudget {
  maxTerrainSamples: number;
  maxSourceBytes: number;
  maxCanvasPixels: number;
  maxScreenshotPixels: number;
}

export interface ViewerResourceOptions {
  preset?: ViewerResourcePreset;
  budget?: Partial<ViewerResourceBudget>;
}

export interface ViewerCapabilities extends Forge3DRuntimeCapabilities {
  secureContext: true;
  webgpuAvailable: true;
}

export interface ViewerDiagnostics {
  generation: number;
  renderRequests: number;
  submittedFrames: number;
  skippedFrames: number;
  activePointers: number;
  ownedListeners: number;
  activeObservers: number;
  activeRuntimes: number;
  pendingAnimationFrame: boolean;
  /** Number of requestAnimationFrame handles currently owned by this viewer. */
  ownedAnimationFrameCount: number;
  recoveryAttempts: number;
  screenshotInFlight: boolean;
  effectiveResourceBudget: ViewerResourceBudget;
  effectiveMaxDevicePixelRatio: number;
}

export interface ViewerStatusChange {
  previous: ViewerStatus;
  current: ViewerStatus;
}

export interface Forge3DViewerOptions {
  runtime?: Forge3DRuntimeOptions;
  initialView?: OrbitView;
  /** Initial fly view; defaults to the eye and direction of `initialView`. */
  initialFlyView?: FlyView;
  controls?: false | OrbitControlsOptions;
  resize?: false | ViewerResizeOptions;
  recovery?: ViewerRecoveryOptions;
  resources?: ViewerResourceOptions;
  onStatusChange?: (change: ViewerStatusChange) => void;
  onError?: (error: Forge3DError) => void;
}

export interface TerrainHeightmapInput {
  width: number;
  height: number;
  heights: Float32Array;
  colorRamp?: TerrainColorRampInput;
  colormap?: TerrainColormapInput;
  spacing?: [number, number];
  exaggeration?: number;
  domain?: [number, number];
  nodata?: number;
  crs?: string;
  /** GDAL pixel-corner affine [x0, dx, rotationX, y0, rotationY, dy]. */
  transform?: [number, number, number, number, number, number];
  heightAo?: HeightAoOptions;
  sunVisibility?: SunVisibilityOptions;
  debugView?: TerrainDebugView;
  renderMode?: TerrainRenderMode;
  /** Terrain PBR/POM material; omitted keeps the unmaterialed terrain. */
  material?: TerrainMaterialInput;
  /** W08: geometry mode — clipmap ring geometry or the default dense grid. */
  geometry?: TerrainGeometryInput;
  /** W08: world XZ bounds override `[minX, minZ, maxX, maxZ]`. */
  bounds?: [number, number, number, number];
  /** W08: streamed heightfield pyramid; implies clipmap geometry. */
  streaming?: TerrainStreamingInput;
  /** W08 (E5): composited overlay layers over the terrain albedo. */
  overlays?: TerrainOverlaysInput;
}

/** W08 clipmap ring options (A1 defaults apply to absent fields). */
export interface TerrainClipmapInput {
  ringCount?: number;
  ringResolution?: number;
  centerResolution?: number;
  skirtDepth?: number;
  morphRange?: number;
  baseCellSize?: [number, number];
}

export type TerrainGeometryMode = "grid" | "clipmap";

/** W08 terrain geometry selection; `streaming` implies `clipmap`. */
export interface TerrainGeometryInput {
  mode?: TerrainGeometryMode;
  clipmap?: TerrainClipmapInput;
}

export type TerrainCoalescePolicy = "prefer-coarse" | "prefer-fine";

/** W08 streamed heightfield options; `heights` then holds the coarsest level. */
export interface TerrainStreamingInput {
  /** Virtual heightfield width in samples. */
  width?: number;
  /** Virtual heightfield height in samples. */
  height?: number;
  tileSize?: number;
  maxResidentBytes?: number;
  lodBias?: number;
  prefetchMarginTiles?: number;
  maxInFlight?: number;
  coalescePolicy?: TerrainCoalescePolicy;
}

/** W08 (E5): `terrain.overlays` — composited image layers over the
 * terrain albedo, applied in linear space before lighting. */
export interface TerrainOverlaysInput {
  enabled?: boolean;
  globalOpacity?: number;
  resolutionScale?: number;
  /** Explicit composite pixels, independent of DEM resolution; device and memory limits still apply. */
  outputSize?: [number, number];
  /** Filter minified imagery per fragment using mipmaps. Defaults to false. Reveal keys use level zero. */
  mipmaps?: boolean;
  layers?: TerrainOverlayLayerInput[];
}

/** Shader-side reveal of an overlay layer. The layer's alpha channel is
 * then a key (alpha byte / 255), not coverage: a texel shows where
 * `key >= threshold` (key 0 never shows). Its age `key - threshold` gives a
 * freshness `exp(-age / fade)`; the color is mixed toward `freshColor` by
 * `freshMix * freshness`, and the alpha is 1, or the freshness when
 * `freshAlpha` is set. The layer's `opacity` is applied in the shader, so
 * `updateTerrainOverlayLayers` can change all of these without re-sending
 * the image. */
export interface TerrainOverlayRevealInput {
  /** Key (0..1) at and above which texels show; default 0. */
  threshold?: number;
  /** Key distance over which freshness falls by 1/e; 0 (default) disables it. */
  fade?: number;
  /** sRGB color (0..1 per channel) fresh texels are mixed toward; default white. */
  freshColor?: [number, number, number];
  /** Mix toward `freshColor` at full freshness, 0..1; default 0. */
  freshMix?: number;
  /** Alpha follows freshness (a glow) instead of being 1; default false. */
  freshAlpha?: boolean;
}

/** One `updateTerrainOverlayLayers` entry: a reveal layer named `name`
 * gets a new live opacity and/or reveal values (omitted fields keep theirs). */
export interface TerrainOverlayLayerUpdate {
  name: string;
  opacity?: number;
  reveal?: TerrainOverlayRevealInput;
}

/** One W08 overlay layer; `extent` (uv) and `crs`/`crsBounds` are mutually
 * exclusive placements. */
export interface TerrainOverlayLayerInput {
  name?: string;
  image: TerrainMaterialImage;
  /** `[u0, v0, u1, v1]` uv extent placement. */
  extent?: [number, number, number, number];
  /** Layer CRS id (e.g. `"EPSG:4326"`); requires `crsBounds`. */
  crs?: string;
  /** `[minx, miny, maxx, maxy]` bounds in `crs` units. */
  crsBounds?: [number, number, number, number];
  opacity?: number;
  blendMode?: "normal" | "multiply" | "overlay";
  visible?: boolean;
  zOrder?: number;
  /** Shader-side reveal; the image's alpha is then a key (see `TerrainOverlayRevealInput`). */
  reveal?: TerrainOverlayRevealInput;
}

/** W08 (E5) `getTerrainOverlayReport` shape — `enabled:false` zeros when
 * the committed terrain has no visible overlay plan. */
export interface TerrainOverlayReport {
  enabled: boolean;
  layerCount: number;
  width: number;
  height: number;
  requestedWidth: number;
  requestedHeight: number;
  downscaled: boolean;
  gpuBytes: number;
  globalOpacity: number;
  layers: { name: string; blendMode: string; zOrder: number }[];
}

export type TerrainVtFamily = "albedo" | "normal" | "mask";

/** One `material.virtualTexture.layers[i]` entry (W08/E6); only `albedo`
 * is paged by the runtime, other families fail commit validation. */
export interface TerrainVtLayerInput {
  family?: TerrainVtFamily;
  virtualSizePx?: [number, number];
  tileSize?: number;
  tileBorder?: number;
  fallback?: [number, number, number, number];
}

/** W08 (E6): `material.virtualTexture` — paged albedo texturing for the
 * terrain material path. */
export interface TerrainVirtualTextureInput {
  enabled?: boolean;
  atlasSize?: number;
  residencyBudgetMb?: number;
  maxMipLevels?: number;
  useFeedback?: boolean;
  layers?: TerrainVtLayerInput[];
}

/** One registered VT source image (W08/E6): full-resolution RGBA8 pixels
 * for one `(materialIndex, family)` virtual texture; the runtime pages
 * from it. */
export interface MaterialVtSourceImage {
  width: number;
  height: number;
  data: Uint8Array;
}

/** W08 (E6) `getMaterialVtStats` shape — camelCase core `VtStats`. */
export interface TerrainMaterialVtStats {
  enabled: boolean;
  residentPages: number;
  totalPages: number;
  cacheBudgetPages: number;
  cacheBudgetMb: number;
  cacheHits: number;
  cacheMisses: number;
  missRate: number;
  tilesStreamed: number;
  evictions: number;
  avgUploadMs: number;
  lastUploadMs: number;
  residentMegabytes: number;
  sourceCount: number;
  feedbackRequests: number;
}

/** W08 (E6) `validateTerrainVtSupport` report. */
export interface TerrainVtSupportReport {
  status: string;
  diagnostics: {
    code: string;
    severity: string;
    message: string;
    remediation: string;
    supportLevel: string;
    layerId: string;
    objectId: string;
    details: Record<string, string>;
  }[];
  layerSummaries: {
    layerId: string;
    layerType: string;
    supportLevel: string;
    diagnosticCodes: string[];
    enabled: boolean;
    families: string[];
    nativeSupportedFamily: string;
  }[];
  supportedFeatures: Record<string, string>;
  unsupportedFeatures: Record<string, string>;
}

/** W08 (E7) `getTerrainGeometryReport` shape; ring fields are clipmap-only. */
export interface TerrainGeometryReport {
  mode: TerrainGeometryMode;
  renderMode: TerrainRenderMode;
  ringCount?: number;
  ringResolution?: number;
  centerResolution?: number;
  skirtDepth?: number;
  morphRange?: number;
  baseCellSize?: [number, number];
  vertexCount: number;
  indexCount: number;
  triangleCount: number;
  triangleBudget: number;
  fullResolutionTriangles: number;
  triangleReductionPercent: number;
  centers?: [number, number][];
  shadowCasterResolution: [number, number];
}

/** One planned height-tile request from `planHeightTiles`. */
export interface HeightTileRequest {
  lod: number;
  x: number;
  y: number;
  priority: number;
  prefetch: boolean;
}

export interface HeightTileId {
  lod: number;
  x: number;
  y: number;
}

/** `planHeightTiles` result — new requests plus cancelled in-flight tiles. */
export interface HeightTilePlan {
  requests: HeightTileRequest[];
  cancelled: HeightTileId[];
}

/** `completeHeightTile` result — `evicted` is the LRU casualty, if any. */
export interface HeightTileCompletion {
  accepted: boolean;
  evicted: HeightTileId | null;
}

/** W08 (E3) `getHeightStreamingStats` shape. */
export interface HeightStreamingStats {
  enabled: boolean;
  center: [number, number];
  lodCount: number;
  tileSize: number;
  residentTiles: number;
  residentFineTiles: number;
  residentHeightBytes: number;
  maxResidentBytes: number;
  coarsePrefilled: boolean;
  tilesRequested: number;
  tilesUploaded: number;
  pending: number;
  cancelled: number;
  droppedByPolicy: number;
  backpressure: number;
  deduplicated: number;
  failed: number;
  evictions: number;
  plannedTiles: number;
  plannedResident: number;
  converged: boolean;
  lodSelection: {
    visibleTiles: number;
    totalTriangles: number;
    frame: number;
  };
}

/** One tile in the latest GPU LOD selection. */
export interface LodSelectionTile {
  tileId: number;
  lod: number;
  x: number;
  y: number;
  distance: number;
  selectedLod: number;
}

/** W08 (E4) `getLodSelection` shape — `null` before the first readback. */
export interface LodSelectionReport {
  frame: number;
  visibleCount: number;
  totalTriangles: number;
  tiles: LodSelectionTile[];
}

/** W08 (A4/E7) `generateClipmapMesh` result — `positions` are xz pairs. */
export interface ClipmapMeshResult {
  positions: Float32Array;
  uvs: Float32Array;
  morphData: Float32Array;
  indices: Uint32Array;
  vertexCount: number;
  indexCount: number;
  triangleCount: number;
  ringsCount: number;
  triangleReductionPercent: number;
}

/** `selectLodTilesReference` input tile; `tileId` or `(lod, x, y)`. */
export interface LodReferenceTile {
  tileId?: number;
  lod?: number;
  x?: number;
  y?: number;
  boundsMin: [number, number];
  boundsMax: [number, number];
  heightMin?: number;
  heightMax?: number;
}

/** `selectLodTilesReference` input — CPU mirror of the GPU LOD pass. */
export interface LodSelectReferenceInput {
  /** Column-major 4x4 view-projection matrix (16 floats). */
  viewProj: number[];
  cameraPos: [number, number, number];
  viewportHeight: number;
  /** Vertical field of view in radians. */
  fovY: number;
  maxLod: number;
  pixelErrorBudget?: number;
  tiles: LodReferenceTile[];
}

/** `selectLodTilesReference` result — every input tile sorted by
 * `(distance, tileId)`. */
export interface LodSelectReferenceResult {
  tiles: (LodSelectionTile & { visible: boolean })[];
  visibleCount: number;
  totalTriangles: number;
}

/** W08 (F5): overlay blend mode values accepted by `blendMode`. */
export type OverlayBlendMode = "normal" | "multiply" | "overlay";

/** W08 (F2): {@link MemoryByteCache} statistics. */
export interface MemoryByteCacheStats {
  hits: number;
  misses: number;
  evictions: number;
  bytes: number;
  budgetBytes: number;
  entries: number;
}

/** W08 (F2): persistent adapter statistics. `entries`/`bytes` count
 * writes performed by this adapter instance. */
export interface PersistentByteCacheStats {
  hits: number;
  misses: number;
  checksumFailures: number;
  entries: number;
  bytes: number;
}

/** W08 (F2): digest-verified persistent byte cache (OPFS / IndexedDB /
 * CacheStorage). Cache keys embed the source validator so stale bytes
 * never hit. */
export interface PersistentByteCache {
  readonly kind: string;
  get(key: string): Promise<Uint8Array | undefined>;
  put(key: string, bytes: Uint8Array): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  stats(): PersistentByteCacheStats;
}

/** Minimal in-memory byte-cache contract accepted by `RangeScheduler`. */
export interface MemoryByteCacheLike {
  get(key: string): Uint8Array | undefined;
  put(key: string, bytes: Uint8Array): void;
  /** Used to drop entries keyed by a validator the server rejected. */
  delete?(key: string): unknown;
  stats?(): MemoryByteCacheStats;
}

/** W08 (F1): `RangeScheduler.stats()` shape. */
export interface RangeSchedulerStats {
  requested: number;
  deduplicated: number;
  coalesced: number;
  httpRequests: number;
  bytesRequested: number;
  bytesTransferred: number;
  memoryHits: number;
  persistentHits: number;
  misses: number;
  cancelled: number;
  failed: number;
  inFlight: number;
  peakInFlight: number;
  queued: number;
  offlineServed: number;
}

/** W08 (F3): `CogDataset.ifdInfo(level)` shape (native `IfdInfo`). */
export interface IfdInfo {
  width: number;
  height: number;
  tileWidth: number;
  tileHeight: number;
  tilesAcross: number;
  tilesDown: number;
  bitsPerSample: number;
  compression: number;
  tileCount: number;
}

/** W08 (F3): `CogDataset.stats()` — decoded-tile cache stats plus the
 * range scheduler and persistent-cache stats. */
export interface CogStats {
  cacheHits: number;
  cacheMisses: number;
  cacheEvictions: number;
  memoryUsedBytes: number;
  memoryBudgetBytes: number;
  hitRatePercent: number;
  range: RangeSchedulerStats;
  persistent: PersistentByteCacheStats | null;
}

/** W08 (F3): `CogDataset.open` options. */
export interface CogDatasetOptions {
  /** Decoded-tile LRU budget in MiB; default 256. */
  cacheSizeMb?: number;
  scheduler?: import("./range-scheduler.js").RangeScheduler;
  persistentCache?: PersistentByteCache;
  workerPool?: import("./browser-resources.js").Forge3DWorkerPool;
  signal?: AbortSignal;
}

/** W08 (F4): a heightfield pyramid tile source for `TerrainStreamer`.
 * `readTile(lod, x, y)` returns the pyramid tile rect clipped at the
 * edge (B2) as `tileHeight * tileWidth` float32 heights. */
export interface HeightTileSource {
  readonly width: number;
  readonly height: number;
  readonly tileSize: number;
  /** Source nodata; `TerrainStreamer` commits it as `terrain.nodata`
   * when `options.terrain.nodata` is unset. */
  readonly nodata?: number | null;
  readTile(
    lod: number,
    x: number,
    y: number,
    options?: { signal?: AbortSignal; priority?: number },
  ): Promise<Float32Array>;
}

/** W08 (F4): `TerrainStreamer.create` options. */
export interface TerrainStreamerOptions {
  /** Partial terrain input merged over the streamer's defaults
   * (spacing, domain, material, overlays, crs, ...). */
  terrain?: Partial<TerrainHeightmapInput>;
  clipmap?: TerrainClipmapInput;
  maxResidentBytes?: number;
  maxInFlight?: number;
  /** Uploads applied per `update()`; default 8. */
  maxUploadsPerFrame?: number;
  coalescePolicy?: TerrainCoalescePolicy;
  prefetchMarginTiles?: number;
  lodBias?: number;
  /** Drive `update()` from the viewer's render loop when the target
   * exposes a frame hook. */
  autoUpdate?: boolean;
  /** Fetch/upload error sink (async work has no thrower). */
  onError?: (error: unknown) => void;
  signal?: AbortSignal;
}

/** W08 (F4): `TerrainStreamer.stats()` = runtime stats + source stats. */
export interface TerrainStreamerStats {
  runtime: HeightStreamingStats;
  uploadedTiles: number;
  pendingFetches: number;
  queuedFetches: number;
  converged: boolean;
}

/** W08 (F5): normalized overlay settings (native `OverlaySettings`
 * resolution). `enabled` defaults true when the block is present. */
export interface NormalizedTerrainOverlays {
  enabled: boolean;
  globalOpacity: number;
  resolutionScale: number;
  outputSize?: [number, number];
  mipmaps?: boolean;
  layers: NormalizedTerrainOverlayLayer[];
}

/** W08 (F5): normalized overlay layer (native `OverlayLayer`
 * resolution). Exactly one placement: `extent` or `crs` + `crsBounds`. */
export interface NormalizedTerrainOverlayLayer {
  name: string;
  image: TerrainMaterialImage;
  extent?: [number, number, number, number];
  crs?: string;
  crsBounds?: [number, number, number, number];
  opacity: number;
  blendMode: OverlayBlendMode;
  visible: boolean;
  zOrder: number;
  reveal?: Required<TerrainOverlayRevealInput>;
}

/** W08 (F5): `TerrainVtLayerInput` under the native naming. */
export type TerrainVtLayerFamilyInput = TerrainVtLayerInput;

/** W08 (F5): normalized VT layer family (native `VTLayerFamily`). */
export interface NormalizedTerrainVtLayerFamily {
  family: "albedo" | "mask" | "normal";
  virtualSizePx: [number, number];
  tileSize: number;
  tileBorder: number;
  fallback: [number, number, number, number];
}

/** W08 (F5): normalized VT settings (native `TerrainVTSettings`). */
export interface NormalizedTerrainVirtualTexture {
  enabled: boolean;
  atlasSize: number;
  residencyBudgetMb: number;
  maxMipLevels: number;
  useFeedback: boolean;
  layers: NormalizedTerrainVtLayerFamily[];
}

export interface TerrainColorRampInput {
  stops: TerrainColorStopInput[];
}

export interface TerrainColorStopInput {
  position: number;
  color: [number, number, number];
}

export type TerrainColormapName =
  | "viridis"
  | "magma"
  | "terrain"
  | "grayscale";

export type TerrainColormapInput = TerrainColormapName | TerrainColorRampInput;

export type TerrainDebugView = "none" | "height-ao" | "sun-visibility";

export type TerrainRenderMode = "perspective" | "screen";

export type TerrainAlbedoMode = "material" | "colormap" | "mix";
export type TerrainPomMode = "occlusion" | "relief" | "parallax";
export type TerrainHeightCurveMode = "linear" | "pow" | "smoothstep" | "lut";
export type TerrainSamplingFilter = "linear" | "nearest";
export type TerrainSamplingAddress = "repeat" | "clamp-to-edge" | "mirror-repeat";
export type TerrainSpecularAaQuality = "off" | "native" | "medium" | "high";
export type TerrainMaterialDebugView =
  | "none"
  | "material-albedo"
  | "triplanar-weights"
  | "triplanar-checker"
  | "pom-offset"
  | "specular-aa-variance"
  | "roughness"
  | "layer-weights"
  | "subsurface";

/** Decoded RGBA8 image (albedo is sRGB-encoded, normal maps are linear). */
export interface TerrainMaterialImage {
  width: number;
  height: number;
  data: Uint8Array;
}

/** Decoded single-channel coverage mask in terrain UV space. */
export interface TerrainMaterialMask {
  width: number;
  height: number;
  data: Uint8Array;
}

export interface TerrainMaterialLayerInput {
  baseColor?: [number, number, number];
  roughness?: number;
  metallic?: number;
  texture?: TerrainMaterialImage | null;
}

export interface TerrainTriplanarInput {
  scale?: number;
  blendSharpness?: number;
  normalStrength?: number;
}

export interface TerrainPomInput {
  enabled?: boolean;
  mode?: TerrainPomMode;
  scale?: number;
  minSteps?: number;
  maxSteps?: number;
  refineSteps?: number;
  shadow?: boolean;
  occlusion?: boolean;
}

export interface TerrainLodInput {
  level?: number;
  bias?: number;
  lod0Bias?: number;
}

export interface TerrainSamplingInput {
  magFilter?: TerrainSamplingFilter;
  minFilter?: TerrainSamplingFilter;
  mipFilter?: TerrainSamplingFilter;
  anisotropy?: number;
  addressU?: TerrainSamplingAddress;
  addressV?: TerrainSamplingAddress;
  addressW?: TerrainSamplingAddress;
}

export interface TerrainClampInput {
  /** Defaults to the terrain height domain. */
  heightRange?: [number, number] | null;
  slopeRange?: [number, number];
  ambientRange?: [number, number];
  shadowRange?: [number, number];
  occlusionRange?: [number, number];
}

export interface TerrainHeightCurveInput {
  mode?: TerrainHeightCurveMode;
  strength?: number;
  power?: number;
  /** 256 values in [0, 1]; required when `mode` is `"lut"`. */
  lut?: Float32Array | number[] | null;
}

export interface TerrainSnowLayerInput {
  enabled?: boolean;
  altitudeMin?: number;
  altitudeBlend?: number;
  slopeMax?: number;
  slopeBlend?: number;
  aspectInfluence?: number;
  color?: [number, number, number];
  roughness?: number;
  subsurfaceStrength?: number;
  subsurfaceTint?: [number, number, number];
  mask?: TerrainMaterialMask | null;
}

export interface TerrainRockLayerInput {
  enabled?: boolean;
  slopeMin?: number;
  slopeBlend?: number;
  color?: [number, number, number];
  roughness?: number;
  subsurfaceStrength?: number;
  subsurfaceTint?: [number, number, number];
  mask?: TerrainMaterialMask | null;
}

export interface TerrainWetnessLayerInput {
  enabled?: boolean;
  strength?: number;
  slopeInfluence?: number;
  subsurfaceStrength?: number;
  subsurfaceTint?: [number, number, number];
  mask?: TerrainMaterialMask | null;
}

export interface TerrainMaterialNoiseInput {
  macroScale?: number;
  detailScale?: number;
  octaves?: number;
  snowMacroAmplitude?: number;
  snowDetailAmplitude?: number;
  rockMacroAmplitude?: number;
  rockDetailAmplitude?: number;
  wetnessMacroAmplitude?: number;
  wetnessDetailAmplitude?: number;
}

export interface TerrainMaterialLayersInput {
  snow?: TerrainSnowLayerInput;
  rock?: TerrainRockLayerInput;
  wetness?: TerrainWetnessLayerInput;
  variation?: TerrainMaterialNoiseInput;
}

export interface TerrainDetailInput {
  enabled?: boolean;
  scale?: number;
  normalStrength?: number;
  albedoNoise?: number;
  fadeStart?: number;
  fadeEnd?: number;
  sigmaPx?: number;
  /** Blend strength of `normalMap` (0 disables it). */
  strength?: number;
  normalMap?: TerrainMaterialImage | null;
}

export interface TerrainSpecularAaInput {
  quality?: TerrainSpecularAaQuality;
  sigmaScale?: number;
}

/**
 * Terrain PBR/POM material (native `TerrainRenderParams` material fields).
 * Every field is optional; omitted fields take the native defaults, and the
 * all-default material reproduces the unmaterialed terrain image.
 */
export interface TerrainMaterialInput {
  /** Use linear directional light color for direct perspective land lighting. Defaults to false. */
  useDirectionalLightColor?: boolean;
  /** Apply DEM sun visibility only to direct perspective land lighting, using the directional light's RGB. Defaults to false. */
  sunVisibilityDirectOnly?: boolean;
  /** Interpolate perspective terrain normals and suppress screen-space edge boosting. Defaults to false. */
  smoothPerspectiveShading?: boolean;
  /** Use Lambertian perspective land lighting and the Three.js sky orientation. Defaults to false. */
  useLambertianLighting?: boolean;
  /** Smooth edges in transparent, tone-mapped perspective terrain previews. Defaults to false. */
  useMultisampleCoverage?: boolean;
  /** Native terrain water coverage/shore-distance mask. */
  waterMask?: TerrainMaterialMask | null;
  albedoMode?: TerrainAlbedoMode;
  colormapStrength?: number;
  gamma?: number;
  colormapSrgb?: boolean;
  outputSrgbEotf?: boolean;
  lambertContrast?: number;
  roughnessMultiplier?: number;
  hueVariation?: number;
  /** 1-4 layers; defaults to the native rock/grass/dirt/snow set. */
  materialSet?: TerrainMaterialLayerInput[];
  triplanar?: TerrainTriplanarInput;
  pom?: TerrainPomInput;
  lod?: TerrainLodInput;
  sampling?: TerrainSamplingInput;
  clamp?: TerrainClampInput;
  heightCurve?: TerrainHeightCurveInput;
  layers?: TerrainMaterialLayersInput;
  detail?: TerrainDetailInput;
  specularAa?: TerrainSpecularAaInput;
  debugView?: TerrainMaterialDebugView;
  /** W08 (E6): paged virtual texturing for the material albedo. */
  virtualTexture?: TerrainVirtualTextureInput | null;
}

export interface TerrainMaterialLayerSnapshot {
  baseColor: [number, number, number];
  roughness: number;
  metallic: number;
  texture: TerrainMaterialImage | null;
}

/** Fully resolved, validated terrain material. */
export interface TerrainMaterialSnapshot {
  useDirectionalLightColor: boolean;
  sunVisibilityDirectOnly: boolean;
  smoothPerspectiveShading: boolean;
  useLambertianLighting: boolean;
  useMultisampleCoverage: boolean;
  waterMask: TerrainMaterialMask | null;
  albedoMode: TerrainAlbedoMode;
  colormapStrength: number;
  gamma: number;
  colormapSrgb: boolean;
  outputSrgbEotf: boolean;
  lambertContrast: number;
  roughnessMultiplier: number;
  hueVariation: number;
  materialSet: TerrainMaterialLayerSnapshot[];
  triplanar: Required<TerrainTriplanarInput>;
  pom: Required<TerrainPomInput>;
  lod: Required<TerrainLodInput>;
  sampling: Required<TerrainSamplingInput>;
  clamp: {
    heightRange: [number, number] | null;
    slopeRange: [number, number];
    ambientRange: [number, number];
    shadowRange: [number, number];
    occlusionRange: [number, number];
  };
  heightCurve: {
    mode: TerrainHeightCurveMode;
    strength: number;
    power: number;
    lut: Float32Array | null;
  };
  layers: {
    snow: Required<Omit<TerrainSnowLayerInput, "mask">> & {
      mask: TerrainMaterialMask | null;
    };
    rock: Required<Omit<TerrainRockLayerInput, "mask">> & {
      mask: TerrainMaterialMask | null;
    };
    wetness: Required<Omit<TerrainWetnessLayerInput, "mask">> & {
      mask: TerrainMaterialMask | null;
    };
    variation: Required<TerrainMaterialNoiseInput>;
  };
  detail: Required<Omit<TerrainDetailInput, "normalMap">> & {
    normalMap: TerrainMaterialImage | null;
  };
  specularAa: Required<TerrainSpecularAaInput>;
  debugView: TerrainMaterialDebugView;
  /** W08 (E6): paged virtual texturing; `null` disables it. */
  virtualTexture: TerrainVirtualTextureInput | null;
}

export type TerrainMaterialDiagnosticCode =
  | "terrain-material-texture-invalid"
  | "terrain-material-texture-resampled"
  | "terrain-material-texture-downscaled"
  | "terrain-material-texture-missing"
  | "terrain-material-detail-normal-invalid"
  | "terrain-material-detail-normal-missing"
  | "terrain-material-mask-invalid"
  | "terrain-material-aux-downscaled"
  | "terrain-material-pom-mode-approximated";

export interface TerrainMaterialDiagnostic {
  code: TerrainMaterialDiagnosticCode;
  message: string;
  layer?: number;
}

/** What the runtime actually bound for the committed terrain material. */
export interface TerrainMaterialReport {
  enabled: boolean;
  layerCount: number;
  texturedLayers: boolean[];
  textureWidth: number;
  textureHeight: number;
  mipLevels: number;
  maskChannels: ("snow" | "rock" | "wetness" | "water")[];
  detailNormalMap: boolean;
  gpuBytes: number;
  diagnostics: TerrainMaterialDiagnostic[];
}

export interface TerrainStatistics {
  min: number;
  max: number;
  mean: number;
  std: number;
  median: number;
  p01: number;
  p99: number;
  count: number;
  nodataCount: number;
}

export interface HeightAoOptions {
  enabled?: boolean;
  resolutionScale?: number;
  directions?: number;
  steps?: number;
  maxDistance?: number;
  strength?: number;
}

export interface SunVisibilityOptions {
  enabled?: boolean;
  mode?: "hard" | "soft";
  resolutionScale?: number;
  samples?: number;
  steps?: number;
  maxDistance?: number;
  softness?: number;
  bias?: number;
  direction?: [number, number, number];
}

export interface TerrainDatasetInput {
  width: number;
  height: number;
  heights: Float32Array;
  spacing?: [number, number];
  exaggeration?: number;
  domain?: [number, number];
  nodata?: number;
  crs?: string;
  transform?: [number, number, number, number, number, number];
  bounds?: [number, number, number, number];
  colormap?: TerrainColormapInput;
  renderMode?: TerrainRenderMode;
}

export interface TerrainDatasetSourceInput
  extends Omit<TerrainDatasetInput, "heights"> {
  source: TerrainByteSource;
  signal?: AbortSignal;
  onProgress?: (progress: TerrainSourceProgress) => void;
  maxBytes?: number;
}

export interface TerrainDatasetLoadOptions {
  workerPool?: import("./browser-resources.js").Forge3DWorkerPool;
}

export interface TerrainNormalizationOptions {
  domain?: [number, number];
  targetDomain?: [number, number];
  clip?: boolean;
}

export interface TerrainSlopeAspectResult {
  width: number;
  height: number;
  slopeRadians: Float32Array;
  aspectRadians: Float32Array;
}

export interface TerrainContourPolyline {
  level: number;
  points: Float32Array;
}

export interface TerrainContourResult {
  polylines: TerrainContourPolyline[];
  polylineCount: number;
  totalPoints: number;
}

export interface TerrainQueryResult {
  elevation: number;
  slopeRadians: number;
  aspectRadians: number;
  worldPosition: [number, number, number];
  normal: [number, number, number];
  gridPosition: [number, number];
}

export interface TerrainScalarField {
  kind: "height-ao" | "sun-visibility";
  width: number;
  height: number;
  values: Float32Array;
}

export type TerrainComputeRequest =
  | { kind: "slope-aspect" }
  | { kind: "height-ao"; options?: HeightAoOptions }
  | { kind: "sun-visibility"; options?: SunVisibilityOptions };

export type TerrainComputeResult =
  | TerrainSlopeAspectResult
  | TerrainScalarField;

export interface TerrainSourceProgress {
  loaded: number;
  total?: number;
  done: boolean;
}

export type TerrainByteSource = string | URL | File | Blob | ArrayBuffer;

export interface TerrainHeightmapSourceInput {
  width: number;
  height: number;
  source: TerrainByteSource;
  byteOffset?: number;
  byteLength?: number;
  signal?: AbortSignal;
  onProgress?: (progress: TerrainSourceProgress) => void;
  colorRamp?: TerrainColorRampInput;
  colormap?: TerrainColormapInput;
  spacing?: [number, number];
  exaggeration?: number;
  domain?: [number, number];
  nodata?: number;
  crs?: string;
  transform?: [number, number, number, number, number, number];
  heightAo?: HeightAoOptions;
  sunVisibility?: SunVisibilityOptions;
  debugView?: TerrainDebugView;
  renderMode?: TerrainRenderMode;
  /** Terrain PBR/POM material; omitted keeps the unmaterialed terrain. */
  material?: TerrainMaterialInput;
  /** W08: geometry mode — clipmap ring geometry or the default dense grid. */
  geometry?: TerrainGeometryInput;
  /** W08: world XZ bounds override `[minX, minZ, maxX, maxZ]`. */
  bounds?: [number, number, number, number];
  /** W08: streamed heightfield pyramid; implies clipmap geometry. */
  streaming?: TerrainStreamingInput;
  /** W08 (E5): composited overlay layers over the terrain albedo. */
  overlays?: TerrainOverlaysInput;
}

export interface CameraInput {
  position: [number, number, number];
  target: [number, number, number];
  up: [number, number, number];
  fovYDegrees: number;
  near: number;
  far: number;
  /** Projection model; defaults to `"perspective"`. */
  projection?: CameraProjectionKind;
  /** Vertical world extent of an orthographic camera (required for it). */
  orthographicHeight?: number;
}

export type Vec3 = [number, number, number];
export type CameraProjectionKind = "perspective" | "orthographic";
export type ClipSpace = "wgpu" | "gl";

export interface CameraOptions {
  position: Vec3;
  target: Vec3;
  up?: Vec3;
  fovYDegrees?: number;
  near?: number;
  far?: number;
  projection?: CameraProjectionKind;
  orthographicHeight?: number;
}

export interface CameraJSON extends CameraOptions {
  kind: "forge3d.camera";
  version: 1;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface ScreenPoint {
  /** Pixels from the left edge. */
  x: number;
  /** Pixels from the top edge. */
  y: number;
  /** WebGPU NDC depth: 0 at the near plane, 1 at the far plane. */
  depth: number;
}

export interface ScreenRay {
  origin: Vec3;
  direction: Vec3;
}

export interface CameraDofParamsInput {
  aperture: number;
  focusDistance: number;
  focalLength: number;
  autoFocus?: boolean;
  autoFocusSpeed?: number;
}

export interface CameraDofParams {
  aperture: number;
  focusDistance: number;
  focalLength: number;
  autoFocus: boolean;
  autoFocusSpeed: number;
}

export interface DepthOfFieldRange {
  near: number;
  far: number;
}

export interface PathTracingCameraInput {
  origin: Vec3;
  lookAt: Vec3;
  up: Vec3;
  fovY: number;
  aspect: number;
  exposure: number;
}

export type PathTracingCamera = PathTracingCameraInput;

export interface CameraKeyframeInput {
  time: number;
  phiDeg: number;
  thetaDeg: number;
  radius: number;
  fovDeg: number;
  target?: Vec3 | null;
}

export interface CameraKeyframeJSON {
  time: number;
  phiDeg: number;
  thetaDeg: number;
  radius: number;
  fovDeg: number;
  target: Vec3 | null;
}

export interface CameraState {
  phiDeg: number;
  thetaDeg: number;
  radius: number;
  fovDeg: number;
  target: Vec3 | null;
}

export interface CameraAnimationSample {
  frame: number;
  time: number;
  state: CameraState;
}

export interface CameraAnimationJSON {
  kind: "forge3d.camera-animation";
  version: 1;
  keyframes: CameraKeyframeJSON[];
}

export interface CameraStateCameraOptions {
  fallbackTarget?: Vec3;
  up?: Vec3;
  near?: number;
  far?: number;
  projection?: CameraProjectionKind;
  orthographicHeight?: number;
}

export interface RenderConfigOptions {
  outputDir?: string;
  fps?: number;
  width?: number;
  height?: number;
  filenamePrefix?: string;
  frameDigits?: number;
}

/** W06 capture AOVs (native `AovSettings` plus ID and motion). */
export type AovName = "albedo" | "normal" | "depth" | "id" | "motion";

/** Native offline tonemap operators plus the realtime `display` encode. */
export type TonemapOperatorName =
  | "display"
  | "reinhard"
  | "reinhard-extended"
  | "aces"
  | "uncharted2"
  | "exposure"
  | "filmic-terrain";

export interface TonemapOptions {
  operator?: TonemapOperatorName;
  whitePoint?: number;
}

export interface HdrTonemapOptions extends TonemapOptions {
  /** Per-pixel display encode for `display`: 0 linear, 1 sRGB, 2 screen filmic. */
  displayEncode?: Uint8Array;
}

export type DenoiseMethod = "atrous" | "oidn" | "none";

export interface DenoiseGuides {
  albedo?: boolean;
  normal?: boolean;
  depth?: boolean;
}

export interface DenoiseSettingsInput {
  enabled?: boolean;
  method?: DenoiseMethod;
  iterations?: number;
  sigmaColor?: number;
  sigmaAlbedo?: number;
  sigmaNormal?: number;
  sigmaDepth?: number;
  edgeStopping?: number;
  guides?: DenoiseGuides;
}

export interface OfflineQualitySettingsInput {
  enabled?: boolean;
  adaptive?: boolean;
  targetVariance?: number;
  maxSamples?: number;
  minSamples?: number;
  batchSize?: number;
  tileSize?: number;
  convergenceRatio?: number;
}

export interface OfflineAccumulationOptions {
  /** Jitter sequence length (native `jitter_sequence_samples`). */
  samples?: number;
  seed?: number | null;
  aovs?: readonly AovName[] | "all";
  /** Camera of the previous frame for motion vectors (default: current). */
  previousCamera?: CameraInput;
}

export interface OfflineBatchResult {
  totalSamples: number;
  batchTimeMs: number;
}

export interface OfflineMetrics {
  totalSamples: number;
  meanDelta: number;
  p95Delta: number;
  maxTileDelta: number;
  convergedTileRatio: number;
}

export interface OfflineResolveOptions {
  tonemap?: TonemapOptions;
  denoise?: DenoiseSettingsInput | import("./offline.js").DenoiseSettings | null;
}

export interface CaptureOptions extends OfflineAccumulationOptions, OfflineResolveOptions {
  signal?: AbortSignal;
}

export interface CaptureResult {
  frame: import("./frames.js").Frame;
  hdrFrame: import("./frames.js").HdrFrame;
  aovFrame: import("./frames.js").AovFrame;
}

export interface OfflineRenderOptions {
  settings?: import("./offline.js").OfflineQualitySettings | OfflineQualitySettingsInput;
  /** Target samples when not adaptive (native `aa_samples`). */
  samples?: number;
  seed?: number | null;
  aovs?: readonly AovName[] | "all";
  denoise?: import("./offline.js").DenoiseSettings | DenoiseSettingsInput | null;
  tonemap?: TonemapOptions;
  previousCamera?: CameraInput;
  onProgress?: (progress: import("./offline.js").OfflineProgress) => void;
  signal?: AbortSignal;
}

export interface OfflineRenderMetadata {
  samplesUsed: number;
  denoiserUsed: "none" | "atrous";
  denoiserRequested: DenoiseMethod;
  denoiseGuides: string[];
  finalP95Delta: number | null;
  convergedRatio: number | null;
  targetSamples: number;
  adaptive: boolean;
  tonemapOperator: TonemapOperatorName;
  elapsedMs: number;
  warnings: string[];
}

export interface OfflineResult extends CaptureResult {
  metadata: OfflineRenderMetadata;
}

export type ExrCompression = "none" | "rle" | "zip" | "zips" | "piz";

export interface ExrChannelInput {
  name: string;
  data: Float32Array | Uint32Array;
  quantizeLinearly?: boolean;
}

export interface ExrChannel {
  name: string;
  type: "f32" | "u32" | "f16";
  data: Float32Array | Uint32Array;
}

export interface ExrImage {
  width: number;
  height: number;
  channels: ExrChannel[];
  metadata: Record<string, string>;
  software: string | null;
  compression: string;
}

export interface ExrWriteOptions {
  prefix?: string;
  compression?: ExrCompression;
  metadata?: Readonly<Record<string, string>>;
}

export interface ExrReadOptions {
  maxDimension?: number;
  maxPixels?: number;
}

export interface PngEncodeOptions {
  compression?: "deflate" | "none";
}

export interface HdrDenoiseInput extends DenoiseSettingsInput {
  width: number;
  height: number;
  color: Float32Array;
  albedo?: Float32Array;
  normal?: Float32Array;
  depth?: Float32Array;
}

export interface ImageCompareOptions {
  width: number;
  height: number;
  /** Interleaved lanes per pixel in both images. */
  channels: number;
  /** Leading lanes that enter the metrics (default: all). */
  compareChannels?: number;
  /** SSIM dynamic range (default 1). */
  dataRange?: number;
}

export interface ImageComparison {
  mse: number;
  psnr: number;
  ssim: number;
  maxAbs: number;
}

export interface RenderedFrame {
  index: number;
  time: number;
  timestampUs: number;
  durationUs: number;
  camera?: CameraInput;
  frame: import("./frames.js").Frame;
  hdrFrame?: import("./frames.js").HdrFrame;
  aovFrame?: import("./frames.js").AovFrame;
}

export type FrameSequenceMode = "capture" | "display" | "offline";

export interface FrameSequenceOptions {
  animation?: import("./camera-animation.js").CameraAnimation;
  cameraAt?: (time: number, index: number) => CameraInput;
  cameraOptions?: CameraStateCameraOptions;
  frameCount?: number;
  fps?: number;
  config?: import("./camera-animation.js").RenderConfig;
  startFrame?: number;
  endFrame?: number;
  mode?: FrameSequenceMode;
  capture?: CaptureOptions;
  offline?: Omit<OfflineRenderOptions, "onProgress" | "previousCamera" | "signal">;
  onProgress?: (progress: import("./camera-animation.js").RenderProgress) => void;
  signal?: AbortSignal;
}

export type FrameSinkFormat = "png" | "exr";

export interface FrameSink {
  write(frame: RenderedFrame, name?: string): Promise<string>;
  close?(): void | Promise<void>;
  abort?(reason: unknown): void | Promise<void>;
}

export interface FrameWriteSummary {
  frames: number;
  names: string[];
  timestampsUs: number[];
}

export type VideoCodecName = "avc" | "hevc" | "vp9" | "av1" | "vp8";
export type VideoContainer = "mp4" | "webm";

export interface VideoCodecProbeOptions {
  width: number;
  height: number;
  fps: number;
  container?: VideoContainer;
  codec?: VideoCodecName | readonly VideoCodecName[];
  bitrate?: number;
}

export interface VideoCodecSupport {
  codec: VideoCodecName;
  codecString: string;
  container: VideoContainer;
  supported: boolean;
  reason?: "webcodecs-unavailable" | "unsupported-config";
}

export interface VideoCodecUnavailableDetails {
  kind: "video-codec-unavailable";
  container: VideoContainer;
  requested: VideoCodecName[];
  probes: VideoCodecSupport[];
  webCodecs: boolean;
}

export interface VideoEncodeOptions {
  fps: number;
  container?: VideoContainer;
  codec?: VideoCodecName | readonly VideoCodecName[];
  bitrate?: number;
  keyFrameInterval?: number;
  creationTime?: Date | number;
  signal?: AbortSignal;
  onProgress?: (framesEncoded: number) => void;
  /** Maximum retained encoded packets; defaults to 8 MiB. */
  maxPacketBytes?: number;
  /** Maximum contiguous muxed output; defaults to 256 MiB. */
  maxOutputBytes?: number;
}

export interface EncodedVideoChunkInput {
  data: Uint8Array;
  type: "key" | "delta";
  timestampUs: number;
  durationUs: number;
}

export interface MuxVideoOptions {
  codec: VideoCodecName;
  codecString?: string;
  container?: VideoContainer;
  width: number;
  height: number;
  fps: number;
  decoderConfig?: VideoDecoderConfig;
  creationTime?: Date | number;
  maxOutputBytes?: number;
}

export interface EncodedVideoResult {
  blob: Blob;
  mimeType: string;
  container: VideoContainer;
  codec: VideoCodecName;
  codecString: string;
  width: number;
  height: number;
  fps: number;
  frameCount: number;
  timestampsUs: number[];
  durationUs: number;
  keyFrames: number;
  /** Observed peak bytes awaiting the muxer. */
  peakPacketBytes?: number;
}

export interface FlyView {
  position: Vec3;
  yawDegrees: number;
  pitchDegrees: number;
  fovYDegrees: number;
  near: number;
  far: number;
}

export interface FlyControlsOptions {
  /** World units per second at unit input (native default 5). */
  moveSpeed?: number;
  /** Movement multiplier while a boost key is held (native default 2). */
  boostMultiplier?: number;
  /** Look sensitivity in degrees per CSS pixel. */
  lookSpeed?: number;
  minPitchDegrees?: number;
  maxPitchDegrees?: number;
}

export interface FlyInputState {
  forward?: boolean;
  backward?: boolean;
  left?: boolean;
  right?: boolean;
  up?: boolean;
  down?: boolean;
  boost?: boolean;
}

export type CameraControllerMode = "orbit" | "fly";

export type CameraKeyAction =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "up"
  | "down"
  | "boost"
  | "toggleMode"
  | "reset";

/** `KeyboardEvent.code` values per action. */
export type CameraKeyBindings = Partial<Record<CameraKeyAction, readonly string[]>>;

export interface CameraControllerOptions {
  mode?: CameraControllerMode;
  orbit?: OrbitView;
  orbitOptions?: OrbitControlsOptions;
  fly?: FlyView;
  flyOptions?: FlyControlsOptions;
  bindings?: CameraKeyBindings;
}

export interface CameraControllerState {
  mode: CameraControllerMode;
  orbit: OrbitView;
  fly: FlyView;
}

export type CameraInputEvent =
  | { type: "orbit"; deltaYawDegrees: number; deltaPitchDegrees: number }
  | { type: "pan"; deltaX: number; deltaY: number; viewportHeight: number }
  | { type: "zoom"; delta: number }
  | { type: "look"; deltaYawDegrees: number; deltaPitchDegrees: number }
  | { type: "move"; forward: number; right: number; up: number }
  | { type: "key"; code: string; pressed: boolean }
  | { type: "tick"; deltaSeconds: number }
  | { type: "mode"; mode: CameraControllerMode }
  | { type: "reset" }
  | { type: "releaseKeys" };

export interface TerrainRigSourceInput {
  heights: Float32Array | readonly number[];
  width: number;
  height: number;
  zScale?: number;
  terrainWidth?: number;
}

export interface TerrainClearanceOptions {
  minimumHeight?: number;
  maxRefinePasses?: number;
}

export interface TerrainRigBakeOptions {
  samplesPerSecond?: number;
}

export interface TerrainOrbitRigOptions {
  targetXZ: [number, number];
  duration: number;
  radius: number;
  phiStartDeg: number;
  phiEndDeg: number;
  thetaStartDeg?: number;
  thetaEndDeg?: number;
  radiusEnd?: number;
  fovStartDeg?: number;
  fovEndDeg?: number;
  targetHeightOffset?: number;
  clearance?: TerrainClearanceOptions;
}

export interface TerrainRailRigOptions {
  pathXZ: [number, number][];
  duration: number;
  cameraHeightOffset: number;
  lookAheadDistance: number;
  lateralOffset?: number;
  targetHeightOffset?: number;
  fovDeg?: number;
  clearance?: TerrainClearanceOptions;
}

export interface TerrainTargetFollowRigOptions {
  targetPathXZ: [number, number][];
  duration: number;
  radius: number;
  thetaDeg?: number;
  headingOffsetDeg?: number;
  targetHeightOffset?: number;
  fovDeg?: number;
  clearance?: TerrainClearanceOptions;
}

export type TerrainRigJSON =
  | { kind: "orbit"; version: 1; options: TerrainOrbitRigOptions }
  | { kind: "rail"; version: 1; options: TerrainRailRigOptions }
  | { kind: "follow"; version: 1; options: TerrainTargetFollowRigOptions };

export interface ResizeInput {
  width: number;
  height: number;
  devicePixelRatio: number;
}

export type RenderQuality = "ultra" | "high" | "medium" | "low";

export type MemoryOverflowPolicy = "reject" | "downscale";

export type TimestampMode = "auto" | "disabled";

export type RendererPresetName =
  | "studio-pbr"
  | "outdoor-sun"
  | "toon-viz"
  | "rainier-showcase"
  | "rainier-relief";

export type LightId = number;
export type LightType = "directional" | "point" | "spot" | "rect";
export type SoftLightFalloff =
  | "inverse-square"
  | "linear"
  | "quadratic"
  | "cubic"
  | "exponential";
export type AreaLightApproximation = "ltc" | "sampled";
export type AreaLightSampleCount = 1 | 4 | 8 | 16;

export interface LightBaseInput {
  color: [number, number, number];
  intensity: number;
  enabled?: boolean;
  castsShadow?: boolean;
}
export interface DirectionalLightInput extends LightBaseInput {
  type: "directional";
  direction: [number, number, number];
}
export interface PointLightInput extends LightBaseInput {
  type: "point";
  position: [number, number, number];
  range: number;
  innerRadius?: number;
  edgeSoftness?: number;
  falloff?: SoftLightFalloff;
  falloffExponent?: number;
}
export interface SpotLightInput extends LightBaseInput {
  type: "spot";
  position: [number, number, number];
  direction: [number, number, number];
  range: number;
  innerConeDegrees: number;
  outerConeDegrees: number;
  innerRadius?: number;
  edgeSoftness?: number;
  falloff?: SoftLightFalloff;
  falloffExponent?: number;
}
export interface RectAreaLightInput extends LightBaseInput {
  type: "rect";
  position: [number, number, number];
  right: [number, number, number];
  up: [number, number, number];
  width: number;
  height: number;
  range: number;
  edgeSoftness?: number;
  twoSided?: boolean;
}
export type LightInput =
  | DirectionalLightInput
  | PointLightInput
  | SpotLightInput
  | RectAreaLightInput;
export type LightSnapshot = LightInput & {
  id: LightId;
  enabled: boolean;
  castsShadow: boolean;
};
export type LightBounds =
  | { kind: "unbounded" }
  | { kind: "sphere"; center: [number, number, number]; radius: number };
export interface AreaLightApproximationConfig {
  mode: AreaLightApproximation;
  sampleCount: AreaLightSampleCount;
  lutSize: 64;
}
export interface LightingSnapshot {
  revision: number;
  maxLights: number;
  exposure: number;
  debugBounds: boolean;
  areaLights: AreaLightApproximationConfig;
  lights: LightSnapshot[];
}
export type LightPresetName =
  | "spotlight"
  | "area-light"
  | "ambient-light"
  | "candle"
  | "street-lamp";

export type LightSlotConfig = LightInput;

export type MaterialParameterValue =
  | number
  | boolean
  | string
  | [number, number, number, number];

export interface MaterialSlotConfig {
  id: string;
  model: string;
  parameters: Record<string, MaterialParameterValue>;
}

export type BrdfModel =
  | "lambert"
  | "phong"
  | "blinn-phong"
  | "oren-nayar"
  | "cooktorrance-ggx"
  | "cooktorrance-beckmann"
  | "disney-principled"
  | "ashikhmin-shirley"
  | "ward"
  | "toon"
  | "minnaert"
  | "subsurface"
  | "hair";
export type BrdfImplementation = "exact" | "alias" | "approximation";
export interface BrdfRoute {
  requested: string;
  model: BrdfModel;
  effectiveModel: BrdfModel;
  implementation: BrdfImplementation;
  diagnostic?: string;
}
export type TextureSemantic =
  | "base-color"
  | "normal"
  | "metallic-roughness"
  | "occlusion"
  | "emissive"
  | "clearcoat"
  | "clearcoat-roughness"
  | "clearcoat-normal"
  | "specular"
  | "specular-color"
  | "transmission" | "sheen-color" | "sheen-roughness" | "iridescence" | "iridescence-thickness" | "anisotropy" | "thickness" | "diffuse-roughness" | "bump";
export type TextureColorSpace = "srgb" | "linear";
export type TextureFormat =
  | "rgba8unorm"
  | "rgba8unorm-srgb"
  | "bc1-rgba-unorm"
  | "bc1-rgba-unorm-srgb"
  | "bc3-rgba-unorm"
  | "bc3-rgba-unorm-srgb"
  | "bc7-rgba-unorm"
  | "bc7-rgba-unorm-srgb"
  | "etc2-rgba8unorm"
  | "etc2-rgba8unorm-srgb"
  | "astc-4x4-unorm"
  | "astc-4x4-unorm-srgb";
export type TextureWrapMode = "repeat" | "clamp-to-edge" | "mirror-repeat";
export type TextureFilter = "nearest" | "linear";
export type TextureEffectiveQuality =
  | "native"
  | "transcoded"
  | "rgba8-fallback";
export interface TextureSamplerConfig {
  wrapU?: TextureWrapMode;
  wrapV?: TextureWrapMode;
  magFilter?: TextureFilter;
  minFilter?: TextureFilter;
  mipmapFilter?: TextureFilter;
  maxAnisotropy?: 1 | 2 | 4 | 8 | 16;
}
export interface TextureLevelInput {
  width: number;
  height: number;
  data: Uint8Array;
}
export interface TextureImageInput {
  width: number;
  height: number;
  format: TextureFormat;
  colorSpace: TextureColorSpace;
  data: Uint8Array;
  mipmaps?: TextureLevelInput[];
  generateMipmaps?: boolean;
  sourceFormat?: "raw" | "ktx2" | "basis";
  effectiveQuality?: TextureEffectiveQuality;
}
export interface TextureLevelSnapshot {
  width: number;
  height: number;
  data: Uint8Array;
}
export interface TextureImageSnapshot {
  width: number;
  height: number;
  format: TextureFormat;
  colorSpace: TextureColorSpace;
  levels: TextureLevelSnapshot[];
  compressed: boolean;
  sourceFormat: "raw" | "ktx2" | "basis";
  effectiveQuality: TextureEffectiveQuality;
}
export type TextureMaterialSlot = "baseColor" | "normal" | "metallicRoughness" | "occlusion" | "emissive"
  | "clearcoat" | "clearcoatRoughness" | "clearcoatNormal" | "specular" | "specularColor" | "transmission"
  | "sheenColor" | "sheenRoughness" | "iridescence" | "iridescenceThickness" | "anisotropy" | "thickness" | "diffuseRoughness" | "bump";
export interface TextureSetInput {
  baseColor?: TextureImageInput | TextureImageSnapshot;
  normal?: TextureImageInput | TextureImageSnapshot;
  metallicRoughness?: TextureImageInput | TextureImageSnapshot;
  occlusion?: TextureImageInput | TextureImageSnapshot;
  emissive?: TextureImageInput | TextureImageSnapshot;
  clearcoat?: TextureImageInput | TextureImageSnapshot;
  clearcoatRoughness?: TextureImageInput | TextureImageSnapshot;
  clearcoatNormal?: TextureImageInput | TextureImageSnapshot;
  specular?: TextureImageInput | TextureImageSnapshot;
  specularColor?: TextureImageInput | TextureImageSnapshot;
  transmission?: TextureImageInput | TextureImageSnapshot;
  sheenColor?: TextureImageInput | TextureImageSnapshot;
  sheenRoughness?: TextureImageInput | TextureImageSnapshot;
  iridescence?: TextureImageInput | TextureImageSnapshot;
  iridescenceThickness?: TextureImageInput | TextureImageSnapshot;
  anisotropy?: TextureImageInput | TextureImageSnapshot;
  thickness?: TextureImageInput | TextureImageSnapshot;
  diffuseRoughness?: TextureImageInput | TextureImageSnapshot;
  bump?: TextureImageInput | TextureImageSnapshot;
  sampler?: TextureSamplerConfig;
  samplers?: Partial<Record<TextureMaterialSlot, TextureSamplerConfig>>;
}
export interface TextureSetSnapshot {
  baseColor?: TextureImageSnapshot;
  normal?: TextureImageSnapshot;
  metallicRoughness?: TextureImageSnapshot;
  occlusion?: TextureImageSnapshot;
  emissive?: TextureImageSnapshot;
  clearcoat?: TextureImageSnapshot;
  clearcoatRoughness?: TextureImageSnapshot;
  clearcoatNormal?: TextureImageSnapshot;
  specular?: TextureImageSnapshot;
  specularColor?: TextureImageSnapshot;
  transmission?: TextureImageSnapshot;
  sheenColor?: TextureImageSnapshot;
  sheenRoughness?: TextureImageSnapshot;
  iridescence?: TextureImageSnapshot;
  iridescenceThickness?: TextureImageSnapshot;
  anisotropy?: TextureImageSnapshot;
  thickness?: TextureImageSnapshot;
  diffuseRoughness?: TextureImageSnapshot;
  bump?: TextureImageSnapshot;
  sampler: Required<TextureSamplerConfig>;
  samplers?: Partial<Record<TextureMaterialSlot, Required<TextureSamplerConfig>>>;
}
export interface TextureFormatCapabilities {
  bc: boolean;
  etc2: boolean;
  astc: boolean;
}
export interface Ktx2LoadOptions {
  semantic: TextureSemantic;
  capabilities: TextureFormatCapabilities;
  signal?: AbortSignal;
  maxBytes?: number;
}
export interface Ktx2TranscodeReport {
  sourceFormat: string;
  requestedFormat: string;
  effectiveFormat: TextureFormat | "unsupported";
  effectiveQuality: TextureEffectiveQuality | "unsupported";
  reason: string;
}
export interface BasisTranscoderAdapter {
  transcode(
    data: Uint8Array,
    target: TextureFormat,
    colorSpace: TextureColorSpace,
    signal?: AbortSignal,
  ): Promise<TextureImageSnapshot>;
}
export interface Ktx2LoaderOptions {
  basisTranscoder?: BasisTranscoderAdapter;
  basisJsUrl?: string | URL;
  basisWasmUrl?: string | URL;
}
export interface MeshTbnInput {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array | Uint32Array;
}
export interface MeshTbnResult {
  tangents: Float32Array;
}
export interface GltfMaterialChannels {
  occlusion: Uint8Array;
  roughness: Uint8Array;
  metallic: Uint8Array;
}
export interface MaterialSurfaceOptions {
    /** Apply the Three.js ACES display transform to this scatter material. */
    displayToneMapping?: "aces";
    /** Receive IBL when the environment is limited to opted-in materials. */
    environmentLighting?: boolean;
    /** Use Three.js physical IBL and its equirectangular DataTexture orientation. */
    environmentModel?: "three-physical";
  /** Omit to retain the legacy scatter alpha and depth behavior. */
  alphaMode?: "opaque" | "mask" | "blend";
  alphaCutoff?: number;
  doubleSided?: boolean;
  emissive?: [number, number, number];
  normalScale?: [number, number];
  occlusionStrength?: number;
  clearcoatRoughness?: number;
  clearcoatNormalScale?: number;
  /** Metallic-roughness dielectric specular weight. Defaults to one. */
  specularFactor?: number;
  /** Linear RGB multiplier of the dielectric reflectance at normal incidence. */
  specularColorFactor?: [number, number, number];
  /** Fraction of dielectric light transmitted through a thin scatter surface. */
  /** Dielectric index of refraction. Defaults to 1.5. */
  ior?: number;
  transmissionFactor?: number;
  sheenColorFactor?: [number, number, number];
  sheenRoughness?: number;
  iridescenceFactor?: number;
  iridescenceIor?: number;
  /** Minimum and maximum thin-film thickness in nanometres. */
  iridescenceThicknessRange?: [number, number];
  anisotropyRotation?: number;
  thicknessFactor?: number;
  diffuseRoughnessFactor?: number;
  bumpScale?: number;
  attenuationColor?: [number, number, number];
  /** Medium attenuation distance in world units. Omit for an unbounded distance. */
  attenuationDistance?: number;
  /** Principal-axis scale of baked volume geometry in world units. */
  volumeScale?: [number, number, number];
  dispersion?: number;
  unlit?: boolean;
  /** Emit a solid ownership marker for surviving scatter fragments. */
  coverageColor?: "black" | "red";
}
export interface MaterialInput extends MaterialSurfaceOptions {
  id: string;
  brdf?: string;
  baseColor?: [number, number, number, number];
  metallic?: number;
  roughness?: number;
  sheen?: number;
  clearcoat?: number;
  subsurface?: number;
  anisotropy?: number;
  textures?: TextureSet | TextureSetInput;
}
export interface MaterialSnapshot extends MaterialSurfaceOptions {
  id: string;
  brdf: BrdfModel;
  baseColor: [number, number, number, number];
  metallic: number;
  roughness: number;
  sheen: number;
  clearcoat: number;
  subsurface: number;
  anisotropy: number;
  route: BrdfRoute;
  textures: TextureSetSnapshot;
}
export interface MaterialSlotSnapshot {
  slot: string;
  index: number;
  material: MaterialSnapshot;
}
export interface MaterialCollectionSnapshot {
  revision: number;
  maxMaterials: number;
  materials: MaterialSlotSnapshot[];
}

export interface RendererConfigData {
  quality: RenderQuality;
  memoryBudgetBytes: number;
  overflowPolicy: MemoryOverflowPolicy;
  timestampMode: TimestampMode;
  sampleCount: 1 | 4;
  lighting: { exposure: number; lights: LightSlotConfig[] };
  materials: Record<string, MaterialSlotConfig>;
  shading: {
    brdf: string;
    roughness: number;
    metallic: number;
    normalMaps: boolean;
  };
  shadows: {
    enabled: boolean;
    technique: string;
    mapSize: number;
    cascades: number;
  };
  gi: { modes: string[]; ambientOcclusionStrength: number };
  atmosphere: { enabled: boolean; sky: string; hdrUrl?: string };
  brdfOverride?: string;
}

export interface RendererConfigInput {
  quality?: RenderQuality;
  memoryBudgetBytes?: number;
  overflowPolicy?: MemoryOverflowPolicy;
  timestampMode?: TimestampMode;
  sampleCount?: 1 | 4;
  lighting?: Partial<RendererConfigData["lighting"]>;
  materials?: Record<string, MaterialSlotConfig>;
  shading?: Partial<RendererConfigData["shading"]>;
  shadows?: Partial<RendererConfigData["shadows"]>;
  gi?: Partial<RendererConfigData["gi"]>;
  atmosphere?: Partial<RendererConfigData["atmosphere"]>;
  brdfOverride?: string | null;
}

export type RendererConfigSource =
  | import("./renderer-config.js").RendererConfig
  | RendererConfigInput
  | RendererPresetName;

export type SceneNodeId = number;

export type SceneNodeKind =
  | "group"
  | "terrain"
  | "ground-plane"
  | "text-mesh"
  | "overlay"
  | "custom";

export interface SceneTransform {
  translation: [number, number, number];
  rotation: [number, number, number, number];
  scale: [number, number, number];
}

export interface SceneNodeBase {
  name: string;
  transform?: Partial<SceneTransform>;
  visible?: boolean;
  materialSlot?: string;
}

export interface GroupNodeInput extends SceneNodeBase {
  kind: "group";
}

export interface TerrainNodeInput extends SceneNodeBase {
  kind: "terrain";
  terrain: TerrainHeightmapInput;
}

export interface GroundPlaneNodeInput extends SceneNodeBase {
  kind: "ground-plane";
  size: [number, number];
  color: [number, number, number, number];
  height?: number;
}

export interface TextMeshNodeInput extends SceneNodeBase {
  /** W13: real glyph triangles, XYZ triples, owned by the node. */
  vertices?: Float32Array;
  kind: "text-mesh";
  text: string;
  size: number;
  color: [number, number, number, number];
}

export interface OverlayNodeInput extends SceneNodeBase {
  /** W13: pixel-space glyph triangles, XYZ triples. */
  vertices?: Float32Array;
  kind: "overlay";
  bounds: [number, number, number, number];
  color: [number, number, number, number];
  zIndex?: number;
}

export interface CustomNodeInput extends SceneNodeBase {
  kind: "custom";
  layerType: string;
  payload?: unknown;
}

export type SceneNodeInput =
  | GroupNodeInput
  | TerrainNodeInput
  | GroundPlaneNodeInput
  | TextMeshNodeInput
  | OverlayNodeInput
  | CustomNodeInput;

export interface SceneNodeSnapshot {
  id: SceneNodeId;
  parent: SceneNodeId | null;
  children: SceneNodeId[];
  node: SceneNodeInput;
  transform: SceneTransform;
  visible: boolean;
}

export type ScenePassKind = "render" | "compute" | "copy";

export interface ScenePassInput {
  name: string;
  kind: ScenePassKind;
  reads?: string[];
  writes?: string[];
  dependsOn?: string[];
}

export interface SceneRenderBarrier {
  resource: string;
  beforePass: string;
  from: "read" | "write";
  to: "read" | "write";
}

export interface SceneRenderPlan {
  passes: string[];
  barriers: SceneRenderBarrier[];
  resourceLifetimes: Record<string, [number, number]>;
}

export type ShadowFilter = "hard" | "pcf" | "pcss" | "vsm" | "evsm" | "msm";
export type ShadowTechnique = "none" | ShadowFilter;
export type ShadowDebugView = "none" | "cascades" | "shadow-factor";
export interface ShadowConfigInput {
  enabled?: boolean;
  filter?: string;
  mapSize?: number;
  depthBias?: number;
  normalBias?: number;
  slopeBias?: number;
  softness?: number;
  pcssBlockerRadius?: number;
  pcssFilterRadius?: number;
  lightSize?: number;
  momentBias?: number;
  lightBleedReduction?: number;
  evsmPositiveExponent?: number;
  evsmNegativeExponent?: number;
  peterPanningOffset?: number;
}
export interface ShadowConfigSnapshot {
  enabled: boolean;
  filter: ShadowFilter;
  mapSize: number;
  depthBias: number;
  normalBias: number;
  slopeBias: number;
  softness: number;
  pcssBlockerRadius: number;
  pcssFilterRadius: number;
  lightSize: number;
  momentBias: number;
  lightBleedReduction: number;
  evsmPositiveExponent: number;
  evsmNegativeExponent: number;
  peterPanningOffset: number;
}
export interface CascadedShadowConfigInput {
  enabled?: boolean;
  cascadeCount?: 2 | 3 | 4;
  maxDistance?: number;
  splitLambda?: number;
  blendRange?: number;
  stabilize?: boolean;
  debugView?: ShadowDebugView;
}
export interface CascadedShadowConfigSnapshot {
  enabled: boolean;
  cascadeCount: 2 | 3 | 4;
  maxDistance: number;
  splitLambda: number;
  blendRange: number;
  stabilize: boolean;
  debugView: ShadowDebugView;
}
export interface ShadowReport {
  requestedFilter: ShadowFilter;
  effectiveFilter: ShadowFilter;
  requestedMapSize: number;
  effectiveMapSize: number;
  csmEnabled: boolean;
  cascadeCount: number;
  momentFormat: "none" | "rgba32float";
  casterLightId: number | null;
  reason: string;
}
export interface ShadowSnapshot {
  config: ShadowConfigSnapshot;
  csm: CascadedShadowConfigSnapshot;
  report: ShadowReport;
}
export interface ShadowCascadeInfo {
  near: number;
  far: number;
  texelSize: number;
}

export interface SceneSnapshot {
  vectors?: VectorSnapshot | null;
  /** Authoring lights retained while the environment synchronizes the sun. */
  environmentLighting?: LightingSnapshot;
  environment?: EnvironmentSnapshot | null;
  postFx?: PostFxSnapshot | null;
  revision: number;
  nodes: SceneNodeSnapshot[];
  passes: ScenePassInput[];
  lighting: LightingSnapshot;
  materials: MaterialCollectionSnapshot;
  ibl: IblSnapshot | null;
  shadows: ShadowSnapshot;
  scatter?: ScatterBatchSnapshot[];
  probes?: TerrainProbeSnapshot | null;
  timeSeconds?: number;
}

export type IblQuality = "low" | "medium" | "high" | "ultra";
export type IblCacheBackend = "auto" | "cache-storage" | "opfs" | "none";
export interface RgbeImage {
  width: number;
  height: number;
  data: Float32Array;
}
/**
 * Specular prefilter schedule. `per-mip` (default) filters every mip at its
 * own roughness. `native` reproduces a native renderer bug for oracle
 * comparisons: every prefilter pass reads the last mip's parameters, so each
 * mip only receives a small corner of the roughest lobe and the rest is zero.
 */
export type IblPrefilterMode = "native" | "per-mip";
export interface IblOptions {
  quality?: IblQuality;
  intensity?: number;
  rotationDegrees?: number;
  prefilter?: IblPrefilterMode;
}
export interface IblSourceSnapshot {
  width: number;
  height: number;
  data: Float32Array;
  sourceHash: string;
}
export interface IblPrecomputedSnapshot {
  format: "rgba16float";
  irradianceSize: number;
  specularSize: number;
  specularMipCount: number;
  brdfLutSize: number;
  irradiance: Uint8Array;
  specular: Uint8Array;
  brdfLut: Uint8Array;
}
export interface IblReport {
  requestedQuality: IblQuality;
  effectiveQuality: IblQuality;
  cacheBackend: IblCacheBackend;
  cacheHit: boolean;
  effectiveMode: "disabled" | "runtime-precompute" | "prepared-upload";
  brdfApproximation: "split-sum-ggx";
  reason: string;
}
export interface IblSnapshot {
  onlyOptedInMaterials?: boolean;
  source: IblSourceSnapshot;
  intensity: number;
  rotationDegrees: number;
  requestedQuality: IblQuality;
  effectiveQuality: IblQuality;
  /** Defaults to `per-mip` when absent. */
  prefilter?: IblPrefilterMode;
  prepared?: IblPrecomputedSnapshot;
  report: IblReport;
}
export interface IblCacheOptions {
  backend?: IblCacheBackend;
  namespace?: string;
}
export interface IblPrecomputeTarget {
  precomputeIbl(input: IblSnapshot): Promise<IblSnapshot>;
}

export type MemoryCategory =
  | "buffers"
  | "textures"
  | "staging"
  | "readback"
  | "tile-cache"
  | "render-bundles"
  | "other";

export interface QualityDowngrade {
  requested: RenderQuality;
  effective: RenderQuality;
  requestedBytes: number;
  admittedBytes: number;
}

export interface MemoryReport {
  currentBytes: number;
  peakBytes: number;
  budgetBytes: number;
  utilization: number;
  allocationCount: number;
  categories: Record<MemoryCategory, number>;
  effectiveQuality: RenderQuality;
  downgrades: QualityDowngrade[];
}

export type SessionStatus =
  | "initializing"
  | "ready"
  | "recovering"
  | "failed"
  | "disposed";

export interface Forge3DSessionOptions {
  runtime?: Forge3DRuntimeOptions;
  renderer?: RendererConfigSource;
  recovery?: { deviceLoss?: "none" | "once" };
}

export interface AdapterInfo {
  name: string;
  vendor: string;
  architecture: string;
  device: string;
  description: string;
  backend: string;
  deviceType: string;
}

export interface Forge3DSessionCapabilities extends Forge3DRuntimeCapabilities {
  adapterInfo: AdapterInfo;
  isFallbackAdapter: boolean;
  features: string[];
  limits: Record<string, number>;
  surfaceFormats: string[];
  preferredCanvasFormat: string;
  timestampQuery: boolean;
  timingMode: "gpu-timestamp" | "cpu";
  effectiveQuality: RenderQuality;
  offscreenCanvas: boolean;
  workers: boolean;
  sharedArrayBuffer: boolean;
  fileSystemAccess: boolean;
  opfs: boolean;
}

export interface PassRenderStats {
  name: string;
  milliseconds: number;
  timing: "gpu-timestamp" | "cpu";
}

export interface RenderStats {
  frameIndex: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  passes: PassRenderStats[];
}

export type Forge3DTypedArray =
  | Uint8Array
  | Uint16Array
  | Uint32Array
  | Int8Array
  | Int16Array
  | Int32Array
  | Float32Array
  | Float64Array;

export type Forge3DDType =
  | "u8"
  | "u16"
  | "u32"
  | "i8"
  | "i16"
  | "i32"
  | "f32"
  | "f64";

export interface TypedArrayShape {
  dtype: Forge3DDType;
  shape: readonly number[];
}

export interface TransferableTypedArray<T extends Forge3DTypedArray> {
  value: T;
  transfer: [ArrayBuffer];
}

export type BrowserByteSource =
  | string
  | URL
  | Blob
  | ArrayBuffer
  | ArrayBufferView
  | ReadableStream<Uint8Array>
  | Response;

export interface ByteReadProgress {
  loaded: number;
  total?: number;
  done: boolean;
}

export interface ByteReadOptions {
  signal?: AbortSignal;
  maxBytes?: number;
  onProgress?: (progress: ByteReadProgress) => void;
}

export type BrowserByteSink =
  | { kind: "blob"; type?: string }
  | { kind: "stream"; stream: WritableStream<Uint8Array> }
  | {
      kind: "file-system";
      handle?: FileSystemFileHandle;
      suggestedName?: string;
      type?: string;
    }
  | { kind: "opfs"; path: string; type?: string }
  | { kind: "download"; filename: string; type?: string };

export interface ByteWriteResult {
  bytesWritten: number;
  blob?: Blob;
  handle?: FileSystemFileHandle;
}

export interface Forge3DMessageCallOptions {
  signal?: AbortSignal;
  transfer?: Transferable[];
}

export interface Forge3DMessageContext {
  signal: AbortSignal;
  requestId: number;
}

export type Forge3DMessageHandler = (
  payload: unknown,
  context: Forge3DMessageContext,
) => unknown | Promise<unknown>;

export type Forge3DMessageHandlers = Record<string, Forge3DMessageHandler>;

export type WorkerExecutionMode =
  | "shared-array-buffer"
  | "transferable"
  | "main-thread";

/** Owned workers can be terminated even while a native WASM call is stuck. */
export interface Forge3DOwnedWorker {
  port: MessagePort;
  terminate(): void;
}

export interface Forge3DWorkerRunOptions extends Forge3DMessageCallOptions {
  /** Enqueue-to-completion deadline. Uses the pool's deadline when omitted. */
  timeoutMs?: number;
  /** Reject execution modes that cannot terminate a synchronous native call. */
  requireHardStop?: boolean;
}

export interface Forge3DWorkerPoolOptions {
  size?: number;
  maxQueued?: number;
  /** Enqueue-to-completion deadline in milliseconds. Defaults to 30,000 for
   * owned worker pools; bare ports and main-thread handlers have no default. */
  jobTimeoutMs?: number;
  preferSharedArrayBuffer?: boolean;
  workerFactory?: (index: number) => MessagePort | Forge3DOwnedWorker;
  mainThreadHandler: Forge3DMessageHandler;
}

export interface WorkerPoolDiagnostics {
  mode: WorkerExecutionMode;
  size: number;
  active: number;
  queued: number;
  disposed: boolean;
}

export interface Forge3DWorkerRendererOptions {
  worker: Worker;
  session?: Forge3DSessionOptions;
  controls?: false | OrbitControlsOptions;
  resize?: false | ViewerResizeOptions;
  ariaLabel?: string;
}

export interface WorkerRendererDiagnostics {
  ownedListeners: number;
  activePointers: number;
  activeObservers: number;
  disposed: boolean;
  stateHash: string;
}

export type OffscreenOutput =
  | { kind: "blob"; value: Blob }
  | { kind: "image-bitmap"; value: ImageBitmap }
  | { kind: "rgba8"; value: Uint8Array; width: number; height: number }
  | { kind: "stream"; value: ReadableStream<Uint8Array> };

export interface Forge3DOffscreenRendererOptions extends Forge3DSessionOptions {
  width: number;
  height: number;
}

export interface Forge3DNotebookAdapter {
  readonly canvas: HTMLCanvasElement;
  readonly session: Promise<import("./session.js").Forge3DSession>;
  display(scene: import("./scene.js").Forge3DScene): Promise<void>;
  capture(): Promise<Blob>;
  dispose(): void;
}

interface WasmRuntime {
  configureMap?(setup: () => void): Promise<void>;
  readonly disposed: boolean;
  readonly width: number;
  readonly height: number;
  readonly diagnosticsEnabled: boolean;
  clearColor(): number[];
  getCapabilities(): Forge3DRuntimeCapabilities;
  setDeviceLostCallback?(
    callback: ((error: unknown) => void) | undefined,
  ): void;
  registerDeviceLostCallback?(
    callback: (error: unknown) => void,
  ): () => void;
  simulateDeviceLossForTesting?(): void;
  setTerrain(terrain: TerrainHeightmapInput): void;
  setTerrainOverlays?(overlays: TerrainOverlaysInput): boolean;
  updateTerrainOverlayLayers?(updates: TerrainOverlayLayerUpdate[]): void;
  setTerrainFromSource(terrain: TerrainHeightmapSourceInput): Promise<void>;
  setEnvironment?(snapshot: EnvironmentSnapshot | null): void;
  getEnvironmentMemoryReport?(): EnvironmentMemoryReport;
  setVectorLayers?(packet: VectorPacket | null): void;
  updateVectorHighlights?(highlights: number[][]): void;
  getVectorReport?(): VectorReport;
  readVectorPickMap?(region?: VectorPickRegion): Promise<VectorPickMap>;
  readVectorProjection?(): Promise<VectorProjectionReport>;
  setPostFx?(snapshot: PostFxSnapshot | null): void;
  getPostFxReport?(): PostFxReport;
  resetPostFxHistory?(): void;
  readPostFxIntermediate?(name: string): Promise<PostFxFrame>;
  setScene?(scene: SceneSnapshot): void;
  prepareObjectPipelines?(): ObjectPipelinePreparation;
  preparePickPipelines?(): ObjectPipelinePreparation;
  enableObjectPicking?(warmup?: Promise<void>): void;
  releasePickTarget?(): void;
  pickPixel?(x: number, y: number): Promise<Uint32Array>;
  setScatterBatches?(batches: ScatterBatchSnapshot[], owners?: number[][][]): void;
  setLightingProbes?(probes: TerrainProbeSnapshot | null): void;
  setTimeSeconds?(seconds: number): void;
  getScatterStats?(): ScatterFrameStats;
  getScatterMemoryReport?(): ScatterMemoryReport;
  getProbeMemoryReport?(): TerrainProbeMemoryReport;
  setLighting?(lighting: LightingSnapshot): void;
  setMaterials?(materials: MaterialCollectionSnapshot): void;
  setIbl?(ibl: IblSnapshot | null): void;
  precomputeIbl?(input: IblSnapshot): Promise<IblSnapshot>;
  setShadows?(shadows: ShadowSnapshot): void;
  getShadowReport?(): ShadowReport;
  getTerrainMaterialReport?(): TerrainMaterialReport;
  getTerrainGeometryReport?(): TerrainGeometryReport;
  planHeightTiles?(maxRequests: number): HeightTilePlan;
  completeHeightTile?(
    lod: number,
    x: number,
    y: number,
    heights: Float32Array,
  ): HeightTileCompletion;
  failHeightTile?(lod: number, x: number, y: number): void;
  getHeightStreamingStats?(): HeightStreamingStats;
  getLodSelection?(): LodSelectionReport | null;
  getTerrainOverlayReport?(): TerrainOverlayReport;
  registerMaterialVtSource?(
    materialIndex: number,
    family: string,
    image: MaterialVtSourceImage,
    fallback?: [number, number, number, number],
  ): void;
  clearMaterialVtSources?(): void;
  getMaterialVtStats?(): TerrainMaterialVtStats;
  setCamera(camera: CameraInput): void;
  resize(size: ResizeInput): void;
  render(): boolean;
  screenshot(): Promise<Blob>;
  readRgba?(): Promise<Uint8Array>;
  readMapFrame?(): Promise<{ rgba: Uint8Array; coverage: Uint8Array } | undefined>;
  createMapContext?(): WasmMapContext;
  readTerrainHeights?(): Promise<Float32Array>;
  computeTerrainAnalysis?(
    terrain: TerrainHeightmapInput,
    request: TerrainComputeRequest,
  ): Promise<TerrainComputeResult>;
  readTerrainAnalysis?(
    kind: "height-ao" | "sun-visibility",
  ): Promise<TerrainScalarField>;
  getMemoryReport?(): MemoryReport;
  getRenderStats?(): RenderStats;
  beginOffline?(options: unknown): void;
  accumulateBatch?(sampleCount: number): Promise<OfflineBatchResult>;
  readAccumulationMetrics?(targetVariance: number, tileSize: number): Promise<OfflineMetrics>;
  resolveOffline?(options: unknown): Promise<unknown>;
  endOffline?(): boolean;
  readonly offlineActive?: boolean;
  denoiseHdr?(input: unknown): Promise<Float32Array>;
  dispose(): void;
}

interface WasmRuntimeConstructor {
  createMap?(canvas: HTMLCanvasElement, options: unknown): Promise<WasmRuntime>;
  createMapOffscreen?(canvas: OffscreenCanvas, options: unknown): Promise<WasmRuntime>;
  create(canvas: HTMLCanvasElement, options: unknown): Promise<WasmRuntime>;
  createOffscreen?(
    canvas: OffscreenCanvas,
    options: unknown,
  ): Promise<WasmRuntime>;
}

interface WasmMapContext {
  create(canvas: HTMLCanvasElement, options: unknown): Promise<WasmRuntime>;
  createOffscreen(canvas: OffscreenCanvas, options: unknown): Promise<WasmRuntime>;
  dispose(): void;
}

interface WasmBridge extends Partial<OfflineWasmExports> {
  Forge3DRuntime: WasmRuntimeConstructor;
  loadTerrainHeightmapSource(
    terrain: TerrainHeightmapSourceInput,
    maxTextureDimension2D: number,
    maxBufferSize: number,
  ): Promise<TerrainHeightmapInput>;
  generateClipmapMesh?(
    config: TerrainClipmapInput,
    center: [number, number],
    terrainExtent: number,
  ): ClipmapMeshResult;
  calculateTriangleReduction?(full: number, clipmap: number): number;
  selectLodTilesReference?(
    input: LodSelectReferenceInput,
  ): LodSelectReferenceResult;
  validateTerrainVtSupport?(
    settings: TerrainVirtualTextureInput,
  ): TerrainVtSupportReport;
  default?: (options?: { module_or_path: unknown }) => Promise<unknown>;
}

export { Forge3DError } from './runtime-failure.js';
export class Forge3DRuntime {
  readonly #inner: WasmRuntime;
  readonly #loadTerrainHeightmapSource: WasmBridge["loadTerrainHeightmapSource"];
  readonly #diagnosticsEnabled: boolean;
  readonly #clearColor: [number, number, number, number];
  #lastCapabilities: Forge3DRuntimeCapabilities;
  #deviceLostHandler: ((error: unknown) => void) | undefined;
  #pendingDeviceLoss: Forge3DError | undefined;
  #detachDeviceLostRegistration: (() => void) | undefined;
  #width: number;
  #height: number;
  readonly #operations: RuntimeOperations;
  #submittedFrame: object | undefined;
  #picking = false;
  #pickRevision = 0;
  #releasePickWarmup?: () => void;
  #deviceLossError: Forge3DError | undefined;
  #vectorState: { input: VectorLayers | VectorSnapshot; terrain: TerrainHeightmapInput | undefined; geometryRevision: number; highlightRevision: number } | undefined;
  #geospatialTerrain: TerrainDataset | TerrainHeightmapInput | undefined;
  /** Normalized input of the committed terrain, for overlay-only commits. */
  #committedTerrain: TerrainHeightmapInput | undefined;
  #geospatialVectorEpoch = 0;
  #geospatialVectorAbort: AbortController | undefined;

  private constructor(
    inner: WasmRuntime,
    loadTerrainHeightmapSource: WasmBridge["loadTerrainHeightmapSource"],
  ) {
    this.#inner = inner;
    this.#operations=new RuntimeOperations(()=>{
      this.#inner.dispose();this.#lastCapabilities={...this.#lastCapabilities,deviceState:'disposed'};
    },error=>{
      if(error.code==='DEVICE_LOST')this.#deviceLostHandler?.(error);
      else reportUnhandledRuntimeError(error);
    });
    this.#loadTerrainHeightmapSource = loadTerrainHeightmapSource;
    this.#deviceLostHandler = undefined;
    this.#pendingDeviceLoss = undefined;
    this.#width = inner.width;
    this.#height = inner.height;
    this.#diagnosticsEnabled = inner.diagnosticsEnabled;
    const clearColor = inner.clearColor();
    this.#clearColor = [
      clearColor[0] ?? 0,
      clearColor[1] ?? 0,
      clearColor[2] ?? 0,
      clearColor[3] ?? 1,
    ];
    this.#lastCapabilities = normalizeCapabilities(inner.getCapabilities());
    const nativeDeviceLostCallback = (error: unknown) => {
      const normalized = Forge3DError.from(error);
      this.#lastCapabilities = {
        ...this.#lastCapabilities,
        deviceState: "lost",
      };
      const deviceLoss = normalized.code === "DEVICE_LOST"
        ? normalized
        : new Forge3DError("DEVICE_LOST", normalized.message, normalized.details);
      this.#deviceLossError = deviceLoss;
      this.#releasePickWarmup?.();
      this.#submittedFrame = undefined;
      if (this.#picking && !this.#operations.disposed) {
        void this.#operations.waitForCapture().then(() => {
          if (!this.#operations.disposed) this.#inner.releasePickTarget?.();
        }).catch(() => {});
      }
      if (this.#deviceLostHandler !== undefined) {
        this.#deviceLostHandler(deviceLoss);
      } else if (!this.#operations.disposed && this.#pendingDeviceLoss === undefined) {
        this.#pendingDeviceLoss = deviceLoss;
      }
    };
    this.#detachDeviceLostRegistration =
      this.#inner.registerDeviceLostCallback?.(nativeDeviceLostCallback);
    if (this.#detachDeviceLostRegistration === undefined) {
      this.#inner.setDeviceLostCallback?.(nativeDeviceLostCallback);
      this.#detachDeviceLostRegistration = () => {
        this.#inner.setDeviceLostCallback?.(undefined);
      };
    }
    registerRuntimeInternals(this, {
      pendingCapture: () => this.#operations.capturing ? this.#operations.waitForCapture() : undefined,
      createMapContext: () => {
        this.#assertNotDisposed(); this.#operations.assertDisplay();
        const context = this.#inner.createMapContext?.();
        if (!context) return undefined;
        const loadTerrain = this.#loadTerrainHeightmapSource;
        return {
          create: async (canvas, options) => {
            try {
              const offscreen = typeof OffscreenCanvas !== 'undefined' && canvas instanceof OffscreenCanvas;
              const native = offscreen ? await context.createOffscreen(canvas, normalizeRuntimeOptions(options))
                : await context.create(canvas as HTMLCanvasElement, normalizeRuntimeOptions(options));
              return new Forge3DRuntime(native, loadTerrain);
            } catch (error) { throw Forge3DError.from(error); }
          },
          dispose: () => context.dispose(),
        };
      },
      configureMap: async setup => {
        this.#assertNotDisposed();
        try { if (this.#inner.configureMap) await this.#inner.configureMap(setup); else setup(); }
        catch (error) { throw Forge3DError.from(error); }
      },
      readMapFrame: async () => {
        this.#assertNotDisposed();
        this.#operations.assertDisplay();
        const read = this.#inner.readMapFrame;
        if (read === undefined) return undefined;
        const result = await this.#exclusiveReadback(() => read.call(this.#inner));
        if (result === undefined) return undefined;
        if (result.rgba.length !== this.width * this.height * 4 || result.coverage.length !== this.width * this.height) {
          throw new Forge3DError('INTERNAL_ERROR', 'Map frame readback dimensions differ');
        }
        return { rgba: new Uint8Array(result.rgba), coverage: new Uint8Array(result.coverage) };
      },
      setDeviceLostHandler: (handler) => {
        if (this.#operations.disposed) {
          this.#deviceLostHandler = undefined;
          this.#pendingDeviceLoss = undefined;
          return;
        }
        this.#deviceLostHandler = handler;
        if (handler !== undefined && this.#pendingDeviceLoss !== undefined) {
          const pending = this.#pendingDeviceLoss;
          this.#pendingDeviceLoss = undefined;
          handler(pending);
        }
      },
      simulateDeviceLossForTests: () => {
        this.#assertNotDisposed();
        if (
          !this.#diagnosticsEnabled ||
          this.#inner.simulateDeviceLossForTesting === undefined
        ) {
          throw new Forge3DError(
            "UNSUPPORTED_FEATURE",
            "Device-loss simulation requires diagnostics: true",
          );
        }
        try {
          this.#inner.simulateDeviceLossForTesting();
        } catch (error) {
          throw Forge3DError.from(error);
        }
      },
    });
  }

  static async create(
    canvas: HTMLCanvasElement | OffscreenCanvas,
    options: Forge3DRuntimeOptions = {},
  ): Promise<Forge3DRuntime> {
    return Forge3DRuntime.#createRuntime(canvas, options, false);
  }

  static { registerMapRuntimeFactory((canvas, options) => Forge3DRuntime.#createRuntime(canvas, options, true)); }

  static async #createRuntime(canvas: HTMLCanvasElement | OffscreenCanvas, options: Forge3DRuntimeOptions, forMap: boolean): Promise<Forge3DRuntime> {
    if (globalThis.isSecureContext === false) {
      throw new Forge3DError(
        "INSECURE_CONTEXT",
        "WebGPU requires a secure context",
      );
    }

    try {
      const bridge = await loadWasmBridge(options.wasmUrl) as WasmBridge;
      const normalized = normalizeRuntimeOptions(options);
      const offscreen =
        typeof OffscreenCanvas !== "undefined" &&
        canvas instanceof OffscreenCanvas;
      let runtime: WasmRuntime;
      if (offscreen) {
        if (bridge.Forge3DRuntime.createOffscreen === undefined) {
          throw new Forge3DError(
            "UNSUPPORTED_FEATURE",
            "The Forge3D WASM bridge does not support OffscreenCanvas",
          );
        }
        const create = (forMap ? bridge.Forge3DRuntime.createMapOffscreen : undefined) ?? bridge.Forge3DRuntime.createOffscreen;
        runtime = await create.call(bridge.Forge3DRuntime,
          canvas,
          normalized,
        );
      } else {
        const create = (forMap ? bridge.Forge3DRuntime.createMap : undefined) ?? bridge.Forge3DRuntime.create;
        runtime = await create.call(bridge.Forge3DRuntime,
          canvas as HTMLCanvasElement,
          normalized,
        );
      }
      return new Forge3DRuntime(
        runtime,
        bridge.loadTerrainHeightmapSource,
      );
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  get disposed(): boolean {
    return this.#operations.disposed;
  }

  get width(): number {
    return this.#width;
  }

  get height(): number {
    return this.#height;
  }

  get diagnosticsEnabled(): boolean {
    return this.#diagnosticsEnabled;
  }

  clearColor(): [number, number, number, number] {
    return [...this.#clearColor];
  }

  getCapabilities(): Forge3DRuntimeCapabilities {
    if (!this.disposed && !this.#captureInFlight()) {
      this.#lastCapabilities = normalizeCapabilities(
        this.#inner.getCapabilities(),
      );
    }
    return {
      ...this.#lastCapabilities,
      deviceState: this.disposed
        ? "disposed"
        : this.#lastCapabilities.deviceState,
    };
  }

  /**
   * Returns false while required object pipelines are pending and keeps the
   * last frame visible. After each false, call prepareObjectPipelines() again,
   * await its ready promise and repeat until render() returns true. The key
   * set can change during compilation.
   * With picking enabled, save submittedFrame after a successful render(),
   * await preparePickPipelines().ready, then pass the token to pickPixel().
   * A new render or a change to owners, geometry or projection invalidates the pick.
   * @throws Forge3DError with details.reason "failed" if a required pipeline
   * failed to compile. Remove the affected batch or replace the runtime.
   */
  render(): boolean {
    this.#assertNotDisposed();
    if (this.#captureInFlight() || this.#operations.offline) {
      return false;
    }
    try {
      this.#pickRevision++;
      this.#submittedFrame = undefined;
      const submitted = (this.#inner.render as unknown as () => boolean)();
      if (submitted && this.#picking) this.#submittedFrame = Object.freeze({});
      return submitted;
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  async screenshot(): Promise<Blob> {
    return this.#operations.capture('screenshot',()=>this.#inner.screenshot());
  }
  /**
   * Prepares the current key set, which can change during compilation.
   * After each false from render(), call prepareObjectPipelines() again and
   * await its ready promise. Repeat until render() returns true.
   * Check Forge3DError.details.reason before retrying. For "pending" await ready.
   * For "capture_in_flight" await the capture. Reapply the intended state and
   * revalidate scene identity and pipeline readiness before retrying.
   * Stop until "offline_accumulation" ends. Do not retry "failed" (including
   * ready rejection) or "missing_during_encoding".
   */
  prepareObjectPipelines(): ObjectPipelinePreparation {
    return this.#preparePipelines("prepareObjectPipelines");
  }

  /** Independent of display readiness. During capture, generation -1 and pending 1
   * are placeholders, not a cache generation. Await ready for subsequent preparation. */
  preparePickPipelines(): ObjectPipelinePreparation {
    return this.#preparePipelines("preparePickPipelines");
  }

  #preparePipelines(method: "prepareObjectPipelines" | "preparePickPipelines"): ObjectPipelinePreparation {
    this.#assertNotDisposed();
    this.#operations.assertDisplay();
    if (!this.#inner[method]) throw new Forge3DError("UNSUPPORTED_FEATURE", method + " unavailable");
    if (this.#captureInFlight()) {
      if (method === "preparePickPipelines") {
        const ready = this.#operations.waitForCapture().then(() => this.preparePickPipelines().ready);
        void ready.catch(() => {}); // Polling callers may only inspect pending.
        return { generation: -1, pending: 1, ready };
      }
      throw new Forge3DError("INVALID_INPUT", "Cannot prepare pipelines during capture", { reason: "capture_in_flight" });
    }
    try {
      const job = this.#inner[method]();
      return { ...job, ready: job.ready.catch(error => {
        const failure = Forge3DError.from(error);
        throw new Forge3DError(failure.code, failure.message, { reason: "failed", cause: failure.details });
      }) };
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** Opt in before preparing the first display. Targets are allocated on demand. */
  enableObjectPicking(warmup?: Promise<void>): void {
    this.#assertNotDisposed();
    if (!this.#inner.enableObjectPicking) throw new Forge3DError("UNSUPPORTED_FEATURE", "Object picking unavailable");
    // A failed speculative warm-up falls back to the runtime's own jobs.
    const settled = warmup?.catch(() => {});
    this.#changePickMapping(() => {
      let barrier: Promise<void> | undefined;
      if (settled && !this.#picking && !this.#deviceLossError) {
        const release = new Promise<void>(resolve => { this.#releasePickWarmup = resolve; });
        const timer = setTimeout(this.#releasePickWarmup!, 30_000);
        barrier = Promise.race([settled, release]).finally(() => clearTimeout(timer));
      }
      this.#inner.enableObjectPicking!(barrier);
      this.#picking = true;
    });
  }

  get submittedFrame(): object | undefined { return this.#submittedFrame; }

  async pickPixel(frame: object, x: number, y: number): Promise<{ kind: "terrain" | "object"; id: number; depth: number } | null> {
    const revision = this.#pickRevision;
    const check = (completed = false) => {
      this.#assertNotDisposed();
      this.#operations.assertDisplay();
      if (this.#deviceLossError) throw this.#deviceLossError;
      if ((!completed && (!frame || frame !== this.#submittedFrame)) || revision !== this.#pickRevision) {
        throw new Forge3DError("INVALID_INPUT", "Stale pick frame", { reason: "stale_frame" });
      }
    };
    check();
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= this.width || y >= this.height) {
      throw new Forge3DError("INVALID_INPUT", "Pick pixel outside the submitted canvas");
    }
    const samples = await this.#exclusiveReadback(async () => {
      check();
      return this.#inner.pickPixel!(x, y);
    });
    // Include mutations queued during capture cleanup, even after the native
    // promise settles. No further yield before resolving the decoded hit.
    check(true);
    const depths = new Float32Array(samples.buffer, samples.byteOffset + 16, 4);
    const owners = new Map<number, { id: number; depth: number; coverage: number }>();
    for (let i = 0; i < 4; i++) {
      const id = samples[i]!;
      if (!id) continue;
      const hit = owners.get(id) ?? { id, depth: 1, coverage: 0 };
      hit.depth = Math.min(hit.depth, depths[i]!);
      hit.coverage++;
      owners.set(id, hit);
    }
    const ordered = [...owners.values()].sort((a,b) => a.depth - b.depth || a.id - b.id);
    if (!ordered.length) return null;
    const limit = ordered[0]!.depth + 8 / 0xffffff;
    const {id, depth} = ordered.reduce((best, hit) =>
      hit.depth <= limit && hit.coverage > best.coverage ? hit : best);
    return { kind: id === 1 ? "terrain" : "object", id, depth };
  }

  async readRgba(): Promise<Uint8Array> {
    this.#assertNotDisposed();this.#operations.assertDisplay();
    const read=this.#inner.readRgba;
    if(!read)throw new Forge3DError('UNSUPPORTED_FEATURE','Runtime does not support readback');
    return this.#operations.capture('rgba',async()=>new Uint8Array(await read.call(this.#inner)));
  }

  setScene(scene: SceneSnapshot): void {
    this.#assertNotDisposed();
    if (this.#inner.setScene === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support scenes",
      );
    }
    const terrain = scene.nodes.find(n => n.node.kind === "terrain")?.node;
    const vectorTerrain = terrain?.kind === "terrain" ? terrain.terrain : undefined;
    const vectors = scene.vectors;
    const payload = vectors === undefined ? scene : { ...scene, vectorPacket: vectors === null ? null : getSceneVectorPacket(scene,scene.revision) ?? compileVectorPacket(vectors, vectorTerrain) };
    this.#changePickMapping(() => {
      this.#inner.setScene?.(payload as SceneSnapshot);
      this.#geospatialVectorEpoch++;this.#geospatialVectorAbort?.abort();
      this.#geospatialTerrain=vectorTerrain;
      if (vectors !== undefined) this.#vectorState = vectors === null ? undefined : { input: vectors, terrain: vectorTerrain, geometryRevision: -1, highlightRevision: -1 };
    });
  }

  setLighting(lighting: LightingSnapshot): void {
    this.#assertNotDisposed();
    if (this.#inner.setLighting === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support lighting",
      );
    }
    this.#runOrQueue(() => this.#inner.setLighting?.(lighting));
  }

  setEnvironment(
    input: Forge3DEnvironment | EnvironmentInput | EnvironmentSnapshot | null,
  ): void {
    this.#assertNotDisposed();
    if (!this.#inner.setEnvironment)
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support environment",
      );
    const snapshot =
      input === null
        ? null
        : input instanceof Forge3DEnvironment
          ? input.snapshot()
          : normalizeEnvironment(input);
    this.#runOrQueue(() => this.#inner.setEnvironment!(snapshot));
  }
  /** CRS-tagged layers project into the retained terrain frame; await before rendering. */
  setVectorLayers(input: VectorLayers | VectorSnapshot | null, terrain?: TerrainHeightmapInput | TerrainDataset): void | Promise<void> {
    this.#assertNotDisposed();
    if (!this.#inner.setVectorLayers) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not support vector layers");
    const epoch=++this.#geospatialVectorEpoch;
    this.#geospatialVectorAbort?.abort();
    const geospatial=input instanceof VectorLayers ? input.hasGeospatialLayers : input?.layers.some(layer=>layer.crs !== undefined);
    if (geospatial) {
      const snapshot=input instanceof VectorLayers ? input.snapshot() : structuredClone(input!);
      const target=terrain ?? this.#geospatialTerrain;
      if (!target) throw new Forge3DError("INVALID_INPUT", "Geospatial vectors require a georeferenced terrain");
      return this.#setGeospatialVectors(snapshot,target,epoch);
    }
    const renderTerrain=terrain instanceof TerrainDataset ? terrain.toTerrainInput() : terrain;
    const previous = this.#vectorState;
    if (input instanceof VectorLayers && previous?.input === input && previous.terrain === renderTerrain && previous.geometryRevision === input.geometryRevision && this.#inner.updateVectorHighlights) {
      if (previous.highlightRevision !== input.highlightRevision) {
        const highlights = compileVectorHighlights(input);
        const revision = input.highlightRevision;
        this.#runOrQueue(() => {
          this.#inner.updateVectorHighlights!(highlights);
          if (this.#vectorState === previous) previous.highlightRevision = revision;
        });
      }
      return;
    }
    const packet = input === null ? null : compileVectorPacket(input, renderTerrain);
    const geometryRevision = input instanceof VectorLayers ? input.geometryRevision : -1;
    const highlightRevision = input instanceof VectorLayers ? input.highlightRevision : -1;
    this.#runOrQueue(() => {
      try { this.#inner.setVectorLayers!(packet); } finally { packet?.vertices.release(); }
      this.#vectorState = input === null ? undefined : { input, terrain: renderTerrain, geometryRevision, highlightRevision };
    });
  }
  async #setGeospatialVectors(snapshot: VectorSnapshot, target: TerrainDataset | TerrainHeightmapInput, epoch: number): Promise<void> {
    const local=await this.#reprojectVectorSnapshot(snapshot,target,epoch);
    this.#assertNotDisposed();
    if (epoch !== this.#geospatialVectorEpoch) throw new Forge3DError("REQUEST_CANCELLED", "Terrain or vectors changed during reprojection");
    this.setVectorLayers(local,target instanceof TerrainDataset ? target.toTerrainInput() : target);
  }
  async #reprojectVectorSnapshot(snapshot: VectorSnapshot, target: TerrainDataset | TerrainHeightmapInput, epoch: number): Promise<VectorSnapshot> {
    const frame: CrsLayerTarget={crs:target.crs,width:target.width,height:target.height,
      ...(target.spacing ? {spacing:[...target.spacing]} : {}),
      ...(target.transform ? {transform:[...target.transform]} : {})};
    const abort=new AbortController();this.#geospatialVectorAbort=abort;
    const transformer=await CrsTransformer.create({signal:abort.signal});
    try {
      const layers=[];
      for (const layer of snapshot.layers) {
        const converted=layer.crs === undefined ? layer : await reprojectVectorLayer(transformer,{...layer,crs:layer.crs},frame,{signal:abort.signal});
        layers.push({...layer,...converted});
        if (converted.crs === undefined) delete layers[layers.length-1]!.crs;
      }
      this.#assertNotDisposed();
      if (epoch !== this.#geospatialVectorEpoch) throw new Forge3DError("REQUEST_CANCELLED", "Terrain or vectors changed during reprojection");
      // Commit only after every layer has projected successfully. The caller's
      // buffers and layer handles keep their original geographic coordinates.
      return {...snapshot,layers};
    } finally {transformer.dispose();if(this.#geospatialVectorAbort===abort)this.#geospatialVectorAbort=undefined;}
  }
  getVectorReport(): VectorReport {
    this.#assertNotDisposed();
    if(!this.#inner.getVectorReport)throw new Forge3DError("UNSUPPORTED_FEATURE","Runtime does not report vector mode");
    return this.#inner.getVectorReport();
  }
  async readVectorPickMap(region?: VectorPickRegion): Promise<VectorPickMap> {
    this.#assertNotDisposed();this.#operations.assertDisplay();
    if(!this.#inner.readVectorPickMap)throw new Forge3DError("UNSUPPORTED_FEATURE","Runtime does not support vector picking");
    if (region && ([region.x, region.y, region.width, region.height].some(v => !Number.isFinite(v)) || region.width < 0 || region.height < 0)) throw new Forge3DError("INVALID_INPUT", "Invalid vector pick readback region");
    return this.#offlineReadback(()=>this.#inner.readVectorPickMap!(region));
  }
  async readVectorProjection(): Promise<VectorProjectionReport> {
    this.#assertNotDisposed();this.#operations.assertDisplay();
    if (!this.#inner.readVectorProjection) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not expose vector projection diagnostics");
    return this.#offlineReadback(() => this.#inner.readVectorProjection!());
  }
  setPostFx(input: PostFxChain | PostFxChainInput | PostFxSnapshot | readonly PostFxInput[] | null): void {
    this.#assertNotDisposed();
    if (!this.#inner.setPostFx) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not support post-FX");
    const snapshot = resolvePostFx(input);
    this.#runOrQueue(() => this.#inner.setPostFx!(snapshot));
  }
  getPostFxReport(): PostFxReport {
    this.#assertNotDisposed();
    if (!this.#inner.getPostFxReport) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not report post-FX");
    return this.#inner.getPostFxReport();
  }
  resetPostFxHistory(): void {
    this.#assertNotDisposed();
    if (!this.#inner.resetPostFxHistory) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not support temporal history");
    this.#runOrQueue(() => this.#inner.resetPostFxHistory!());
  }
  async readPostFxIntermediate(name: string): Promise<PostFxFrame> {
    this.#assertNotDisposed();
    this.#operations.assertDisplay();
    if (!this.#inner.readPostFxIntermediate) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not expose post-FX intermediates");
    return this.#offlineReadback(() => this.#inner.readPostFxIntermediate!(name));
  }
  getEnvironmentMemoryReport(): EnvironmentMemoryReport {
    this.#assertNotDisposed();
    if (!this.#inner.getEnvironmentMemoryReport)
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not report environment memory",
      );
    return this.#inner.getEnvironmentMemoryReport();
  }
  setScatterBatches(batches: readonly (TerrainScatterBatch | ScatterBatchInput | ScatterBatchSnapshot)[], owners?: readonly (readonly (readonly [number, number])[])[]): void {
    this.#assertNotDisposed();
    if (!this.#inner.setScatterBatches) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not support terrain scatter");
    const snapshot = normalizeScatterBatches(batches);
    const ranges = owners?.map(batch => batch.map(([end, id]) => [end, id]));
    this.#changePickMapping(() => this.#inner.setScatterBatches!(snapshot, ranges));
  }

  setLightingProbes(probes: TerrainLightingProbes | TerrainProbeSnapshot | null): void {
    this.#assertNotDisposed();
    if (!this.#inner.setLightingProbes) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not support terrain probes");
    const snapshot = probes instanceof TerrainLightingProbes ? probes.snapshot() : structuredClone(probes);
    if (snapshot) validateProbeSnapshot(snapshot);
    this.#runOrQueue(() => this.#inner.setLightingProbes!(snapshot));
  }

  setTimeSeconds(seconds: number): void {
    this.#assertNotDisposed();
    if (!Number.isFinite(seconds)) throw new Forge3DError("INVALID_INPUT", "timeSeconds must be finite");
    if (!this.#inner.setTimeSeconds) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not support scatter time");
    const highlights = this.#vectorState ? compileVectorHighlights(this.#vectorState.input, seconds) : undefined;
    this.#runOrQueue(() => {
      this.#inner.setTimeSeconds!(seconds);
      if (highlights) this.#inner.updateVectorHighlights?.(highlights);
    });
  }

  getScatterStats(): ScatterFrameStats {
    this.#assertNotDisposed();
    if (!this.#inner.getScatterStats) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not report scatter state");
    return this.#inner.getScatterStats();
  }

  getScatterMemoryReport(): ScatterMemoryReport {
    this.#assertNotDisposed();
    if (!this.#inner.getScatterMemoryReport) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not report scatter memory");
    return this.#inner.getScatterMemoryReport();
  }

  getProbeMemoryReport(): TerrainProbeMemoryReport {
    this.#assertNotDisposed();
    if (!this.#inner.getProbeMemoryReport) throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime does not report probe memory");
    return this.#inner.getProbeMemoryReport();
  }

  setMaterials(materials: MaterialCollectionSnapshot): void {
    this.#assertNotDisposed();
    if (this.#inner.setMaterials === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support materials",
      );
    }
    this.#runOrQueue(() => this.#inner.setMaterials?.(materials));
  }

  setIbl(ibl: IblSnapshot | null): void {
    this.#assertNotDisposed();
    if (this.#inner.setIbl === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support IBL",
      );
    }
    this.#runOrQueue(() => this.#inner.setIbl?.(ibl));
  }

  async precomputeIbl(input: IblSnapshot): Promise<IblSnapshot> {
    this.#assertNotDisposed();
    if (this.#inner.precomputeIbl === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support IBL precomputation",
      );
    }
    const precompute = this.#inner.precomputeIbl;
    return this.#exclusiveReadback(() => precompute.call(this.#inner, input));
  }

  setShadows(shadows: ShadowSnapshot): void {
    this.#assertNotDisposed();
    if (this.#inner.setShadows === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support shadows",
      );
    }
    this.#runOrQueue(() => this.#inner.setShadows?.(shadows));
  }

  getShadowReport(): ShadowReport {
    this.#assertNotDisposed();
    if (this.#inner.getShadowReport === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not report shadow state",
      );
    }
    return this.#inner.getShadowReport.call(this.#inner);
  }

  /** What the runtime bound for the committed terrain material. */
  getTerrainMaterialReport(): TerrainMaterialReport {
    this.#assertNotDisposed();
    if (this.#inner.getTerrainMaterialReport === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not report terrain material state",
      );
    }
    return this.#inner.getTerrainMaterialReport.call(this.#inner);
  }

  /** W08 (E7): committed terrain geometry — grid counts or clipmap budget. */
  getTerrainGeometryReport(): TerrainGeometryReport {
    this.#assertNotDisposed();
    if (this.#inner.getTerrainGeometryReport === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not report terrain geometry",
      );
    }
    return this.#inner.getTerrainGeometryReport.call(this.#inner);
  }

  /** W08 (E3): plan streamed height-tile requests for the current layout. */
  planHeightTiles(maxRequests: number): HeightTilePlan {
    this.#assertNotDisposed();
    if (this.#inner.planHeightTiles === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support height streaming",
      );
    }
    try {
      return this.#inner.planHeightTiles.call(this.#inner, maxRequests);
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** W08 (E3): deliver fetched tile heights for a pending request. */
  completeHeightTile(
    lod: number,
    x: number,
    y: number,
    heights: Float32Array,
  ): HeightTileCompletion {
    this.#assertNotDisposed();
    if (this.#inner.completeHeightTile === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support height streaming",
      );
    }
    try {
      return this.#inner.completeHeightTile.call(
        this.#inner,
        lod,
        x,
        y,
        heights,
      );
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** W08 (E3): release an in-flight tile request, counted failed. */
  failHeightTile(lod: number, x: number, y: number): void {
    this.#assertNotDisposed();
    if (this.#inner.failHeightTile === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support height streaming",
      );
    }
    try {
      this.#inner.failHeightTile.call(this.#inner, lod, x, y);
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** W08 (E3): streamed-heightfield residency/queue statistics. */
  getHeightStreamingStats(): HeightStreamingStats {
    this.#assertNotDisposed();
    if (this.#inner.getHeightStreamingStats === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support height streaming",
      );
    }
    try {
      return this.#inner.getHeightStreamingStats.call(this.#inner);
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** W08 (E4): latest GPU LOD selection; `null` before the first readback. */
  getLodSelection(): LodSelectionReport | null {
    this.#assertNotDisposed();
    if (this.#inner.getLodSelection === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support height streaming",
      );
    }
    try {
      return this.#inner.getLodSelection.call(this.#inner);
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** W08 (E5): committed overlay plan — sizes, layer order, GPU bytes. */
  getTerrainOverlayReport(): TerrainOverlayReport {
    this.#assertNotDisposed();
    if (this.#inner.getTerrainOverlayReport === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not report terrain overlays",
      );
    }
    return this.#inner.getTerrainOverlayReport.call(this.#inner);
  }

  /** W08 (E6): register an albedo source image for material
   * `materialIndex`. Sources persist across terrain re-commits until
   * cleared or the runtime is disposed. */
  registerMaterialVtSource(
    materialIndex: number,
    family: TerrainVtFamily,
    image: MaterialVtSourceImage,
    fallback?: [number, number, number, number],
  ): void {
    this.#assertNotDisposed();
    if (this.#inner.registerMaterialVtSource === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support terrain virtual texturing",
      );
    }
    try {
      this.#inner.registerMaterialVtSource.call(
        this.#inner,
        materialIndex,
        family,
        image,
        fallback,
      );
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** W08 (E6): drop every registered VT source image. */
  clearMaterialVtSources(): void {
    this.#assertNotDisposed();
    if (this.#inner.clearMaterialVtSources === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support terrain virtual texturing",
      );
    }
    try {
      this.#inner.clearMaterialVtSources.call(this.#inner);
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  /** W08 (E6): VT residency/feedback statistics; zeros when VT is off. */
  getMaterialVtStats(): TerrainMaterialVtStats {
    this.#assertNotDisposed();
    if (this.#inner.getMaterialVtStats === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support terrain virtual texturing",
      );
    }
    try {
      return this.#inner.getMaterialVtStats.call(this.#inner);
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  getRenderStats(): RenderStats {
    const getRenderStats = this.#inner.getRenderStats;
    if (getRenderStats === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not report render stats",
      );
    }
    let stats: RenderStats | undefined;
    try {
      stats = normalizeRenderStats(getRenderStats.call(this.#inner));
    } catch (error) {
      throw Forge3DError.from(error);
    }
    if (stats === undefined) {
      throw new Forge3DError(
        "INTERNAL_ERROR",
        "Native render stats were malformed",
      );
    }
    return stats;
  }

  getMemoryReport(): MemoryReport {
    const getMemoryReport = this.#inner.getMemoryReport;
    if (getMemoryReport === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not report memory usage",
      );
    }
    let report: MemoryReport | undefined;
    try {
      report = normalizeMemoryReport(getMemoryReport.call(this.#inner));
    } catch (error) {
      throw Forge3DError.from(error);
    }
    if (report === undefined) {
      throw new Forge3DError(
        "INTERNAL_ERROR",
        "Native memory report was malformed",
      );
    }
    return report;
  }

  setTerrain(terrain: TerrainHeightmapInput | TerrainDataset): void {
    this.#assertNotDisposed();
    const normalized = normalizeTerrainHeightmapInput(terrain instanceof TerrainDataset ? terrain.toTerrainInput() : terrain);
    this.#geospatialVectorEpoch++;
    this.#geospatialVectorAbort?.abort();
    this.#changePickMapping(() => {this.#inner.setTerrain(normalized);this.#geospatialTerrain=terrain;this.#committedTerrain=normalized;});
  }

  /**
   * Replaces the committed terrain's overlays without rebuilding the
   * terrain: layers whose inputs are unchanged keep their resampled texture
   * slice and only changed slices are uploaded. The frame equals
   * `setTerrain` with these overlays. A stack that changes shape (output
   * size, layer count, or no visible layers) recommits the terrain instead.
   */
  setTerrainOverlays(overlays: TerrainOverlaysInput): void {
    this.#assertNotDisposed();
    const committed = this.#committedTerrain;
    if (committed === undefined) {
      throw new Forge3DError("INVALID_INPUT", "setTerrainOverlays requires a committed terrain");
    }
    const next = normalizeTerrainHeightmapInput({ ...committed, overlays });
    this.#runOrQueue(() => {
      if (this.#inner.setTerrainOverlays?.call(this.#inner, next.overlays!) === true) {
        this.#committedTerrain = next;
        return;
      }
      this.setTerrain(next);
    });
  }

  /**
   * Changes the live opacity and reveal values of reveal overlay layers
   * (layers committed with `reveal`), by name. Only a small uniform is
   * written: no image is re-sent, resampled or uploaded, so this is cheap
   * enough to call every frame.
   */
  updateTerrainOverlayLayers(updates: TerrainOverlayLayerUpdate[]): void {
    this.#assertNotDisposed();
    const committed = this.#committedTerrain;
    if (committed?.overlays === undefined) {
      throw new Forge3DError("INVALID_INPUT", "updateTerrainOverlayLayers requires committed terrain overlays");
    }
    const overlays = applyTerrainOverlayLayerUpdates(committed.overlays, updates);
    const inner = this.#inner.updateTerrainOverlayLayers;
    if (inner === undefined) {
      throw new Forge3DError("UNSUPPORTED_FEATURE", "Runtime cannot update overlay layers in place");
    }
    this.#runOrQueue(() => {
      inner.call(this.#inner, updates.map(cloneTerrainOverlayLayerUpdate));
      const current = this.#committedTerrain;
      if (current !== undefined) this.#committedTerrain = { ...current, overlays };
    });
  }

  async setTerrainFromSource(
    terrain: TerrainHeightmapSourceInput,
  ): Promise<void> {
    try {
      // The material never passes through the byte-source decoder; it is
      // reattached to the decoded heightmap.
      const { material, ...source } =
        normalizeTerrainHeightmapSourceInput(terrain);
      const decoded = await this.#loadTerrainHeightmapSource(
        source,
        this.#lastCapabilities.maxTextureDimension2D,
        this.#lastCapabilities.maxBufferSize,
      );
      if (material !== undefined) {
        decoded.material = material;
      }
      if (this.disposed) {
        throw new Forge3DError(
          "RUNTIME_DISPOSED",
          "Runtime was disposed during terrain source loading",
        );
      }
      await this.#operations.waitForCapture();
      this.#changePickMapping(()=>{
        this.#inner.setTerrain(decoded);
        this.#geospatialVectorEpoch++;
        this.#geospatialVectorAbort?.abort();
        this.#geospatialTerrain=decoded;
        this.#committedTerrain=decoded;
      });
    } catch (error) {
      throw Forge3DError.from(error);
    }
  }

  async readTerrainHeights(): Promise<Float32Array> {
    this.#assertNotDisposed();
    const readTerrainHeights = this.#inner.readTerrainHeights;
    if (readTerrainHeights === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support terrain height readback",
      );
    }
    const values = await this.#exclusiveReadback(() =>
      readTerrainHeights.call(this.#inner),
    );
    return new Float32Array(values);
  }

  async computeTerrainAnalysis(
    terrain: TerrainDataset | TerrainHeightmapInput,
    request: TerrainComputeRequest,
  ): Promise<TerrainComputeResult> {
    this.#assertNotDisposed();
    const computeTerrainAnalysis = this.#inner.computeTerrainAnalysis;
    if (computeTerrainAnalysis === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support terrain analysis",
      );
    }
    const normalized =
      terrain instanceof TerrainDataset
        ? terrain.toTerrainInput()
        : normalizeTerrainHeightmapInput(terrain);
    return this.#exclusiveReadback(() =>
      computeTerrainAnalysis.call(this.#inner, normalized, request),
    );
  }

  async readTerrainAnalysis(
    kind: "height-ao" | "sun-visibility",
  ): Promise<TerrainScalarField> {
    this.#assertNotDisposed();
    const readTerrainAnalysis = this.#inner.readTerrainAnalysis;
    if (readTerrainAnalysis === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support terrain analysis readback",
      );
    }
    return this.#exclusiveReadback(() =>
      readTerrainAnalysis.call(this.#inner, kind),
    );
  }

  /** Whether an offline accumulation session is open. */
  get offlineActive(): boolean {
    return this.#operations.offline;
  }

  /**
   * Opens an offline accumulation session for the committed scene and
   * camera (native `begin_offline_accumulation`). Display frames are skipped
   * and scene/camera mutations queue until `endOfflineAccumulation`.
   */
  beginOfflineAccumulation(options: OfflineAccumulationOptions = {}): void {
    this.#assertNotDisposed();
    const begin = this.#inner.beginOffline;
    if (begin === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support offline capture",
      );
    }
    const native = nativeBeginOptions({
      ...options,
      ...(options.previousCamera === undefined
        ? {}
        : { previousCamera: normalizeCameraInput(options.previousCamera) }),
    });
    this.#pickRevision++;
    this.#submittedFrame = undefined;
    this.#operations.beginOffline(()=>begin.call(this.#inner,native));
  }

  async accumulateBatch(sampleCount: number): Promise<OfflineBatchResult> {
    const accumulate = this.#requireOffline(this.#inner.accumulateBatch);
    if (!Number.isSafeInteger(sampleCount) || sampleCount < 1 || sampleCount > 256) {
      throw new Forge3DError(
        "INVALID_INPUT",
        "sampleCount must be an integer in [1, 256]",
      );
    }
    return this.#offlineReadback(() => accumulate.call(this.#inner, sampleCount));
  }

  async readAccumulationMetrics(
    targetVariance: number,
    tileSize = 16,
  ): Promise<OfflineMetrics> {
    const read = this.#requireOffline(this.#inner.readAccumulationMetrics);
    if (!Number.isFinite(targetVariance)) {
      throw new Forge3DError("INVALID_INPUT", "targetVariance must be finite");
    }
    if (!Number.isSafeInteger(tileSize) || tileSize < 1) {
      throw new Forge3DError("INVALID_INPUT", "tileSize must be >= 1");
    }
    return this.#offlineReadback(() =>
      read.call(this.#inner, targetVariance, tileSize),
    );
  }

  /** Resolves the accumulation to HDR, AOVs and a tonemapped frame. */
  async resolveOfflineHdr(
    options: OfflineResolveOptions = {},
  ): Promise<CaptureResult> {
    const resolve = this.#requireOffline(this.#inner.resolveOffline);
    const native = nativeResolveOptions(options);
    const raw = await this.#offlineReadback(() =>
      resolve.call(this.#inner, native),
    );
    return captureResultFromNative(raw);
  }

  /** Ends the session; returns whether one was open. Idempotent. */
  endOfflineAccumulation(): boolean {
    return this.#operations.endOffline(()=>this.#inner.endOffline?.call(this.#inner));
  }

  /** One-sample (or `samples`) HDR/AOV capture of the committed scene. */
  capture(options: CaptureOptions = {}): Promise<CaptureResult> {
    return captureOnce(this, options);
  }

  /** Native `render_offline` on this runtime. */
  renderOffline(options: OfflineRenderOptions = {}): Promise<OfflineResult> {
    return renderOfflineTarget(this, options);
  }

  /** WebGPU A-trous denoise of an HDR frame guided by its AOVs. */
  async denoiseHdrFrame(
    frame: HdrFrame,
    aov?: AovFrame,
    settings: DenoiseSettingsInput = {},
    options: { signal?: AbortSignal } = {},
  ): Promise<HdrFrame> {
    const checkCancelled = () => {
      if (options.signal?.aborted) throw new Forge3DError("REQUEST_CANCELLED", "HDR denoise was cancelled");
    };
    checkCancelled();
    this.#assertNotDisposed();
    const denoise = this.#inner.denoiseHdr;
    if (denoise === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support GPU denoising",
      );
    }
    if (!(frame instanceof HdrFrame)) {
      throw new Forge3DError("INVALID_INPUT", "frame must be an HdrFrame");
    }
    if (aov !== undefined && (aov.width !== frame.width || aov.height !== frame.height)) {
      throw new Forge3DError("INVALID_INPUT", "AOV frame size must match the HDR frame");
    }
    const resolved = DenoiseSettings.from({ ...settings, enabled: true });
    const input: Record<string, unknown> = {
      width: frame.width,
      height: frame.height,
      color: frame.data,
      ...resolved.toNative(),
    };
    if (aov?.hasAlbedo === true && resolved.guides.albedo) input.albedo = aov.albedo();
    if (aov?.hasNormal === true && resolved.guides.normal) input.normal = aov.normal();
    if (aov?.hasDepth === true && resolved.guides.depth) input.depth = aov.depth();
    const data = await this.#offlineReadback(() => {
      checkCancelled();
      return denoise.call(this.#inner, input);
    });
    checkCancelled();
    return new HdrFrame(frame.width, frame.height, new Float32Array(data));
  }

  /** Readback that reports a device loss as DEVICE_LOST, not disposal. */
  #offlineReadback<T>(operation: () => Promise<T>): Promise<T> {
    return this.#exclusiveReadback(operation).catch((error: unknown) => {
      throw this.#deviceLossError ?? Forge3DError.from(error);
    });
  }

  #requireOffline<T>(method: T | undefined): T {
    this.#assertNotDisposed();
    if (method === undefined) {
      throw new Forge3DError(
        "UNSUPPORTED_FEATURE",
        "Runtime does not support offline capture",
      );
    }
    if (!this.#operations.offline) {
      throw new Forge3DError(
        "INVALID_INPUT",
        "No offline accumulation session is active",
      );
    }
    return method;
  }

  #exclusiveReadback<T>(operation:()=>Promise<T>):Promise<T>{return this.#operations.capture('exclusive',operation);}

  setCamera(camera: CameraInput): void {
    this.#assertNotDisposed();
    const normalized = normalizeCameraInput(camera);
    this.#changePickMapping(() => this.#inner.setCamera(normalized));
  }

  resize(size: ResizeInput): void {
    this.#assertNotDisposed();
    const normalized = normalizeResizeInput(size);
    this.#changePickMapping(() => {
      this.#inner.resize(normalized);
      this.#width = Math.round(normalized.width * normalized.devicePixelRatio);
      this.#height = Math.round(normalized.height * normalized.devicePixelRatio);
    });
  }

  dispose(): void {
    this.#geospatialVectorAbort?.abort();
    if (this.#operations.disposed) {
      return;
    }
    this.#deviceLostHandler = undefined;
    this.#pendingDeviceLoss = undefined;
    this.#releasePickWarmup?.();
    this.#detachDeviceLostRegistration?.();
    this.#detachDeviceLostRegistration = undefined;
    this.#submittedFrame = undefined;
    this.#operations.dispose();
  }
  #captureInFlight():boolean{return this.#operations.capturing;}
  #assertNotDisposed():void{this.#operations.assertLive();}
  // Owners, terrain geometry and projection (including the camera) determine
  // what a submitted pixel means. Invalidate active reads at request time.
  #changePickMapping(operation: () => void): void {
    this.#pickRevision++;
    this.#runOrQueue(operation);
  }

  #runOrQueue(operation: () => void): void {
    // Every applied setter retires the token for NEW reads. Display-only
    // changes cannot affect samples already captured against this submission.
    this.#operations.mutate(() => {
      this.#submittedFrame = undefined;
      operation();
    });
  }

}

function reportUnhandledRuntimeError(error: Forge3DError): void {
  const reportError = (
    globalThis as typeof globalThis & {
      reportError?: (value: unknown) => void;
    }
  ).reportError;
  if (typeof reportError === "function") {
    queueMicrotask(() => reportError(error));
    return;
  }
  console.error(error);
}

function normalizeRuntimeOptions(
  options: Forge3DRuntimeOptions,
): WasmRuntimeOptions {
  const { wasmUrl: _wasmUrl, ...runtimeOptions } = options;
  return runtimeOptions;
}

function normalizeTerrainColorRamp(
  terrain: TerrainHeightmapInput | TerrainHeightmapSourceInput,
): TerrainColorRampInput | undefined {
  if (terrain.colormap !== undefined && terrain.colorRamp !== undefined) {
    throw new Forge3DError(
      "INVALID_INPUT",
      "terrain colormap and colorRamp cannot both be provided",
    );
  }
  const ramp =
    terrain.colorRamp ??
    (terrain.colormap === undefined
      ? undefined
      : typeof terrain.colormap === "string"
        ? getTerrainColormap(terrain.colormap)
        : terrain.colormap);
  if (ramp === undefined) {
    return undefined;
  }
  const stops = ramp.stops;
  if (!Array.isArray(stops) || stops.length < 2 || stops.length > 8) {
    throw new Forge3DError(
      "INVALID_INPUT",
      "colorRamp.stops must contain between 2 and 8 stops",
    );
  }
  return {
    stops: stops.map((stop) => ({
      position: stop.position,
      color: [stop.color[0], stop.color[1], stop.color[2]],
    })),
  };
}

interface TerrainMetadataTarget {
  spacing?: [number, number];
  exaggeration?: number;
  domain?: [number, number];
  nodata?: number;
  crs?: string;
  transform?: [number, number, number, number, number, number];
  heightAo?: HeightAoOptions;
  sunVisibility?: SunVisibilityOptions;
  debugView?: TerrainDebugView;
  renderMode?: TerrainRenderMode;
  /** Terrain PBR/POM material; omitted keeps the unmaterialed terrain. */
  material?: TerrainMaterialInput;
  geometry?: TerrainGeometryInput;
  bounds?: [number, number, number, number];
  streaming?: TerrainStreamingInput;
  overlays?: TerrainOverlaysInput;
}

function copyTerrainMetadata(
  source: TerrainHeightmapInput | TerrainHeightmapSourceInput,
  target: TerrainMetadataTarget,
): void {
  if (source.spacing !== undefined) {
    target.spacing = [source.spacing[0], source.spacing[1]];
  }
  if (source.exaggeration !== undefined) {
    target.exaggeration = source.exaggeration;
  }
  if (source.domain !== undefined) {
    target.domain = [source.domain[0], source.domain[1]];
  }
  if (source.nodata !== undefined) {
    target.nodata = source.nodata;
  }
  if (source.crs !== undefined) {
    target.crs = source.crs;
  }
  if ("transform" in source && source.transform !== undefined) target.transform = [...source.transform];
  if (source.heightAo !== undefined) {
    target.heightAo = { ...source.heightAo };
  }
  if (source.sunVisibility !== undefined) {
    const direction = source.sunVisibility.direction;
    target.sunVisibility =
      direction === undefined
        ? { ...source.sunVisibility }
        : {
            ...source.sunVisibility,
            direction: [direction[0], direction[1], direction[2]],
          };
  }
  if (source.debugView !== undefined) {
    target.debugView = source.debugView;
  }
  if (source.renderMode !== undefined) {
    if (source.renderMode !== "perspective" && source.renderMode !== "screen") {
      throw new Forge3DError(
        "INVALID_INPUT",
        "terrain renderMode must be 'perspective' or 'screen'",
      );
    }
    target.renderMode = source.renderMode;
  }
  if (source.material !== undefined) {
    target.material = normalizeTerrainMaterial(source.material);
  }
  if (source.geometry !== undefined) {
    const geometry = source.geometry;
    const clipmap = geometry.clipmap;
    target.geometry = {
      ...(geometry.mode !== undefined ? { mode: geometry.mode } : {}),
      ...(clipmap !== undefined
        ? {
            clipmap: {
              ...clipmap,
              ...(clipmap.baseCellSize !== undefined
                ? {
                    baseCellSize: [
                      clipmap.baseCellSize[0],
                      clipmap.baseCellSize[1],
                    ],
                  }
                : {}),
            },
          }
        : {}),
    };
  }
  if (source.bounds !== undefined) {
    target.bounds = [
      source.bounds[0],
      source.bounds[1],
      source.bounds[2],
      source.bounds[3],
    ];
  }
  if (source.streaming !== undefined) {
    target.streaming = { ...source.streaming };
  }
  if (source.overlays !== undefined) {
    target.overlays = {
      ...source.overlays,
      ...(source.overlays.layers !== undefined
        ? {
            layers: source.overlays.layers.map((layer) => ({
              ...layer,
              image: {
                width: layer.image.width,
                height: layer.image.height,
                data: ownedOverlayData(layer.image.data),
              },
              ...(layer.extent !== undefined
                ? { extent: [...layer.extent] as typeof layer.extent }
                : {}),
              ...(layer.crsBounds !== undefined
                ? {
                    crsBounds: [...layer.crsBounds] as typeof layer.crsBounds,
                  }
                : {}),
              ...(layer.reveal !== undefined
                ? {
                    reveal: {
                      ...layer.reveal,
                      ...(layer.reveal.freshColor !== undefined
                        ? { freshColor: [...layer.reveal.freshColor] as [number, number, number] }
                        : {}),
                    },
                  }
                : {}),
            })),
          }
        : {}),
    };
  }
}

function normalizeTerrainHeightmapInput(
  terrain: TerrainHeightmapInput,
): TerrainHeightmapInput {
  const normalized: TerrainHeightmapInput = {
    width: terrain.width,
    height: terrain.height,
    heights: terrain.heights,
  };
  const colorRamp = normalizeTerrainColorRamp(terrain);
  if (colorRamp !== undefined) {
    normalized.colorRamp = colorRamp;
  }
  copyTerrainMetadata(terrain, normalized);
  return normalized;
}

function normalizeTerrainHeightmapSourceInput(
  terrain: TerrainHeightmapSourceInput,
): TerrainHeightmapSourceInput {
  const normalized: TerrainHeightmapSourceInput = {
    width: terrain.width,
    height: terrain.height,
    source: terrain.source,
  };
  if (terrain.byteOffset !== undefined) {
    normalized.byteOffset = terrain.byteOffset;
  }
  if (terrain.byteLength !== undefined) {
    normalized.byteLength = terrain.byteLength;
  }
  if (terrain.signal !== undefined) {
    normalized.signal = terrain.signal;
  }
  if (terrain.onProgress !== undefined) {
    normalized.onProgress = terrain.onProgress;
  }
  const colorRamp = normalizeTerrainColorRamp(terrain);
  if (colorRamp !== undefined) {
    normalized.colorRamp = colorRamp;
  }
  copyTerrainMetadata(terrain, normalized);
  return normalized;
}

function normalizeCameraInput(camera: CameraInput): CameraInput {
  return cloneCameraInput(camera);
}

function normalizeResizeInput(size: ResizeInput): ResizeInput {
  return {
    width: size.width,
    height: size.height,
    devicePixelRatio: size.devicePixelRatio,
  };
}

function normalizeCapabilities(
  capabilities: Forge3DRuntimeCapabilities,
): Forge3DRuntimeCapabilities {
  const normalized: Forge3DRuntimeCapabilities = {
    deviceState: capabilities.deviceState,
    maxTextureDimension2D: capabilities.maxTextureDimension2D,
    maxBufferSize: capabilities.maxBufferSize,
    surfaceFormat: capabilities.surfaceFormat,
  };
  if (capabilities.adapterInfo !== undefined) {
    normalized.adapterInfo = { ...capabilities.adapterInfo };
  }
  if (capabilities.isFallbackAdapter !== undefined) {
    normalized.isFallbackAdapter = capabilities.isFallbackAdapter === true;
  }
  if (capabilities.features !== undefined) {
    normalized.features = [...new Set(capabilities.features)].sort();
  }
  if (capabilities.limits !== undefined) {
    normalized.limits = { ...capabilities.limits };
  }
  if (capabilities.surfaceFormats !== undefined) {
    normalized.surfaceFormats = [
      ...new Set(capabilities.surfaceFormats),
    ].sort();
  }
  if (capabilities.preferredCanvasFormat !== undefined) {
    normalized.preferredCanvasFormat = capabilities.preferredCanvasFormat;
  }
  if (capabilities.timestampQuery !== undefined) {
    normalized.timestampQuery = capabilities.timestampQuery === true;
  }
  if (capabilities.maxSampledTexturesPerShaderStage !== undefined) {
    normalized.maxSampledTexturesPerShaderStage =
      capabilities.maxSampledTexturesPerShaderStage;
  }
  if (capabilities.maxStorageBuffersPerShaderStage !== undefined) {
    normalized.maxStorageBuffersPerShaderStage =
      capabilities.maxStorageBuffersPerShaderStage;
  }
  if (capabilities.terrainClipmap !== undefined) {
    normalized.terrainClipmap = capabilities.terrainClipmap === true;
  }
  if (capabilities.terrainStreaming !== undefined) {
    normalized.terrainStreaming = capabilities.terrainStreaming === true;
  }
  if (capabilities.terrainOverlays !== undefined) {
    normalized.terrainOverlays = capabilities.terrainOverlays === true;
  }
  if (capabilities.terrainVirtualTexture !== undefined) {
    normalized.terrainVirtualTexture =
      capabilities.terrainVirtualTexture === true;
  }
  return normalized;
}

export { Forge3DViewer } from "./viewer.js";
export {
  getRendererPreset,
  RendererConfig,
  rendererPresetNames,
} from "./renderer-config.js";
export {
  getLightPreset,
  LightCollection,
  lightPresetNames,
} from "./lighting.js";
export { MaterialCollection, resolveBrdfModel } from "./materials.js";
export {
  getTerrainMaterialDefaults,
  normalizeTerrainMaterial,
} from "./terrain-material.js";
export { Forge3DScene } from "./scene.js";
export { Forge3DSession } from "./session.js";
export { BorrowedWasmView } from "./ownership.js";
export { readByteSource, writeByteSink } from "./browser-io.js";
export {
  Forge3DMessageClient,
  Forge3DWebSocketAdapter,
  serveForge3DMessagePort,
} from "./message-protocol.js";
export { Forge3DWorkerPool, selectWorkerExecutionMode } from "./browser-resources.js";
export {
  TerrainDataset,
  createTerrainDatasetWorkerHandler,
  getTerrainColormap,
  getTerrainColormapLut,
} from "./terrain-dataset.js";
export {
  TextureSet,
  generateMeshTangents,
  extractGltfMaterialChannels,
  Ktx2Loader,
} from "./textures.js";
export { decodeRgbe, IblCache, ImageBasedLighting } from "./ibl.js";
export {
  MemoryByteCache,
  DigestCheckedByteCache,
  opfsByteStore,
  indexedDbByteStore,
  cacheStorageByteStore,
  OpfsByteCache,
  IndexedDbByteCache,
  CacheStorageByteCache,
  createPersistentByteCache,
} from "./byte-cache.js";
export type {
  PersistentByteStore,
  PersistentByteCacheAdapterOptions,
  PersistentByteCacheKind,
  CreatePersistentByteCacheOptions,
} from "./byte-cache.js";
export type {
  RangeFetchLike,
  RangeSchedulerOptions,
} from "./range-scheduler.js";
export { RangeScheduler } from "./range-scheduler.js";
export { CogDataset, createCogWorkerHandler } from "./cog.js";
export {
  ArrayHeightSource,
  FunctionHeightSource,
  CogHeightSource,
  TerrainStreamer,
  heightPyramidLodCount,
} from "./terrain-streaming.js";
export {
  decodeOverlayImage,
  getTerrainOverlayDefaults,
  isTerrainOverlayLayerVisible,
  normalizeTerrainOverlayReveal,
  normalizeTerrainOverlays,
  normalizeTerrainVirtualTexture,
  terrainOverlayVisibleLayers,
} from "./terrain-overlay.js";
export { CascadedShadowConfig, ShadowConfig } from "./shadows.js";
export {
  apertureToFStop,
  Camera,
  cameraDofParams,
  circleOfConfusion,
  composeTrs,
  depthOfFieldRange,
  fStopToAperture,
  hyperfocalDistance,
  invertMatrix,
  lookAt,
  lookAtTransform,
  makeCamera,
  mat4FromRows,
  mat4ToRows,
  multiplyMatrices,
  normalMatrix,
  orthographic,
  perspective,
  rotateX,
  rotateY,
  rotateZ,
  scale,
  scaleUniform,
  screenRay,
  screenToWorld,
  translate,
  viewProjection,
  worldToScreen,
} from "./camera.js";
export {
  CameraAnimation,
  CameraKeyframe,
  cameraStateEye,
  cameraStateToInput,
  cubicHermite,
  RenderConfig,
  RenderProgress,
} from "./camera-animation.js";
export {
  CameraController,
  cameraDirection,
  DEFAULT_CAMERA_KEY_BINDINGS,
  FlyController,
  replayCameraInput,
  yawPitchFromDirection,
} from "./camera-controllers.js";
export { OrbitController } from "./orbit-controller.js";
export {
  TERRAIN_CLEARANCE_TOLERANCE,
  TerrainClearance,
  TerrainOrbitRig,
  TerrainRailRig,
  TerrainRigSource,
  TerrainTargetFollowRig,
  terrainRigFromJSON,
  viewerOrbitRadius,
} from "./camera-rigs.js";
export { Forge3DWorkerRenderer, installForge3DWorkerHost } from "./worker-renderer.js";
export { Forge3DOffscreenRenderer } from "./offscreen-renderer.js";
export {
  createNotebookAdapter,
  defineForge3DElement,
} from "./display-adapters.js";
export {
  AOV_ID_BACKGROUND,
  AOV_ID_WATER_BASE,
  AOV_ID_SCENE_NODE_BASE,
  AOV_ID_TERRAIN,
  AOV_ID_VECTOR,
  AovFrame,
  aovObjectId,
  encodePng,
  EXR_MIME_TYPE,
  Frame,
  HdrFrame,
  readExr,
  writeExr,
} from "./frames.js";
export {
  atrousDenoise,
  compareImages,
  DenoiseSettings,
  hasUpwardConvergenceTrend,
  OfflineProgress,
  OfflineQualitySettings,
  renderOffline,
} from "./offline.js";
export {
  createDownloadFrameSink,
  createFrameStream,
  createMemoryFrameSink,
  createOpfsFrameSink,
  dumpFrameSequence,
  FrameDumper,
  frameTimestampUs,
  renderFrames,
  writeFrames,
} from "./frame-stream.js";
export { encodeVideo, muxEncodedVideo, probeVideoCodecs } from "./video.js";

async function w08WasmBridge(): Promise<WasmBridge> {
  return await selectedWasmBridge() as WasmBridge;
}

/**
 * W08 (A4/E7): generate the crack-free clipmap ring mesh for `config` at
 * `center` — `{positions (xz pairs), uvs, morphData, indices, ...}`.
 */
export async function generateClipmapMesh(
  config: TerrainClipmapInput,
  center: [number, number],
  terrainExtent: number,
): Promise<ClipmapMeshResult> {
  const bridge = await w08WasmBridge();
  if (bridge.generateClipmapMesh === undefined) {
    throw new Forge3DError(
      "UNSUPPORTED_FEATURE",
      "The Forge3D WASM bridge does not export the W08 terrain helpers",
    );
  }
  try {
    return bridge.generateClipmapMesh(config, center, terrainExtent);
  } catch (error) {
    throw Forge3DError.from(error);
  }
}

/**
 * W08 (A4/E7): triangle-count reduction percent of a clipmap mesh versus
 * the full-resolution grid covering the same extent.
 */
export async function calculateTriangleReduction(
  full: number,
  clipmap: number,
): Promise<number> {
  const bridge = await w08WasmBridge();
  if (bridge.calculateTriangleReduction === undefined) {
    throw new Forge3DError(
      "UNSUPPORTED_FEATURE",
      "The Forge3D WASM bridge does not export the W08 terrain helpers",
    );
  }
  try {
    return bridge.calculateTriangleReduction(full, clipmap);
  } catch (error) {
    throw Forge3DError.from(error);
  }
}

/**
 * W08 (E4/E7): CPU reference LOD selection — the expected result of the
 * GPU `clipmap_lod_select` pass for the same tiles and camera.
 */
export async function selectLodTilesReference(
  input: LodSelectReferenceInput,
): Promise<LodSelectReferenceResult> {
  const bridge = await w08WasmBridge();
  if (bridge.selectLodTilesReference === undefined) {
    throw new Forge3DError(
      "UNSUPPORTED_FEATURE",
      "The Forge3D WASM bridge does not export the W08 terrain helpers",
    );
  }
  try {
    return bridge.selectLodTilesReference(input);
  } catch (error) {
    throw Forge3DError.from(error);
  }
}

/**
 * W08 (E6): evaluate `material.virtualTexture` settings against the
 * supported feature table — the same report a failed terrain commit
 * attaches to `details`.
 */
export async function validateTerrainVtSupport(
  settings: TerrainVirtualTextureInput,
): Promise<TerrainVtSupportReport> {
  const bridge = await w08WasmBridge();
  if (bridge.validateTerrainVtSupport === undefined) {
    throw new Forge3DError(
      "UNSUPPORTED_FEATURE",
      "The Forge3D WASM bridge does not export the W08 terrain helpers",
    );
  }
  try {
    return bridge.validateTerrainVtSupport(settings);
  } catch (error) {
    throw Forge3DError.from(error);
  }
}



export { generateDensityVolume } from "./density-volume.js";
export type { DensityVolumePresetInput, DensityVolumeGenerationOptions } from "./density-volume.js";

export { FontAtlas, FontFallbackRange, TypographySettings } from './typography.js';
export type { FontSource, FontAtlasOptions } from './typography.js';
export { LabelLayer, LabelManager, LabelStyle, LabelFlags } from './labels.js';
export type { LabelRenderOptions, LabelPlacementReport } from './labels.js';
export { LabelPlan, KeepoutRegion, PriorityClass, LABEL_REJECTION_REASONS } from './label-plan.js';
export type * from './label-types.js';

export { LabelCollisionIndex, declutterLabels } from './label-declutter.js';
export type { LabelDeclutterCandidate, LabelDeclutterConfig, LabelDeclutterResult } from './label-declutter.js';

export {LabelFeatureSource} from './label-features.js';
export type {LabelFeature,LabelFeatureOptions} from './label-features.js';

export { CrsTransformer, crsToEpsg, crsFromRasterMetadata, crsFromGeoJson, projAvailable } from './crs.js';
export type * from './crs-types.js';
export { DatasetRegistry, DATASET_BASE_URL, decodeDatasetNpy } from './datasets.js';
export type * from './dataset-types.js';
export { reprojectVectorLayer, reprojectLabelFeatures } from './crs-layers.js';
export type { GeospatialVectorLayerInput, CrsLayerTarget } from './crs-layers.js';
export type * from './pointcloud-types.js';
export { PointBuffer, pointDataBytes, transferPointData } from './pointcloud-buffer.js';
export { OctreeKey, PointCloudTraverser, computePointSse } from './pointcloud-octree.js';
export { CopcDataset, parseCopcHierarchy } from './copc.js';
export type { CopcInfo, CopcHierarchyEntry } from './copc.js';
export { EptDataset, parseEptBinary } from './ept.js';
export type { EptInfo, EptDimension } from './ept.js';
export { LazDataset, openCopc, openEpt, openLaz, openPointCloud, createPointCloudWorkerHandler } from './pointcloud.js';
export type { PointCloudWorkerRequest } from './pointcloud.js';
export { decodeLaz, decodeLazChunk } from './laz-decoder.js';
export { parseLasHeader, parseLasRecords } from './pointcloud-las.js';
export type { LasHeader } from './pointcloud-las.js';
export { PointCloudLayer, AdaptivePointBudget, reprojectPointData } from './pointcloud-layer.js';
export type { PointCloudLayerOptions, AdaptivePointBudgetOptions } from './pointcloud-layer.js';
export { PointCloudRenderer } from './pointcloud-renderer.js';
export type { PointRendererOptions, PointPickResult } from './pointcloud-renderer.js';
export { Tileset, TilesetTraverser, loadTileset, computeTileSse } from './tiles3d.js';
export type * from './tiles3d.js';
export { TileBoundingVolume, wgs84ToEcef } from './tiles3d-bounds.js';
export type { TileBoundsInput } from './tiles3d-bounds.js';
export { decodeB3dm, decodePnts } from './tiles3d-content.js';
export type { B3dmContent, PntsContent } from './tiles3d-content.js';
export { Tiles3dLayer } from './tiles3d-layer.js';
export type { TilePayload, LoadedTile, Tiles3dLayerOptions } from './tiles3d-layer.js';

export type * from "./trace-types.js";
export { BvhHandle, buildBvh, refitBvh } from "./bvh.js";
export { buildBvhGpu, refitBvhGpu } from "./bvh-gpu.js";
export { SdfPrimitive, SdfPrimitiveType, SdfScene, SdfSceneBuilder, CsgOperation, createSphere, createBox, evaluateCsg } from "./sdf.js";
export type { SdfEvaluation, SdfNode, SdfSnapshot } from "./sdf.js";
export { PathTracer, createPathTracer } from "./path-tracer.js";
export { traceRaysGpu, evaluateSdfGpu } from "./trace-compute.js";
export { AliasTable, RestirDI, OnlineGuidingGrid, hgPhase, sampleHg, normalizeRestirConfig } from "./trace-sampling.js";
export type { RestirConfig, TraceReservoir } from "./trace-sampling.js";
export { buildBvhWasm, evaluateSdfWasm, createTraceWorkerHandler } from "./trace-worker.js";

export type { TraceWorkerHits, TraceWorkerDistances } from "./trace-worker.js";

export { iterTraceTiles, encodeTraceAovs } from "./trace-output.js";
export type { TraceTile } from "./trace-output.js";

export { LicenseManager, LicenseError, licenseManager, configureLicenseIssuer, setLicenseKey, getLicenseInfo, requirePro, requiresPro, LICENSE_PUBLIC_KEY_HEX, LICENSE_GRACE_DAYS, PRO_FEATURES } from './license.js';
export type { LicenseInfo, LicenseStatus, LicenseManagerOptions } from './license.js';
export { imageArrayToRgba, imageArrayToImageData, displayImageArray, arrayToPng, pngToArray, MAX_IMAGE_PIXELS } from './image-array.js';
export type { ImageArray } from './image-array.js';
export { decodePng } from './png-decode.js';
export { BENCHMARK_SCHEMA_VERSION, benchmarkStatistics, benchmarkEnvironment, runBenchmark, runBenchmarkSuite } from './benchmark.js';
export type { BenchmarkOperation, BenchmarkTarget, BenchmarkOptions, BenchmarkBudget, BenchmarkStatistics, BenchmarkEnvironment, BenchmarkResult } from './benchmark.js';
