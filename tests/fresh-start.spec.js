// First launch on a new device: no seeded sample studio.
import { test, expect } from "@playwright/test";

test("a first launch has the pattern library but no projects, yarn, or known stitches", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:5173");
  await expect(page.getByText("Your hook is ready")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue" })).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Set up my crochet profile" }),
  ).toBeVisible();
  await expect(page.locator(".sb-list-row")).toHaveCount(3);
  const s = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("loop-and-learn.v1")),
  );
  expect(s.projects).toEqual([]);
  expect(s.yarn).toEqual([]);
  expect(Object.keys(s.skills)).toEqual([]);
  // Starting a library pattern with no stash leaves the yarn as "need to buy".
  await page.getByRole("button", { name: "Everyday coaster" }).click();
  await page.getByRole("button", { name: "Make this project" }).click();
  await expect(
    page.getByRole("combobox", { name: "Color 1 yarn", exact: true }),
  ).toHaveValue("");
  await page.getByRole("button", { name: "Start my project" }).click();
  await expect(page.locator(".sb-current-label")).toHaveText("Round 1");
  await page.reload();
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
});
