import { expect, it, vi } from "vitest";
import { Forge3DRuntime } from "../../src-ts/index.js";

function facade(prepareObjectPipelines: () => unknown) {
  const render = vi.fn(() => false);
  const runtime = Reflect.construct(Forge3DRuntime, [{
    width: 10, height: 10, clearColor: () => [0, 0, 0, 1],
    getCapabilities: () => ({ deviceState: "ready" }), prepareObjectPipelines, render,
  }]) as Forge3DRuntime;
  return { runtime, render };
}

it("forwards the shared generation and declines pending submissions synchronously", () => {
  const job = { generation: 4, pending: 2, ready: new Promise(() => {}) };
  const { runtime, render } = facade(() => job);
  expect(runtime.prepareObjectPipelines()).toBe(job);
  expect(runtime.prepareObjectPipelines().ready).toBe(job.ready);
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
