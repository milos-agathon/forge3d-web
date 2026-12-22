import { afterEach, expect, it, vi } from "vitest";
import { present, readWhenReady } from "../../examples/object-pipelines.js";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("rechecks display after each new key set and never submits a duplicate", async () => {
  const events: string[] = [];
  let generation = 0;
  const target = {
    render() { events.push("render"); return generation === 2; },
    prepareObjectPipelines() {
      return { ready: Promise.resolve().then(() => events.push("ready" + ++generation)) };
    },
  };
  await present(target);
  expect(events).toEqual(["render", "ready1", "render", "ready2", "render"]);
});

it("retries only pending reads, including synchronous offline begin errors", async () => {
  const pending = { details: { reason: "pending" } };
  const prepareObjectPipelines = vi.fn(() => ({ ready: Promise.resolve() }));
  const read = vi.fn().mockRejectedValueOnce(pending)
    .mockImplementationOnce(() => { throw pending; }).mockResolvedValueOnce(42);
  expect(await readWhenReady({ prepareObjectPipelines }, read)).toBe(42);
  expect(prepareObjectPipelines).toHaveBeenCalledTimes(2);
  for (const reason of ["failed", "capture_in_flight", "offline_accumulation", "missing_during_encoding", undefined]) {
    const error = { code: "INVALID_INPUT", message: "Object pipelines pending", details: { reason } };
    await expect(readWhenReady({ prepareObjectPipelines }, () => Promise.reject(error))).rejects.toBe(error);
  }
  expect(prepareObjectPipelines).toHaveBeenCalledTimes(2);
});

it("propagates readiness rejection without another render", async () => {
  const failure = Error("compiler");
  const render = vi.fn(() => false);
  await expect(present({ render, prepareObjectPipelines: () => ({ ready: Promise.reject(failure) }) })).rejects.toBe(failure);
  expect(render).toHaveBeenCalledOnce();
});

it("yields to browser frames for sessions, workers and viewers without a readiness handle", async () => {
  const raf = vi.fn((resolve: () => void) => queueMicrotask(resolve));
  vi.stubGlobal("requestAnimationFrame", raf);
  await present({ render: vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true) });
  await present({ render: vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true) });
  expect(await readWhenReady({}, vi.fn().mockRejectedValueOnce({ details: { reason: "pending" } }).mockResolvedValueOnce("png"))).toBe("png");
  expect(raf).toHaveBeenCalledTimes(3);
});

it("bounds both stalled and repeatedly resolved preparations", async () => {
  vi.useFakeTimers();
  const render = () => false;
  const stalled = present({ render, prepareObjectPipelines: () => ({ ready: new Promise(() => {}) }) });
  const result = expect(stalled).rejects.toThrow(/pipeline/i);
  await vi.runAllTimersAsync();
  await result;
  await expect(present({ render, prepareObjectPipelines: () => ({ ready: Promise.resolve() }) })).rejects.toThrow(/pipeline/i);
  expect(vi.getTimerCount()).toBe(0);
});
