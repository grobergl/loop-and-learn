// Turns a maker's idea into a structured, checked draft using Google Gemini.
// Runs on a server only: the API key must never reach browser code.
import {
  parseInstructions,
  validatePattern,
  weights,
  levels,
} from "./project.js";
import { detectStitches } from "./stitch-library.js";
import { checkPiece } from "./stitch-check.js";
import {
  buildRequest,
  categories,
  patternSchema,
  repairRequest,
  systemInstruction,
} from "./pattern-prompt.js";

export const DEFAULT_MODEL = "gemini-3.8-flash";
export const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const fail = (message, status) => Object.assign(Error(message), { status });
const line = (value, max = 600) =>
  typeof value === "string"
    ? value.replace(/\s+/g, " ").trim().slice(0, max)
    : "";
const lines = (value, max = 40) =>
  (Array.isArray(value) ? value : [])
    .slice(0, max)
    .map((v) => line(v))
    .filter(Boolean);

async function callGemini(model, parts, { apiKey, fetchImpl, timeout }) {
  const send = (output) =>
    fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        signal: AbortSignal.timeout(timeout),
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts }],
          generationConfig: {
            maxOutputTokens: 32000,
            thinkingConfig: { thinkingLevel: "MEDIUM" },
            ...output,
          },
        }),
      },
    );
  try {
    let r = await send({
      responseFormat: {
        text: { mimeType: "APPLICATION_JSON", schema: patternSchema },
      },
    });
    let detail = r.ok ? "" : await r.text().catch(() => "");
    if (r.status === 400 && !/api.?key/i.test(detail)) {
      // Same request using the earlier names for the structured-output fields.
      r = await send({
        responseMimeType: "application/json",
        responseJsonSchema: patternSchema,
      });
      detail = r.ok ? "" : await r.text().catch(() => "");
    }
    return { r, detail };
  } catch (e) {
    if (e.name === "TimeoutError" || e.name === "AbortError")
      throw fail(
        "The AI took too long to answer. Try again, or describe something a little simpler.",
        504,
      );
    throw fail(
      "The AI service could not be reached. Your input has been kept.",
      502,
    );
  }
}

async function ask(parts, options) {
  const models = [...new Set([options.model, FALLBACK_MODEL])];
  let last;
  for (const model of models) {
    last = await callGemini(model, parts, options);
    if (last.r.ok) break;
    // Another model may still have free requests left or be less busy.
    if (![404, 429, 500, 503].includes(last.r.status)) break;
  }
  const { r, detail } = last;
  if (!r.ok) {
    if ([401, 403].includes(r.status) || /api.?key/i.test(detail))
      throw fail(
        "The AI key was not accepted. Check GEMINI_API_KEY on the AI server.",
        502,
      );
    if (r.status === 429)
      throw fail(
        "The free AI limit has been reached for now. Try again later, or send the request to ChatGPT instead.",
        429,
      );
    throw fail(
      "The AI service could not create a draft. Your input has been kept.",
      502,
    );
  }
  const body = await r.json();
  const candidate = body.candidates?.[0];
  if (
    body.promptFeedback?.blockReason ||
    ["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "RECITATION"].includes(
      candidate?.finishReason,
    )
  )
    throw fail(
      "The AI declined this request. Try describing it differently.",
      422,
    );
  try {
    const form = JSON.parse(
      (candidate?.content?.parts || [])
        .filter((p) => !p.thought && typeof p.text === "string")
        .map((p) => p.text)
        .join(""),
    );
    if (!Array.isArray(form?.pieces)) throw Error();
    return form;
  } catch {
    throw fail(
      "The AI response was incomplete. Please try again; your input is unchanged.",
      502,
    );
  }
}

// Clean and arithmetic-check the filled-in form.
function review(raw) {
  const terminology = raw?.terminology === "UK" ? "UK" : "US";
  const issues = [];
  let checked = 0,
    total = 0;
  const pieces = (Array.isArray(raw?.pieces) ? raw.pieces : [])
    .map((p, i) => {
      const unit = p?.unit === "row" ? "row" : "round";
      const steps = (Array.isArray(p?.steps) ? p.steps : [])
        .flatMap((s) => {
          const count =
            Number.isInteger(s?.count) && s.count >= 0 ? s.count : null;
          // Tolerates a stray "Round 3:" label or an unexpanded range.
          return parseInstructions(line(s?.text, 2000)).map((x) => ({
            text: x.text
              .replace(/\s*[([]\d+\s*(?:sts?|stitch(?:es)?)?[)\]]\.?\s*$/i, "")
              .replace(/[.\s]+$/, ""),
            note: line(s?.note).replace(/[.\s]+$/, ""),
            count: count ?? x.count,
          }));
        })
        .filter((s) => s.text);
      const name = line(p?.name, 60) || `Piece ${i + 1}`;
      const result = checkPiece(name, unit, steps, terminology);
      issues.push(...result.issues);
      checked += result.checked;
      total += steps.length;
      return {
        name,
        unit,
        make: Number.isInteger(p?.make) && p.make > 0 ? p.make : 1,
        start: line(p?.start, 1500),
        steps: result.steps,
      };
    })
    .filter((p) => p.steps.length);
  return { terminology, pieces, issues, checked, total };
}

// The app stores a step as one line that ends with its count.
const stepText = (s) => {
  const text = s.text + (s.note ? `. ${s.note}.` : ".");
  return {
    text: s.count == null ? text : `${text} (${s.count})`,
    count: s.count,
  };
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function toPattern(raw, checkedDraft, input) {
  const { terminology, pieces } = checkedDraft;
  const weight = weights.includes(raw.weight) ? raw.weight : "4 · Medium";
  const requirements = (Array.isArray(raw.colors) ? raw.colors : [])
    .slice(0, 12)
    .map((c) => ({
      role: line(c?.role, 80),
      yards: Math.round(c?.yards),
      weight,
    }))
    .filter((c) => c.role && c.yards > 0 && c.yards <= 100000);
  const finishing = lines(raw.finishing);
  const section = (title, values) =>
    values.length ? `${title}: ${values.join("; ")}` : "";
  const single = pieces.length === 1 && pieces[0].make === 1;
  const setup = [
    "Untested AI draft. Check the shape and counts as you go.",
    section("Finished size", lines([raw.finishedSize])),
    section("Gauge", lines([raw.gauge])),
    single ? pieces[0].start : "",
    section("Abbreviations", lines(raw.abbreviations)),
    section("Assumptions", lines(raw.assumptions)),
  ]
    .filter(Boolean)
    .join("\n");

  let components;
  if (!single) {
    // Copies get their own checklist unless that would make too many tabs.
    const expand = pieces.reduce((sum, p) => sum + p.make, 0) <= 19;
    components = pieces.flatMap((p) =>
      Array.from({ length: expand ? p.make : 1 }, (_, i) => ({
        name: expand && p.make > 1 ? `${p.name} ${i + 1}` : p.name,
        itemLabel: cap(p.unit),
        pluralLabel: `${cap(p.unit)}s`,
        unit: p.unit,
        setup: [p.start, !expand && p.make > 1 ? `Make ${p.make}.` : ""]
          .filter(Boolean)
          .join(" "),
        instructions: p.steps.map(stepText),
      })),
    );
    if (finishing.length)
      components.push({
        name: "Assembly",
        itemLabel: "Task",
        pluralLabel: "Tasks",
        unit: "task",
        setup: "",
        instructions: finishing.map((text) => ({ text, count: null })),
      });
    components = components.map((c, i) => ({ id: `piece-${i + 1}`, ...c }));
  }
  const allText = pieces.flatMap((p) => p.steps.map((s) => s.text)).join("\n");
  return {
    id: crypto.randomUUID(),
    name: line(raw.name, 100),
    subtitle: "AI draft — review before making.",
    category: categories.includes(raw.category) ? raw.category : "Other",
    level: levels.includes(raw.level) ? raw.level : input.level || "Beginner",
    weight,
    hook: line(raw.hook, 40),
    unit: pieces[0]?.unit || "round",
    terminology,
    setup,
    finish: single
      ? finishing.join("\n")
      : "Follow the Assembly piece, then check that every seam is secure.",
    stitches: detectStitches(allText, terminology),
    art: "ball",
    color: "#a6b9b0",
    requirements: requirements.length
      ? requirements
      : [{ role: "Main color", yards: 100, weight }],
    yards: requirements.reduce((sum, r) => sum + r.yards, 0) || 100,
    supplies: lines(raw.supplies, 20),
    ...(components
      ? {
          components,
          instructions: [
            {
              text: `Complete these pieces using their individual tabs: ${components.map((c) => c.name).join(", ")}.`,
              count: null,
            },
          ],
        }
      : { instructions: (pieces[0]?.steps || []).map(stepText) }),
  };
}

export async function generateDraft(
  input,
  {
    apiKey,
    model = DEFAULT_MODEL,
    fetchImpl = (...a) => fetch(...a),
    now = Date.now,
  } = {},
) {
  if (!apiKey)
    throw fail(
      "AI drafting is not connected. Set GEMINI_API_KEY on the server, or use the copy-to-chat option.",
      503,
    );
  if (
    typeof input?.idea !== "string" ||
    !input.idea.trim() ||
    input.idea.length > 6000
  )
    throw fail("Describe your project in 1–6,000 characters.", 400);
  const image =
    input.image == null
      ? null
      : typeof input.image === "string" &&
        input.image.length <= 1100000 &&
        input.image.match(
          /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/,
        );
  if (input.image != null && !image)
    throw fail("Use a supported reference image under 750 KB.", 400);

  const started = now();
  const request = buildRequest(input);
  const options = { apiKey, model, fetchImpl };
  let raw = await ask(
    [
      ...(image
        ? [{ inlineData: { mimeType: image[1], data: image[2] } }]
        : []),
      { text: request },
    ],
    { ...options, timeout: 120000 },
  );
  let draft;
  try {
    draft = review(raw);
  } catch {
    throw fail("The AI returned an invalid pattern. Please try again.", 502);
  }
  // One correction pass when the stitch math does not add up.
  if (draft.pieces.length && draft.issues.length && now() - started < 100000) {
    try {
      const fixedRaw = await ask(
        [{ text: repairRequest(request, raw, draft.issues) }],
        {
          ...options,
          timeout: 90000,
        },
      );
      const fixed = review(fixedRaw);
      if (
        fixed.total >= draft.total / 2 &&
        fixed.checked >= draft.checked / 2 &&
        fixed.issues.length < draft.issues.length &&
        validatePattern(toPattern(fixedRaw, fixed, input))
      ) {
        raw = fixedRaw;
        draft = fixed;
      }
    } catch {
      // Keep the first draft; its remaining problems are shown to the maker.
    }
  }
  const pattern = toPattern(raw, draft, input);
  if (!draft.pieces.length || !validatePattern(pattern))
    throw fail(
      "The AI returned an incomplete pattern. Add a little more detail and try again.",
      502,
    );
  return {
    pattern,
    review: {
      checked: draft.checked,
      total: draft.total,
      issues: draft.issues.slice(0, 30),
    },
  };
}
