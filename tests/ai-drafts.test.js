// Mocked provider only: these tests never contact Google.
import test from "node:test";
import assert from "node:assert/strict";
import { readStep, checkPiece } from "../src/stitch-check.js";
import { generateDraft, FALLBACK_MODEL } from "../src/ai-service.js";
import { buildRequest, systemInstruction } from "../src/pattern-prompt.js";
import { validatePattern } from "../src/project.js";
import {
  cleanHelperUrl,
  connectHelper,
  readHelper,
  requestDraft,
  saveHelper,
} from "../src/ai-connection.js";
import worker from "../worker/index.js";

const step = (text, count, note = "") => ({ text, note, count });
export const ballSteps = [
  step("6 sc in magic ring", 6),
  step("(inc) x 6", 12),
  step("(sc, inc) x 6", 18),
  step("sc in each st around", 18),
  step("(sc, dec) x 6", 12, "Stuff firmly"),
  step("(dec) x 6", 6),
];
const form = (pieces, extra = {}) => ({
  name: "Little green dragon",
  category: "Plushies",
  level: "Beginner",
  terminology: "US",
  finishedSize: "6 inches tall",
  gauge: "Not critical",
  hook: "3.5 mm",
  weight: "4 · Medium",
  colors: [
    { role: "Main color, green", yards: 90 },
    { role: "Wings, cream", yards: 20 },
  ],
  supplies: ["Stuffing", "Yarn needle"],
  abbreviations: ["inc = 2 sc in one stitch"],
  assumptions: ["Embroidered eyes"],
  pieces,
  finishing: ["Sew the head to the body.", "Weave in ends."],
  ...extra,
});
const piece = (name, steps = ballSteps, make = 1) => ({
  name,
  make,
  unit: "round",
  start: "Work in a spiral.",
  steps,
});
const reply = (value) =>
  Response.json({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(value) }] },
      },
    ],
  });
const mock = (...responses) => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({
      url,
      headers: options.headers,
      body: JSON.parse(options.body),
    });
    const next = responses[Math.min(calls.length, responses.length) - 1];
    return typeof next === "function" ? next() : next;
  };
  return { calls, fetchImpl };
};
const image = "data:image/png;base64,aGVsbG8=";

test("stitch reader understands common rounds, rows, and UK terms", () => {
  const cases = [
    ["6 sc in magic ring", null, 6],
    ["(2 sc, inc) x 6", 18, 24],
    ["Repeat (2 sc, inc) 6 times.", 18, 24],
    ["Inc in every stitch around. (12)", 6, 12],
    ["3 sc, (sc, dec) x 5, 4 sc", 22, 17],
    ["sc in next 3 sts, inc, sc around", 12, 13],
    ["ch 13, sc in 2nd ch from hook and in each ch across", null, 12],
    ["ch 1, hdc in each st across, turn", 12, 12],
    ["Ch 1, hdc in the back loop only of every stitch across. Turn.", 12, 12],
  ];
  for (const [text, before, makes] of cases)
    assert.equal(readStep(text, before)?.makes, makes, text);
  assert.deepEqual(readStep("(2 dc, inc) x 6", 18, "UK"), {
    uses: 18,
    makes: 24,
  });
});
test("stitch reader leaves unfamiliar steps unchecked instead of guessing", () => {
  for (const text of [
    "bobble, 3 sc",
    "3 sc, leave remaining sts unworked",
    "sc evenly",
    "(sc, inc",
    "",
  ])
    assert.equal(readStep(text, 12), null, text);
});
test("piece check reports wrong counts and steps that do not fit the one before", () => {
  const { issues, steps } = checkPiece("Head", "round", [
    step("6 sc in magic ring", 6),
    step("(inc) x 6", 10),
    step("(3 sc, inc) x 6", null),
  ]);
  assert.equal(issues.length, 2);
  assert.match(issues[0], /Head, round 2: .*make 12 .*says 10/);
  assert.match(issues[1], /round 3: .*use 24 .*before has 10/);
  assert.equal(steps[2].count, 30);
  assert.deepEqual(checkPiece("Head", "round", ballSteps).issues, []);
});
test("request carries the idea and the maker's own supplies", () => {
  const text = buildRequest({
    idea: "A green dragon",
    level: "Intermediate",
    terminology: "UK",
    context: {
      hooks: ["3.5 mm"],
      knownStitches: ["Magic ring"],
      yarn: [
        { color: "Fern", fiber: "Cotton", weight: "4 · Medium", yards: 120 },
      ],
    },
  });
  for (const part of [
    "A green dragon",
    "Intermediate",
    "UK",
    "3.5 mm",
    "Magic ring",
    "Fern, Cotton, 4 · Medium, 120 yards free",
  ])
    assert.ok(text.includes(part), part);
  assert.ok(
    !buildRequest({ idea: "x", context: { yarn: "bad", hooks: 4 } }).includes(
      "undefined",
    ),
  );
  assert.match(systemInstruction, /CHECK YOUR MATH/);
});
test("a multi-piece reply becomes separate pieces that the app accepts", async () => {
  const { calls, fetchImpl } = mock(() =>
    reply(form([piece("Head"), piece("Ear", ballSteps, 2)])),
  );
  const { pattern, review } = await generateDraft(
    { idea: "dragon", image, level: "Beginner", terminology: "US" },
    { apiKey: "test-only", fetchImpl },
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].headers["x-goog-api-key"], "test-only");
  assert.ok(!calls[0].url.includes("test-only"));
  assert.equal(
    calls[0].body.contents[0].parts[0].inlineData.mimeType,
    "image/png",
  );
  assert.ok(
    calls[0].body.generationConfig.responseFormat.text.schema.required.includes(
      "pieces",
    ),
  );
  assert.deepEqual(
    pattern.components.map((c) => c.name),
    ["Head", "Ear 1", "Ear 2", "Assembly"],
  );
  assert.equal(
    pattern.components[0].instructions[4].text,
    "(sc, dec) x 6. Stuff firmly. (12)",
  );
  assert.equal(pattern.components[3].itemLabel, "Task");
  assert.equal(pattern.yards, 110);
  assert.equal(pattern.requirements.length, 2);
  assert.ok(pattern.stitches.includes("inc"));
  assert.ok(validatePattern(pattern));
  assert.deepEqual(review, { checked: 12, total: 12, issues: [] });
});
test("a single piece stays a simple list with finishing notes", async () => {
  const { fetchImpl } = mock(() => reply(form([piece("Ball")])));
  const { pattern } = await generateDraft(
    { idea: "ball" },
    { apiKey: "k", fetchImpl },
  );
  assert.equal(pattern.components, undefined);
  assert.equal(pattern.instructions[0].text, "6 sc in magic ring. (6)");
  assert.match(pattern.finish, /Weave in ends/);
});
test("bad stitch math is sent back once and the corrected draft is used", async () => {
  const wrong = ballSteps.map((s, i) => (i === 2 ? { ...s, count: 20 } : s));
  const { calls, fetchImpl } = mock(
    () => reply(form([piece("Ball", wrong)])),
    () => reply(form([piece("Ball")])),
  );
  const { review } = await generateDraft(
    { idea: "ball" },
    { apiKey: "k", fetchImpl },
  );
  assert.equal(calls.length, 2);
  assert.match(
    calls[1].body.contents[0].parts[0].text,
    /round 3: .*make 18 .*says 20/,
  );
  assert.deepEqual(review.issues, []);
});
test("problems that remain, or a failed correction, are reported with the draft kept", async () => {
  const wrong = ballSteps.map((s, i) => (i === 2 ? { ...s, count: 20 } : s));
  for (const second of [
    () => reply(form([piece("Ball", wrong)])),
    () => new Response("busy", { status: 400 }),
  ]) {
    const { fetchImpl } = mock(
      () => reply(form([piece("Ball", wrong)])),
      second,
    );
    const { pattern, review } = await generateDraft(
      { idea: "ball" },
      { apiKey: "k", fetchImpl },
    );
    assert.equal(pattern.instructions.length, 6);
    assert.ok(review.issues.length >= 1);
  }
});
test("labels, ranges, and line breaks in a reply are cleaned up", async () => {
  const { fetchImpl } = mock(() =>
    reply(
      form([
        piece("Tube", [
          step("Round 1: 6 sc in\nmagic ring (6)", 6),
          step("Rounds 2-4: sc in each st around", 6),
        ]),
      ]),
    ),
  );
  const { pattern, review } = await generateDraft(
    { idea: "tube" },
    { apiKey: "k", fetchImpl },
  );
  assert.equal(pattern.instructions.length, 4);
  assert.equal(pattern.instructions[0].text, "6 sc in magic ring. (6)");
  assert.deepEqual(review.issues, []);
});
test("a used-up model falls back once, then explains the free limit", async () => {
  const limited = () => new Response("quota", { status: 429 });
  const first = mock(limited, () => reply(form([piece("Ball")])));
  await generateDraft(
    { idea: "ball" },
    { apiKey: "k", fetchImpl: first.fetchImpl },
  );
  assert.ok(first.calls[1].url.includes(FALLBACK_MODEL));
  await assert.rejects(
    generateDraft(
      { idea: "ball" },
      { apiKey: "k", fetchImpl: mock(limited).fetchImpl },
    ),
    (e) => e.status === 429 && /free AI limit/.test(e.message),
  );
});
test("missing or rejected keys, bad input, and unusable replies give clear errors", async () => {
  const run = (response, input = { idea: "ball" }, apiKey = "k") =>
    generateDraft(input, { apiKey, fetchImpl: mock(response).fetchImpl });
  await assert.rejects(run(null, undefined, ""), /not connected/);
  await assert.rejects(run(null, { idea: " " }), /1–6,000/);
  await assert.rejects(
    run(null, { idea: "x", image: "https://example.com/a.png" }),
    /supported reference image/,
  );
  await assert.rejects(
    run(() => new Response("API key not valid", { status: 400 })),
    /key was not accepted/,
  );
  await assert.rejects(
    run(() => reply(null)),
    /incomplete/,
  );
  await assert.rejects(
    run(() => reply(form([]))),
    /incomplete/,
  );
  await assert.rejects(
    run(() => Response.json({ promptFeedback: { blockReason: "SAFETY" } })),
    /declined/,
  );
});

const env = { GEMINI_API_KEY: "k", STITCHBOOK_PASSCODE: "yarn-basket-42" };
const site = "https://grobergl.github.io";
const hit = (
  path,
  { method = "GET", code, origin = site, body, ip = "1" } = {},
  e = env,
) =>
  worker.fetch(
    new Request(`https://helper.example${path}`, {
      method,
      headers: {
        ...(origin ? { Origin: origin } : {}),
        "CF-Connecting-IP": ip,
        ...(code ? { Authorization: `Bearer ${code}` } : {}),
      },
      body,
    }),
    e,
  );
test("helper only answers the Stitchbook site with the right passcode", async () => {
  assert.equal(
    (await hit("/api/status", { code: env.STITCHBOOK_PASSCODE })).status,
    200,
  );
  assert.equal((await hit("/api/status")).status, 401);
  assert.equal(
    (await hit("/api/generate", { method: "POST", code: "wrong", body: "{}" }))
      .status,
    401,
  );
  assert.equal(
    (
      await hit("/api/status", {
        origin: "https://evil.example",
        code: env.STITCHBOOK_PASSCODE,
      })
    ).status,
    403,
  );
  const preflight = await hit("/api/generate", { method: "OPTIONS" });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), site);
});
test("helper slows down passcode guessing and never reveals its secrets", async () => {
  for (let i = 0; i < 10; i++)
    await hit("/api/status", { code: "guess", ip: "9" });
  assert.equal(
    (await hit("/api/status", { code: env.STITCHBOOK_PASSCODE, ip: "9" }))
      .status,
    429,
  );
  const home = await (await hit("/", { origin: null })).text();
  assert.ok(!home.includes(env.STITCHBOOK_PASSCODE));
  assert.equal(
    (
      await hit(
        "/api/status",
        { code: "short" },
        { ...env, STITCHBOOK_PASSCODE: "short" },
      )
    ).status,
    503,
  );
});
test("connection details are checked, saved on the device, and sent as a header", async () => {
  assert.equal(
    cleanHelperUrl(" stitchbook-ai.me.workers.dev/ "),
    "https://stitchbook-ai.me.workers.dev",
  );
  assert.throws(() => cleanHelperUrl("http://stitchbook.example"), /https/);
  assert.throws(() => cleanHelperUrl("nope"), /helper address/);
  const store = new Map(),
    storage = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    };
  const viaWorker = (url, options) =>
    worker.fetch(
      new Request(url, {
        ...options,
        headers: { ...options.headers, Origin: site, "CF-Connecting-IP": "5" },
      }),
      env,
    );
  const helper = await connectHelper(
    "helper.example",
    " yarn-basket-42 ",
    viaWorker,
  );
  saveHelper(helper, storage);
  assert.deepEqual(readHelper(storage), {
    url: "https://helper.example",
    passcode: "yarn-basket-42",
  });
  await assert.rejects(
    connectHelper("helper.example", "wrong-code", viaWorker),
    /not accepted/,
  );
  await assert.rejects(
    requestDraft({ idea: "" }, helper, viaWorker),
    /1–6,000/,
  );
  await assert.rejects(
    requestDraft({}, helper, async () => {
      throw Error("offline");
    }),
    /could not be reached/,
  );
});
