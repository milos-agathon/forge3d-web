// Generated from complete runtime source/build inputs and W00 codec pins.
import type { CodecDescriptor } from './codec-types.js';
export const CODEC_CATALOG: readonly CodecDescriptor[] = [
  {
    "id": "geotiff",
    "format": "tiff",
    "owner": "W08",
    "revision": "b0ba883b5d932a0babfa65381b452527ae6017c6f141102c5a114bf49e53c5ba",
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
    "revision": "67c41658223eb4666bf11d786db937068e56a72a7c2e4fe065e61cd165f11f6a",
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
    "revision": "1b362f60d41bd8aac1f3927d807ec97d4af19d5cdc4acbc7d7e03785b6468c37",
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
    "revision": "4ce23ba2cdea3cc2bbf06eda4704bd13ee60cc6c2d40eb7cbd665c1aa13af8c8",
    "dependencies": []
  },
  {
    "id": "exr-wasm",
    "format": "exr",
    "owner": "W06",
    "revision": "2b62dd82dc60b5b36028200b6ca31d27252adb469ef1a69ff7dfc0a62fc04272",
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
    "revision": "4ce23ba2cdea3cc2bbf06eda4704bd13ee60cc6c2d40eb7cbd665c1aa13af8c8",
    "dependencies": []
  },
  {
    "id": "mapbox-glyph-pbf",
    "format": "glyph-pbf",
    "owner": "W13/W19",
    "revision": "4ce23ba2cdea3cc2bbf06eda4704bd13ee60cc6c2d40eb7cbd665c1aa13af8c8",
    "dependencies": []
  }
];
export const DENOISER_REVISION = '93d6b3bd5f216ec6cd588a9e61461ac210c5cde5b078e60d08a3e4d9e93277c6';
