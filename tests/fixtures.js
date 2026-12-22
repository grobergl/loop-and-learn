// Browser tests start from the sample studio (two projects in progress,
// sample yarn and stitches). Real first launches start empty; see
// freshState() and the "fresh studio" spec.
import { test as base, expect } from "@playwright/test";
import { initialState } from "../src/data.js";

const sample = JSON.stringify(initialState());

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript((data) => {
      if (!localStorage.getItem("loop-and-learn.v1"))
        localStorage.setItem("loop-and-learn.v1", data);
    }, sample);
    await use(page);
  },
});
export { expect };
