// Generated from complete runtime source/build inputs and W00 codec pins.
import type { CodecDescriptor } from './codec-types.js';
export const CODEC_CATALOG: readonly CodecDescriptor[] = [
  {
    "id": "geotiff",
    "format": "tiff",
    "owner": "W08",
    "revision": "949450ec7d69789f6901ba252c84ce13e72a1315ad3430c269e1e3d5abedf7a9",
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
    "revision": "6c5b3a579ade6ee1e47e38e971f73e0117d86bef9d1360ee472674e2cb341d22",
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
    "revision": "eb60e1b0659365c9cf06bba0e307c8e8133c1df487dc32a54d4e66e50ce717ee",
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
    "revision": "4454b4ae0cb6a1b7b6333bbe77d4b21b06f4b9088e2851030a1eea5600657fbf",
    "dependencies": []
  },
  {
    "id": "exr-wasm",
    "format": "exr",
    "owner": "W06",
    "revision": "1480d79edbd5c80e57c434a22b65a2cc3fb484290092f0aac2eeaa7b825fc5e2",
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
    "revision": "4454b4ae0cb6a1b7b6333bbe77d4b21b06f4b9088e2851030a1eea5600657fbf",
    "dependencies": []
  },
  {
    "id": "mapbox-glyph-pbf",
    "format": "glyph-pbf",
    "owner": "W13/W19",
    "revision": "4454b4ae0cb6a1b7b6333bbe77d4b21b06f4b9088e2851030a1eea5600657fbf",
    "dependencies": []
  }
];
export const DENOISER_REVISION = '387127ddb352a047745b5b371ceb54d281ad1879e207ddb2cedeaa3eab65b2dc';
