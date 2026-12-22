import { expect, it, vi } from "vitest";
import { Forge3DError, Forge3DRuntime } from "../../src-ts/index.js";

function facade(prepareObjectPipelines: () => unknown) {
  const render = vi.fn(() => false);
  const runtime = Reflect.construct(Forge3DRuntime, [{
    width: 10, height: 10, clearColor: () => [0, 0, 0, 1],
    getCapabilities: () => ({ deviceState: "ready" }), prepareObjectPipelines, render,
    readRgba: async () => { throw { code: "INVALID_INPUT", message: "opaque", details: { reason: "pending" } }; },
    screenshot: async () => new Blob(), beginOffline: () => {}, endOffline: () => {},
  }]) as Forge3DRuntime;
  return { runtime, render };
}

it("forwards the shared generation and declines pending submissions synchronously", () => {
  const job = { generation: 4, pending: 2, ready: new Promise(() => {}) };
  const { runtime, render } = facade(() => job);
  expect(runtime.prepareObjectPipelines()).toMatchObject({ generation: 4, pending: 2 });
  expect(render).not.toHaveBeenCalled();
  expect(runtime.render()).toBe(false);
  expect(render).toHaveBeenCalledOnce();
});

it("propagates compiler rejection without a synchronous retry", async () => {
  const { runtime, render } = facade(() => ({
    generation: 5, pending: 1, ready: Promise.reject(new Error("invalid pipeline")),
  }));
  await expect(runtime.prepareObjectPipelines().ready).rejects.toThrow("invalid pipeline");
  expect(render).not.toHaveBeenCalled();
});

it.each(["capture_in_flight", "offline_accumulation"])("allows preparation again after %s", async reason => {
  const prepare = vi.fn(() => ({ generation: 1, pending: 0, ready: Promise.resolve() }));
  const { runtime } = facade(prepare);
  const capture = reason === "capture_in_flight" ? runtime.screenshot() : undefined;
  if (!capture) runtime.beginOfflineAccumulation();
  const blocked = { code: "INVALID_INPUT", details: { reason } };
  expect(() => runtime.prepareObjectPipelines()).toThrow(expect.objectContaining(blocked));
  expect(prepare).not.toHaveBeenCalled();
  if (capture) await capture;
  else {
    await expect(runtime.readRgba()).rejects.toMatchObject(blocked);
    runtime.endOfflineAccumulation();
  }
  await runtime.prepareObjectPipelines().ready;
  expect(prepare).toHaveBeenCalledOnce();
});

it("preserves the pending reason on readback", async () => {
  const { runtime } = facade(vi.fn());
  await expect(runtime.readRgba()).rejects.toMatchObject({
    code: "INVALID_INPUT", details: { reason: "pending" },
  });
});

it("normalizes synchronous preparation errors", () => {
  const { runtime } = facade(() => { throw new Error("wasm borrow"); });
  expect(() => runtime.prepareObjectPipelines()).toThrow(Forge3DError);
});

it("normalizes rejected readiness", async () => {
  const { runtime } = facade(() => ({
    generation: 1, pending: 1, ready: Promise.reject(new Error("compiler")),
  }));
  const ready = runtime.prepareObjectPipelines().ready;
  await expect(ready).rejects.toBeInstanceOf(Forge3DError);
  await expect(ready).rejects.toMatchObject({ details: { reason: "failed" } });
});
