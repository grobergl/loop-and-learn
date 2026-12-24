import { test, expect } from "./fixtures.js";
import { validateBackup } from "../src/project.js";
// Mocked helper: no AI provider is contacted.
const helper = "https://stitchbook-ai.test.workers.dev";
const sc = (n) => ({ text: `${n} sc in magic ring. (${n})`, count: n });
const component = (id, name, instructions, itemLabel = "Round") => ({
  id,
  name,
  itemLabel,
  pluralLabel: `${itemLabel}s`,
  unit: itemLabel.toLowerCase(),
  setup: "",
  instructions,
});
const pattern = {
  name: "Little dragon",
  subtitle: "AI draft",
  category: "Plushies",
  level: "Beginner",
  weight: "4 · Medium",
  hook: "3.5 mm",
  unit: "round",
  terminology: "US",
  setup: "Untested AI draft.",
  finish: "Follow the Assembly piece.",
  stitches: ["sc", "mr"],
  art: "ball",
  color: "#a6b9b0",
  yards: 110,
  requirements: [
    { role: "Green", yards: 90, weight: "4 · Medium" },
    { role: "Cream", yards: 20, weight: "4 · Medium" },
  ],
  supplies: ["Stuffing", "Yarn needle"],
  components: [
    component("piece-1", "Head", [
      sc(6),
      { text: "(inc) x 6. (12)", count: 12 },
    ]),
    component(
      "piece-2",
      "Assembly",
      [{ text: "Weave in ends.", count: null }],
      "Task",
    ),
  ],
  instructions: [{ text: "Complete these pieces.", count: null }],
};
test("connect once, draft a multi-piece pattern on a phone, fix a step, and save", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let sent, auth;
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
  };
  await page.route(`${helper}/**`, async (route) => {
    const r = route.request();
    if (r.method() === "OPTIONS")
      return route.fulfill({ status: 204, headers: cors });
    auth = await r.headerValue("authorization");
    if (r.url().endsWith("/api/status"))
      return auth === "Bearer yarn-basket-42"
        ? route.fulfill({ json: { aiReady: true }, headers: cors })
        : route.fulfill({
            status: 401,
            json: { error: "That passcode was not accepted." },
            headers: cors,
          });
    sent = r.postDataJSON();
    return route.fulfill({
      headers: cors,
      json: {
        pattern,
        review: {
          checked: 2,
          total: 3,
          issues: [
            "Head, round 2: the instructions make 12 stitches, but the pattern says 10.",
          ],
        },
      },
    });
  });
  await page.goto("http://127.0.0.1:5173");
  await page.getByRole("button", { name: "Studio settings" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Helper address").fill(helper);
  await dialog.getByLabel("Passcode").fill("wrong-code");
  await dialog.getByRole("button", { name: "Connect", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("not accepted");
  await dialog.getByLabel("Passcode").fill("yarn-basket-42");
  await dialog.getByRole("button", { name: "Connect", exact: true }).click();
  await expect(dialog.getByText("Connected on this device")).toBeVisible();
  await dialog.getByText("Connected on this device").scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("settings.png") });
  await dialog.getByRole("button", { name: "Close dialog" }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("loop-and-learn.v1")),
  ).not.toContain("yarn-basket-42");

  await page
    .getByRole("button", { name: /New project/ })
    .first()
    .click();
  await page.getByRole("button", { name: /Design something new/ }).click();
  await page
    .getByRole("textbox", { name: "Describe your project" })
    .fill("A small green dragon");
  await page.screenshot({
    path: info.outputPath("describe.png"),
    fullPage: false,
  });
  await page.getByRole("button", { name: "Generate an AI draft" }).click();
  await expect(
    page.getByRole("textbox", { name: "Pattern name", exact: true }),
  ).toHaveValue("Little dragon");
  expect(sent.idea).toBe("A small green dragon");
  expect(Array.isArray(sent.context.yarn)).toBe(true);
  await expect(
    page.getByText("Check these steps before you start"),
  ).toBeVisible();
  await dialog.locator("summary", { hasText: "Head" }).click();
  await page
    .getByRole("textbox", { name: "Head steps" })
    .fill(
      "6 sc in magic ring. (6)\n(inc) x 6. (12)\nsc in each st around. (12)",
    );
  await dialog.locator(".draft-review").scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("review.png") });
  expect(
    await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  await page
    .getByRole("button", { name: /Choose colors and materials/ })
    .click();
  await expect(page.getByLabel("Other supplies needed")).toHaveValue(
    "Stuffing\nYarn needle",
  );
  await dialog.locator("button[type=submit]").last().click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: /Head\s*0\/3/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("work.png") });
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("loop-and-learn.v1")),
  );
  expect(validateBackup(saved)).toBe(true);
  expect(saved.projects.at(-1).pattern.components[0].instructions).toHaveLength(
    3,
  );

  // Changing a started piece asks before clearing its checked steps.
  await page.getByRole("button", { name: /Done/ }).first().click();
  await page
    .getByRole("button", { name: /Edit project/ })
    .first()
    .click();
  await dialog.locator("summary", { hasText: "Edit this project" }).click();
  await dialog.locator("summary", { hasText: "Head" }).click();
  await page
    .getByRole("textbox", { name: "Head steps" })
    .fill("7 sc in magic ring. (7)");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Confirm resetting");
  await page.getByLabel(/Reset checked steps for Head/).check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("button", { name: /Head\s*0\/1/ })).toBeVisible();
});
