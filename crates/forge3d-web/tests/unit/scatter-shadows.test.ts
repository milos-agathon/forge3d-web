import { expect, it } from "vitest";
import { generatePrimitive } from "../../src-ts/geometry.js";
import { MeshLayer } from "../../src-ts/mesh.js";
import { Forge3DScene } from "../../src-ts/scene.js";
import { makeScatterTransform, TerrainScatterBatch } from "../../src-ts/terrain-scatter.js";

it("retains the optional scatter caster flag across mesh and scene snapshots", () => {
  const mesh = generatePrimitive("box");
  const layer = new MeshLayer(mesh, { castsShadow: true });
  const caster = layer.toBatch().snapshot();
  const legacy = new TerrainScatterBatch({ levels: [{ mesh }], transforms: makeScatterTransform([0, 0, 0]) }).snapshot();
  const scene = Forge3DScene.create();
  scene.setScatterBatches([caster, { ...caster, castsShadow: false }, legacy]);
  const copy = scene.copy();
  expect(copy.getScatterBatches().map(batch => batch.castsShadow)).toEqual([true, false, undefined]);
  expect(() => new MeshLayer(mesh, { castsShadow: "true" as unknown as boolean }))
    .toThrow("castsShadow must be boolean");
  copy.dispose();
  scene.dispose();
  layer.dispose();
});
