// Generated from complete runtime source/build inputs and W00 codec pins.
import type { CodecDescriptor } from './codec-types.js';
export const CODEC_CATALOG: readonly CodecDescriptor[] = [
  {
    "id": "geotiff",
    "format": "tiff",
    "owner": "W08",
    "revision": "ee31cd5189ea70e21c8461f0dfaf3d02c47710629079f1c75d4ab026e9738336",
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
    "revision": "958ceded20f9652a0ae831b23f77f4f6945e2929c95e8189fd2bcb7fb6f1348d",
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
    "revision": "22da402abc1727af16f1ab4e1dd01f780b04a79a90c637e6270eed20bd843531",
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
    "revision": "bf9a7a662fee6bc3702647b6cea4038d5616b5e7c4600d3e9b5d2c8f68afd07f",
    "dependencies": []
  },
  {
    "id": "exr-wasm",
    "format": "exr",
    "owner": "W06",
    "revision": "24ae7d6193cfc059f45a0dfb95079c6ed1c4eb17be05383f00a96d0dfab06514",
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
    "revision": "bf9a7a662fee6bc3702647b6cea4038d5616b5e7c4600d3e9b5d2c8f68afd07f",
    "dependencies": []
  },
  {
    "id": "mapbox-glyph-pbf",
    "format": "glyph-pbf",
    "owner": "W13/W19",
    "revision": "bf9a7a662fee6bc3702647b6cea4038d5616b5e7c4600d3e9b5d2c8f68afd07f",
    "dependencies": []
  }
];
export const DENOISER_REVISION = '5d8e447a2e0b86b00a87c2fa087c25a16c35878f9a60528a319c9efa835fc228';
