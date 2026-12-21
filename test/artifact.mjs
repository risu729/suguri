import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { Miniflare } from "miniflare";

// cf writes the Build Output under a version directory (v0 before cf 1.0.0-rc.0, v1
// since). Read the newest one present, so a stale older directory is ignored.
const root = ".cloudflare/output";
const [version] = (await readdir(root))
  .filter((name) => /^v\d+$/.test(name))
  .toSorted((a, b) => Number(b.slice(1)) - Number(a.slice(1)));
assert.ok(version, `No Build Output version directory in ${root}.`);
const output = `${root}/${version}/workers/default`;
const config = JSON.parse(await readFile(`${output}/worker.config.json`, "utf8"));
config.manifest = {
  mainModule: "index.js",
  modules: {
    "index.js": { type: "esm", contents: await readFile(`${output}/bundle/index.js`, "utf8") },
  },
};
const runtime = new Miniflare({ workers: [{ config }] });
try {
  const response = await runtime.dispatchFetch("https://example.invalid/health");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    service: "suguri",
    status: "implemented",
    productionVerified: false,
  });
  const callback = await runtime.dispatchFetch("https://example.invalid/websub", {
    method: "POST",
    body: "synthetic notification",
  });
  assert.equal(callback.status, 404);
  console.log("Built Worker health route and unimplemented callback checks passed.");
} finally {
  await runtime.dispose();
}
