import test from "node:test";
import assert from "node:assert/strict";
import { readTextSize, saveTextSize, applyTextSize } from "../src/text-size.js";

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};

test("text size defaults, saves, and rejects unknown values", () => {
  const store = memory();
  assert.equal(readTextSize(store), "default");
  assert.equal(saveTextSize("xl", store), "xl");
  assert.equal(readTextSize(store), "xl");
  assert.equal(saveTextSize("huge", store), "default");
  assert.equal(readTextSize(store), "default");
});

test("text size is applied to the root element only when not default", () => {
  const root = { dataset: {} };
  applyTextSize("large", root);
  assert.equal(root.dataset.textSize, "large");
  applyTextSize("default", root);
  assert.equal(root.dataset.textSize, undefined);
});

test("broken storage falls back to default", () => {
  const broken = {
    getItem() {
      throw Error("blocked");
    },
    setItem() {
      throw Error("full");
    },
  };
  assert.equal(readTextSize(broken), "default");
  assert.equal(saveTextSize("large", broken), "large");
});
