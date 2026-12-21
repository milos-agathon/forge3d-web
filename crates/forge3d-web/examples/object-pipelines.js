/** These fixtures own the target exclusively. Keep its scene and camera fixed
 * until the operation completes, including across changes to the key set. */
async function withObjectPipelines(target, operation, presenting) {
  const deadline = performance.now() + 30_000;
  const timeout = () => new Error("Object pipelines did not become ready within the retry budget");
  // Only runtime exposes readiness. Sessions and worker renderers report
  // submission instead, and viewers expose pending through screenshot().
  const prepare = target.prepareObjectPipelines?.bind(target);
  for (let attempt = 0; attempt < (prepare ? 16 : 4096); attempt++) {
    try {
      const result = await operation();
      if (!presenting || result === true) return result;
      if (result !== false) throw new Error("Expected a boolean render result");
    } catch (error) {
      if (error?.details?.reason !== "pending") throw error;
    }

    const remaining = deadline - performance.now();
    if (remaining <= 0) throw timeout();
    const ready = prepare ? prepare().ready : new Promise(resolve => requestAnimationFrame(resolve));
    let timer;
    try {
      await Promise.race([
        ready,
        new Promise((_, reject) => { timer = setTimeout(() => reject(timeout()), remaining); }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  throw timeout();
}

export function present(target) {
  return withObjectPipelines(target, () => target.render(), true);
}

export function readWhenReady(target, read) {
  return withObjectPipelines(target, read, false);
}
