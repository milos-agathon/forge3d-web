import { expect, skipRenderAssertionsWhenProbing, test } from "../browser/webgpu-fixture";

test("submitted GPU picking, independent compilation and scoped failures", async ({ page, webgpuAvailability }) => {
  test.setTimeout(90_000);
  skipRenderAssertionsWhenProbing(webgpuAvailability);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/examples/test-clear.html");
  const results = await page.evaluate(async () => {
    const load = (url: string) => import(url);
    const { testObjectPicking } = await load("/tests/browser/object-picking.mjs");
    return testObjectPicking(await load("/dist/index.js"));
  });
  console.log(JSON.stringify(results));
  expect(results.length).toBeGreaterThanOrEqual(12);
  expect(errors).toEqual([]);
});
