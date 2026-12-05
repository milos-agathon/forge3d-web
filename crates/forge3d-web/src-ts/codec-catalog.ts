// Generated from complete runtime source/build inputs and W00 codec pins.
import type { CodecDescriptor } from './codec-types.js';
export const CODEC_CATALOG: readonly CodecDescriptor[] = [
  {
    "id": "geotiff",
    "format": "tiff",
    "owner": "W08",
    "revision": "6f2a7493f8200b10ff8750b31a8f7935693478334a5dba6cc05598ea2242281a",
    "dependencies": [
      {
        "id": "geotiff",
        "version": "3.0.5",
        "sha256": "9b3628c4fd2357cddef76a511fc4df3c054ad3a2a9393a0d79797a052f888355"
      }
    ]
  },
  {
    "id": "laz-perf",
    "format": "laz",
    "owner": "W16",
    "revision": "20b38503f54e0ae1090067929120d2b6e6e92a21baeee999430a9b2d39a68ec5",
    "dependencies": [
      {
        "id": "laz-perf",
        "version": "0.0.7",
        "sha256": "7585aa5e425443c639a2580548ebb8c3eed3124bacd7eebbf3ab0fbde2d8e0c4"
      }
    ]
  },
  {
    "id": "ktx2-basis",
    "format": "ktx2",
    "owner": "W04",
    "revision": "bb7e4a7201db324b1a059ea8d7b257b36f9c3d2288b3016181d6f485a0a22749",
    "dependencies": [
      {
        "id": "ktx-parse",
        "version": "1.1.0",
        "sha256": "9d4303bbd807faa4e0455f8115f6d75cee7036ec9d5160b6911363074d3ee003"
      },
      {
        "id": "basis-universal",
        "version": "2.0.3",
        "sha256": "eb9ac9ec933524b3c97720368b5cb423fa8767bfc409029d4864063e0d078bec"
      }
    ]
  },
  {
    "id": "radiance-rgbe",
    "format": "hdr",
    "owner": "W04/W15",
    "revision": "2f685fea54243ea1060eaf81cd5e5b25e768b7ca6bf9daa97a350f5f8de1bc79",
    "dependencies": []
  },
  {
    "id": "exr-wasm",
    "format": "exr",
    "owner": "W06",
    "revision": "17ec6eb1241bf3c2d85ef52a79537d33b0632fe05c2fe2e8deef10864be00181",
    "dependencies": [
      {
        "id": "exr",
        "version": "1.74.2",
        "sha256": "711fe42c9964295e01ee3fba3f9fe0e1d24b98886950d68efe81b1c76e21adf3"
      }
    ]
  },
  {
    "id": "gltf2",
    "format": "glb",
    "owner": "W15",
    "revision": "2f685fea54243ea1060eaf81cd5e5b25e768b7ca6bf9daa97a350f5f8de1bc79",
    "dependencies": []
  },
  {
    "id": "mapbox-glyph-pbf",
    "format": "glyph-pbf",
    "owner": "W13/W19",
    "revision": "2f685fea54243ea1060eaf81cd5e5b25e768b7ca6bf9daa97a350f5f8de1bc79",
    "dependencies": []
  }
];
export const DENOISER_REVISION = '74c45f60df4e44df9b326d1b95b981943c1ba1d6af5fa1e3a3a48a1aab004152';
