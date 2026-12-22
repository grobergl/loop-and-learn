import { test, expect } from "./fixtures.js";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
  "base64",
);
const snapshot = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("loop-and-learn.v1")));
const tab = (page, name) =>
  page
    .getByRole("navigation", { name: "Project sections" })
    .getByRole("button", { name, exact: true })
    .click();

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:5173");
});

test("an idea with a photo is saved, survives a reload, and can be edited or deleted", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Jot down a design idea…" }).click();
  await page
    .getByLabel("Reference picture", { exact: true })
    .setInputFiles({ name: "frog.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Save idea" }).click();
  await expect(page.getByRole("alert")).toContainText("Write a few words");
  await page.getByRole("button", { name: "Size" }).click();
  await expect(
    page.getByRole("textbox", { name: "What's the idea?" }),
  ).toHaveValue("Size: ");
  await page
    .getByRole("textbox", { name: "What's the idea?" })
    .fill("Little frog plushie\nSize: palm-sized");
  await page.getByRole("button", { name: "Save idea" }).click();
  await expect(page.getByText("In your idea notebook")).toBeVisible();
  await page
    .getByRole("button", { name: "Keep it as an idea for now" })
    .click();
  await page.reload();
  const row = page.getByRole("button", { name: /Little frog plushie/ });
  await expect(row).toBeVisible();
  let s = await snapshot(page);
  expect(s.ideas).toHaveLength(1);
  expect(s.ideas[0].photo).toContain("data:image/jpeg;base64,");
  await row.click();
  await page.getByRole("button", { name: "Edit idea" }).click();
  await page
    .getByRole("textbox", { name: "What's the idea?" })
    .fill("Little frog plushie with a crown");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByText("Little frog plushie with a crown").first(),
  ).toBeVisible();
  // Deleting asks first.
  await page.getByRole("button", { name: "Delete idea" }).click();
  await expect(page.getByRole("alert")).toContainText("can't be undone");
  await page.getByRole("button", { name: "Don't delete" }).click();
  s = await snapshot(page);
  expect(s.ideas).toHaveLength(1);
  await page.getByRole("button", { name: "Delete idea" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete idea" })
    .last()
    .click();
  s = await snapshot(page);
  expect(s.ideas).toHaveLength(0);
});

test("write rows as I go: shortcuts, counter, undo, own stitch, and finishing into the library", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Jot down a design idea…" }).click();
  await page
    .getByRole("textbox", { name: "What's the idea?" })
    .fill("Tiny whale");
  await page.getByRole("button", { name: "Save idea" }).click();
  await page.getByRole("button", { name: /Write rows as I go/ }).click();
  await expect(page.getByRole("textbox", { name: "Pattern name" })).toHaveValue(
    "Tiny whale",
  );
  await page.getByText("Rows", { exact: true }).click();
  await page
    .getByRole("button", { name: "Choose colors and materials" })
    .click();
  await expect(page.getByText("rows written as you go")).toBeVisible();
  await page.getByRole("button", { name: "Start my project" }).click();

  const box = (n) => page.getByRole("textbox", { name: `Row ${n}` });
  await page.getByRole("tab", { name: /Numbers/ }).click();
  await page.getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "2", exact: true }).click();
  await page.getByRole("tab", { name: "Stitches" }).click();
  await page.getByRole("button", { name: "Insert ch" }).click();
  await expect(box(1)).toHaveValue("12 ch");
  await page.getByRole("button", { name: /Save Row 1/ }).click();
  await expect(box(2)).toBeVisible();

  await page.getByRole("button", { name: /Save Row 2/ }).click();
  await expect(page.getByRole("alert")).toContainText("Write what you did");
  await box(2).fill("sc across");
  for (let i = 0; i < 11; i++)
    await page.getByRole("button", { name: "One more stitch" }).click();
  await page.getByRole("button", { name: /Save Row 2/ }).click();

  await page.getByRole("button", { name: "+ Add my own stitch" }).click();
  await page
    .getByRole("textbox", { name: "Your stitch abbreviation" })
    .fill("bean st");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page
    .getByRole("button", { name: "Insert your stitch bean st" })
    .click();
  await page.getByRole("button", { name: /Save Row 3/ }).click();
  await page.getByRole("button", { name: "Undo last row" }).click();
  await expect(box(3)).toHaveValue("bean st");
  await page.getByRole("button", { name: "Same as last" }).click();
  await expect(box(3)).toHaveValue("sc across");
  await page.getByRole("button", { name: /Save Row 3/ }).click();

  await page.reload();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(box(4)).toBeVisible();
  await tab(page, "Pattern");
  await page.getByRole("button", { name: /Rows 1–2 done/ }).click();
  await expect(page.locator(".sb-steps .round-text")).toHaveCount(3);
  await tab(page, "Work");
  await page.getByRole("button", { name: "Done writing this pattern" }).click();
  await expect(
    page.getByRole("button", { name: "Finish project" }),
  ).toBeVisible();

  const s = await snapshot(page);
  const p = s.projects.find((x) => x.name === "Tiny whale");
  expect(p.writing).toBe(false);
  expect(p.pattern.unit).toBe("row");
  expect(p.pattern.instructions.map((r) => r.text)).toEqual([
    "12 ch",
    "sc across",
    "sc across",
  ]);
  expect(p.pattern.instructions[1].count).toBe(11);
  expect(p.done).toEqual([0, 1, 2]);
  expect(
    s.customPatterns.some(
      (c) => c.name === "Tiny whale" && c.instructions.length === 3,
    ),
  ).toBe(true);
  expect(s.customStitchShortcuts).toEqual(["bean st"]);
  expect(s.ideas[0].projectId).toBe(p.id);
  // The idea now points at its project.
  await page.getByRole("button", { name: "All projects" }).click();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Home" })
    .click();
  await page
    .getByRole("button", { name: /Tiny whale.*Became a project/ })
    .click();
  await page.getByRole("button", { name: "Open Tiny whale" }).click();
  await expect(page.getByRole("heading", { name: "Tiny whale" })).toBeVisible();
});

test("an idea can go to the AI pattern path with its words and photo filled in", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Jot down a design idea…" }).click();
  await page
    .getByLabel("Reference picture", { exact: true })
    .setInputFiles({ name: "owl.png", mimeType: "image/png", buffer: png });
  await page
    .getByRole("textbox", { name: "What's the idea?" })
    .fill("A sleepy owl");
  await page.getByRole("button", { name: "Save idea" }).click();
  await page.getByRole("button", { name: /Get an AI pattern draft/ }).click();
  await expect(
    page.getByRole("textbox", { name: "Describe your project" }),
  ).toHaveValue("A sleepy owl");
  await expect(
    page.getByRole("img", { name: "Your crochet reference" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Next: paste the AI reply or write my own/ })
    .click();
  await page
    .getByRole("textbox", { name: "Pattern name", exact: true })
    .fill("Sleepy owl");
  await page
    .getByRole("textbox", { name: "Pattern instructions", exact: true })
    .fill("Round 1: 6 sc in a magic ring.");
  await page
    .getByRole("button", { name: "Choose colors and materials" })
    .click();
  await page.getByRole("button", { name: "Start my project" }).click();
  const s = await snapshot(page);
  const p = s.projects.find((x) => x.name === "Sleepy owl");
  expect(p.pattern.source).toBe("photo");
  expect(p.writing).toBeUndefined();
  expect(s.ideas[0].projectId).toBe(p.id);
});

test("a backup with ideas and a pattern still being written restores", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Jot down a design idea…" }).click();
  await page
    .getByRole("textbox", { name: "What's the idea?" })
    .fill("Draft bag");
  await page.getByRole("button", { name: "Save idea" }).click();
  await page.getByRole("button", { name: /Write rows as I go/ }).click();
  await page
    .getByRole("button", { name: "Choose colors and materials" })
    .click();
  await page.getByRole("button", { name: "Start my project" }).click();
  // Reloading with zero rows written must keep the studio, not reset it.
  await page.reload();
  const s = await snapshot(page);
  expect(s.projects.some((p) => p.name === "Draft bag" && p.writing)).toBe(
    true,
  );
  expect(s.ideas).toHaveLength(1);
  expect(s.projects.length).toBeGreaterThanOrEqual(3);
});
