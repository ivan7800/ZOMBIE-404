import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("install refreshes the shell for offline upgrades under a Pages subdirectory", async () => {
  const script = await readFile(new URL("../dist/sw.js", import.meta.url), "utf8");
  const handlers = {};
  const scope = "https://example.test/ZOMBIE-404/";
  let requests;
  let activated = false;
  vm.runInNewContext(script, {
    URL, Request,
    self: {
      registration: {scope},
      addEventListener: (name, callback) => { handlers[name] = callback; },
      skipWaiting: () => { activated = true; },
    },
    caches: {
      open: async () => ({addAll: async entries => { requests = entries; }}),
    },
  });
  let installed;
  handlers.install({waitUntil: promise => { installed = promise; }});
  await installed;
  assert.ok(activated);
  assert.ok(requests.some(entry => entry.url === scope + "index.html"));
  assert.ok(requests.every(entry => entry.url.startsWith(scope) && entry.cache === "reload"));
});
