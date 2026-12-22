import { afterEach, describe, expect, it, vi } from "vitest";
import { Forge3DRuntime, Forge3DScene, Forge3DError } from "../../src-ts/index.js";
import { renderMapFrame } from "../../src-ts/map-render.js";
import * as internals from "../../src-ts/runtime-internals.js";
import { deferred } from "./deferred.js";

function coldFrame(canvas = false) {
  vi.useFakeTimers();
  vi.stubGlobal("OffscreenCanvas", class {});
  const controller = new AbortController();
  const gate = deferred<void>();
  const pixels = new Uint8Array(4);
  const scene = Forge3DScene.create();
  const runtime = {
    setCamera: vi.fn(), setScene: vi.fn(), dispose: vi.fn(),
    prepareObjectPipelines: vi.fn(() => ({ generation: 1, pending: 1, ready: gate.promise })),
    render: vi.fn(() => true),
    getMemoryReport: () => ({ currentBytes: 0 }),
    getRenderStats: () => ({ drawCalls: 1 }),
    capture: async () => ({ aovFrame: { depth: () => Float32Array.of(0) } }),
    readRgba: async () => pixels,
  };
  const read = vi.fn(async () => ({ rgba: pixels, coverage: Uint8Array.of(1) }));
  internals.registerRuntimeInternals(runtime, {
    readMapFrame: read, setDeviceLostHandler() {}, simulateDeviceLossForTests() {},
  });
  const owner = runtime as unknown as Forge3DRuntime;
  vi.spyOn(internals, "createMapRuntime").mockResolvedValue(owner);
  vi.spyOn(Forge3DRuntime, "create").mockResolvedValue(owner);
  const result = renderMapFrame({
    crs: "LOCAL", output: { width: 1, height: 1 },
    camera: { position: [0, 0, 5], target: [0, 0, 0], up: [0, 1, 0], fovYDegrees: 45, near: .1, far: 100 },
  }, {
    scene, points: [], diagnostics: [], plans: {}, layerObjects: {}, fontBytes: 0, cpuBytes: 0, dispose() {},
  }, canvas ? { canvas: {} as HTMLCanvasElement } : {}, controller.signal, () => {}).finally(() => scene.dispose());
  return { runtime, controller, result, read, gate };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("MapScene private object pipelines", () => {
  it.each([false, true])("waits after setup and before drawing (canvas %s)", async canvas => {
    const { runtime, result, read, gate } = coldFrame(canvas);
    await vi.advanceTimersByTimeAsync(0);
    expect(runtime.setScene).toHaveBeenCalledBefore(runtime.prepareObjectPipelines);
    expect(runtime.render).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
    gate.resolve();
    expect((await result).metrics.coveragePixels).toBe(1);
    expect(runtime.render).toHaveBeenCalledTimes(canvas ? 1 : 0);
    expect(read).toHaveBeenCalledTimes(canvas ? 0 : 1);
    expect(runtime.dispose).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["failed", "cancel", "timeout"])("releases a cold frame on %s without drawing", async mode => {
    const { runtime, result, read, controller, gate } = coldFrame();
    await vi.advanceTimersByTimeAsync(0);
    expect(runtime.prepareObjectPipelines).toHaveBeenCalledOnce();
    const failure = new Forge3DError("SHADER_COMPILATION_FAILED", "compiler", { reason: "failed" });
    const check = mode === "failed" ? expect(result).rejects.toBe(failure)
      : expect(result).rejects.toMatchObject(mode === "cancel" ? { code: "REQUEST_CANCELLED" }
        : { code: "SHADER_COMPILATION_FAILED", details: { reason: "timeout" } });
    if (mode === "cancel") controller.abort();
    else if (mode === "failed") gate.reject(failure);
    else await vi.advanceTimersByTimeAsync(30_000);
    await check;
    expect(vi.getTimerCount()).toBe(0);
    gate.reject(failure);
    expect(runtime.dispose).toHaveBeenCalledOnce();
    expect(runtime.render).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  });
});
