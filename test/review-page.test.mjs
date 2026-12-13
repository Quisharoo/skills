// Runs the review page's own script against a minimal fake DOM, so the save and
// submit behaviour the README promises is checked without a browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../js-to-ts-review-iteration-1.html", import.meta.url), "utf8");
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");

function element() {
  const classes = new Set();
  const listeners = {};
  return {
    value: "", textContent: "", innerHTML: "", disabled: false, readOnly: false, style: {},
    scrollTop: 0, children: [],
    classList: {
      add: (c) => classes.add(c), remove: (c) => classes.delete(c),
      toggle: (c) => (classes.has(c) ? classes.delete(c) : classes.add(c)),
      contains: (c) => classes.has(c),
    },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    dispatch: (type) => listeners[type]?.({ target: {} }),
    appendChild(child) { this.children.push(child); return child; },
    querySelector: () => element(),
    querySelectorAll: () => [],
    click() { this.clicked = true; },
  };
}

async function openPage(fetchStatus) {
  const ids = {};
  const created = [];
  const blobs = new Map();
  const posts = [];
  const context = {
    document: {
      getElementById: (id) => (ids[id] ??= element()),
      createElement: () => { const el = element(); created.push(el); return el; },
      querySelector: () => element(),
      querySelectorAll: () => [],
      addEventListener: () => {},
    },
    fetch: async (url, options = {}) => {
      if (options.method === "POST") posts.push(JSON.parse(options.body));
      return { ok: fetchStatus < 300, status: fetchStatus, json: async () => { throw new SyntaxError("not json"); } };
    },
    Blob: class { constructor(parts) { this.text = parts.join(""); } },
    URL: { createObjectURL: (blob) => { const url = `blob:${blobs.size}`; blobs.set(url, blob.text); return url; }, revokeObjectURL: () => {} },
    setTimeout, clearTimeout, encodeURIComponent, atob, Uint8Array, JSON, Object, Set, Promise, Math, Date,
  };
  vm.runInNewContext(script, context);
  await new Promise((r) => setImmediate(r));
  return { ids, created, blobs, posts, page: context };
}

test("a comment survives moving to the next result and back", async () => {
  const { ids, page } = await openPage(501);
  ids.feedback.value = "types are too loose";
  ids.feedback.dispatch("input");
  page.navigate(1);
  assert.equal(ids.feedback.value, "");
  page.navigate(-1);
  assert.equal(ids.feedback.value, "types are too loose");
});

test("a rejected submit downloads feedback.json with the comment and status complete", async () => {
  const { ids, created, blobs, page } = await openPage(501);
  ids.feedback.value = "types are too loose";
  await page.showDoneDialog();
  const download = created.find((el) => el.download === "feedback.json");
  assert.ok(download?.clicked, "feedback.json was not downloaded");
  const saved = JSON.parse(blobs.get(download.href));
  assert.equal(saved.status, "complete");
  assert.ok(saved.reviews.some((r) => r.feedback === "types are too loose"));
});

test("an accepted submit reports success and downloads nothing", async () => {
  const { created, posts, page } = await openPage(200);
  await page.showDoneDialog();
  assert.equal(posts.at(-1).status, "complete");
  assert.ok(!created.some((el) => el.download === "feedback.json"));
});
