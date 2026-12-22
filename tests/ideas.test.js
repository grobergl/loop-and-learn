import test from "node:test";
import assert from "node:assert/strict";
import { initialState } from "../src/data.js";
import { upgradeState, validateBackup } from "../src/project.js";
import { validIdea, ideaTitle, appendToken } from "../src/ideas.js";

const png =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=";
const writing = (s, rows = []) => {
  const pattern = {
    id: "w1",
    name: "Frog",
    subtitle: "",
    category: "Plushies",
    occasion: "",
    level: "Beginner",
    yards: 40,
    weight: "4 · Medium",
    hook: "4 mm",
    unit: "round",
    terminology: "US",
    color: "#a6b9b0",
    art: "ball",
    stitches: [],
    setup: "",
    finish: "",
    instructions: rows,
    source: "write",
  };
  return {
    ...s,
    projects: [
      ...s.projects,
      {
        id: "pw",
        name: "Frog",
        patternId: "w1",
        pattern,
        materials: [
          {
            id: "m1",
            role: "Main color",
            yards: 40,
            weight: "4 · Medium",
            yarnId: null,
          },
        ],
        yarnId: null,
        yards: 40,
        done: rows.map((_, i) => i),
        status: "active",
        notes: "",
        writing: true,
        created: "2026-12-22",
      },
    ],
  };
};

test("older studios upgrade to an empty idea notebook and shortcut list", () => {
  const s = upgradeState(initialState());
  assert.deepEqual(s.ideas, []);
  assert.deepEqual(s.customStitchShortcuts, []);
  assert.ok(validateBackup(s));
});

test("ideas with text and an optional photo are valid; broken ones are rejected", () => {
  assert.ok(
    validIdea({ id: "i1", text: "A frog", photo: png, created: "2026-12-22" }),
  );
  assert.ok(
    validIdea({
      id: "i2",
      text: "No photo",
      photo: null,
      created: "2026-12-22",
      projectId: "p1",
    }),
  );
  assert.ok(!validIdea({ id: "i3", text: "   ", created: "2026-12-22" }));
  assert.ok(
    !validIdea({
      id: "i4",
      text: "Bad photo",
      photo: "http://x/y.png",
      created: "2026-12-22",
    }),
  );
  const s = upgradeState(initialState());
  assert.ok(
    validateBackup({
      ...s,
      ideas: [{ id: "i1", text: "A frog", photo: png, created: "x" }],
    }),
  );
  assert.ok(
    !validateBackup({
      ...s,
      ideas: [
        { id: "i1", text: "a", created: "x" },
        { id: "i1", text: "b", created: "x" },
      ],
    }),
  );
  assert.ok(!validateBackup({ ...s, customStitchShortcuts: [""] }));
});

test("a project being written may have zero rows, but only while writing", () => {
  const s = upgradeState(initialState());
  assert.ok(validateBackup(writing(s)));
  assert.ok(
    validateBackup(writing(s, [{ text: "6 sc in a magic ring", count: 6 }])),
  );
  const done = writing(s);
  done.projects.at(-1).writing = false;
  assert.ok(
    !validateBackup(done),
    "an empty finished-writing pattern is not valid",
  );
  const library = {
    ...s,
    customPatterns: [{ ...writing(s).projects.at(-1).pattern }],
  };
  assert.ok(!validateBackup(library), "library patterns still need rows");
});

test("idea titles and row shortcuts", () => {
  assert.equal(
    ideaTitle("Little frog plushie. Green body."),
    "Little frog plushie",
  );
  assert.equal(ideaTitle("x".repeat(60)).length, 48);
  assert.equal(appendToken("", "sc"), "sc");
  assert.equal(appendToken("(2", "sc"), "(2 sc");
  assert.equal(appendToken("(", "sc"), "(sc");
  assert.equal(
    appendToken("(2 sc, inc", ") x 6", { raw: true }),
    "(2 sc, inc) x 6",
  );
});
