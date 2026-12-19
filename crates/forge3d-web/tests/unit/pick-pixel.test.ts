import { expect, it, vi } from "vitest";
import { Forge3DRuntime } from "../../src-ts/index.js";

function fixture(ids: number[], depths: number[]) {
  const values = new Uint32Array(8);
  values.set(ids);
  new Float32Array(values.buffer, 16).set(depths);
  const native = {
    width: 10, height: 10, clearColor: () => [0,0,0,1],
    getCapabilities: () => ({ deviceState: "ready" }), enableObjectPicking() {},
    render: vi.fn(() => true), resize() {}, dispose() {},
    preparePickPipelines: vi.fn(() => ({ generation: 1, pending: 0, ready: Promise.resolve() })),
    pickPixel: vi.fn(async () => values)
  };
  const runtime = Reflect.construct(Forge3DRuntime, [native]) as Forge3DRuntime;
  runtime.enableObjectPicking();
  runtime.render();
  return { runtime, native, token: runtime.submittedFrame! };
}

it.each([
  [[0,0,0,0], [1,1,1,1], undefined],
  [[1,1,42,1], [.8,.8,.2,.8], 42],
  [[1,1,42,1], [.2000003,.2000003,.2,.2000003], 1],
  [[1,1,42,1], [.2000006,.2000006,.2,.2000006], 42],
  [[17,42,42,17], [.5,.4,.4,.5], 42],
  [[42,17,17,42], [.4,.4,.4,.4], 17]
] as const)("resolves coverage and the 24-bit tie window %j %j", async (ids, depths, expected) => {
  const { runtime, native, token } = fixture([...ids], [...depths]);
  expect((await runtime.pickPixel(token,4,5))?.id).toBe(expected);
  expect(native.pickPixel).toHaveBeenCalledExactlyOnceWith(4,5);
});

it("rejects foreign, superseded, declined and out-of-bounds requests without GPU work", async () => {
  const { runtime, native, token } = fixture([],[]);
  await expect(runtime.pickPixel(fixture([],[]).token,0,0)).rejects.toThrow(/Stale/);
  await expect(runtime.pickPixel(token,10,0)).rejects.toThrow(/outside/);
  runtime.render();
  await expect(runtime.pickPixel(token,0,0)).rejects.toThrow(/Stale/);
  const newer = runtime.submittedFrame!;
  native.render.mockReturnValue(false);
  runtime.render();
  await expect(runtime.pickPixel(newer,0,0)).rejects.toThrow(/Stale/);
  expect(native.pickPixel).not.toHaveBeenCalled();
});

it("rejects both active and waiting reads when resize is queued", async () => {
  const { runtime, native, token } = fixture([1],[.5]);
  const reads = [runtime.pickPixel(token,1,2),runtime.pickPixel(token,2,3)];
  runtime.resize({width:8,height:8,devicePixelRatio:1});
  expect(runtime.submittedFrame).toBe(token);
  await Promise.all([
    expect(reads[0]).rejects.toMatchObject({ details: { reason: "stale_frame" } }),
    expect(reads[1]).rejects.toMatchObject({ details: { reason: "stale_frame" } }),
  ]);
  expect(runtime.submittedFrame).toBeUndefined();
  expect(native.pickPixel).toHaveBeenCalledOnce();
});

it("defers preparation across an active pick and waits for the native job", async () => {
  const { runtime, native, token } = fixture([1],[.5]);
  let finish!: () => void;
  const ready = new Promise<void>(resolve => { finish = resolve; });
  native.preparePickPipelines.mockReturnValue({ generation: 2, pending: 1, ready });
  const first = runtime.pickPixel(token,1,2);
  const preparation = runtime.preparePickPipelines();
  expect(preparation).toMatchObject({ generation: -1, pending: 1 });
  expect(native.preparePickPipelines).not.toHaveBeenCalled();
  let done = false;
  void preparation.ready.then(() => { done = true; });
  await first;
  expect(native.preparePickPipelines).toHaveBeenCalledOnce();
  expect(done).toBe(false);
  finish();
  await preparation.ready;
  expect(done).toBe(true);
});

it("rejects a mutation queued between native read completion and capture cleanup", async () => {
  const { runtime, token } = fixture([1],[.5]);
  const pick = runtime.pickPixel(token,1,2);
  await Promise.resolve();
  runtime.resize({width:8,height:8,devicePixelRatio:1});
  expect(runtime.submittedFrame).toBe(token);
  await expect(pick).rejects.toMatchObject({ details: { reason: "stale_frame" } });
});
