// Rust embeds the working-tree bytes verbatim. Check before cargo even on
// incremental builds, including inline shader sources and untracked inputs.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const inputs = new Set();
function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { scan(path); continue; }
    if (!/\.(rs|wgsl|ts)$/.test(path)) continue;
    inputs.add(path);
    if (!path.endsWith(".rs")) continue;
    const source = readFileSync(path, "utf8").replace(/^\s*\/\/.*$/gm, "");
    for (const match of source.matchAll(/\binclude_(?:str|bytes|wgsl)\s*!\s*[([{]\s*/g)) {
      const arg = source.slice(match.index + match[0].length);
      // wgpu forwards tokens in macro definitions. Check the call site.
      if (arg.startsWith("$(") && path.endsWith(join("wgpu", "src", "macros", "mod.rs"))) continue;
      const literal = /^"([^"\\]+)"\s*,?\s*[)\]}]/.exec(arg);
      if (!literal) throw Error("Cannot verify embedded path in " + path + ": " + arg.slice(0, 80));
      inputs.add(resolve(dirname(path), literal[1]));
    }
  }
}
for (const dir of ["crates/forge3d-core/src", "crates/forge3d-web/src", "crates/forge3d-web/src-ts", "vendor/wgpu/src"]) {
  scan(join(root, dir));
}
const bad = [...inputs].filter(path => readFileSync(path).includes("\r\n"));
if (bad.length) throw Error("CRLF in runtime inputs. Check out with LF before building:\n" +
  bad.map(path => relative(root, path)).join("\n"));
console.log("Verified LF in " + inputs.size + " runtime inputs");
