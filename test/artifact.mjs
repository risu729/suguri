import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { Miniflare } from "miniflare";

// cf writes the Build Output under one version directory (v0 from older cf, v1
// from cf 1.x). Like cf, require exactly one, so a stale tree is not tested.
const root = ".cloudflare/output";
const versions = (await readdir(root)).filter((name) => /^v\d+$/.test(name));
assert.equal(versions.length, 1, `Expected one Build Output version in ${root}: ${versions}`);
const output = `${root}/${versions[0]}/workers/default`;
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
