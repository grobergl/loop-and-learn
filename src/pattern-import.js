import { parseInstructions, weights } from "./project.js";
const sections = {
  materials: "materials",
  supplies: "materials",
  "other supplies": "materials",
  notes: "notes",
  assumptions: "notes",
  "before you begin": "notes",
  "pattern details": "details",
  details: "details",
  setup: "notes",
  "setup and notes": "notes",
  "setup notes": "notes",
  instructions: "instructions",
  "pattern instructions": "instructions",
  rounds: "instructions",
  rows: "instructions",
  finishing: "finish",
  assembly: "finish",
  "finishing instructions": "finish",
};
export const patternReplyRequest = ({
  idea,
  level,
  terminology,
  photo = false,
}) =>
  `You are helping design an original crochet pattern for: ${idea}. Target difficulty: ${level}. Use ${terminology} crochet terminology. ${photo ? "Use the attached photo as visual inspiration for a crochet interpretation. Do not claim to reproduce hidden construction exactly. " : ""}Never claim a pattern is test-crocheted.\n\nFirst ask the user which workflow they prefer: (1) Quick draft: proceed with sensible assumptions and list them in Before you begin; or (2) Guided design: ask one concise question at a time, wait for each answer, and do not draft until the key choices are clear. If they already chose a workflow, do not ask again.\n\nBefore writing the pattern, check the requested object, approximate size, construction, yarn/hook constraints, terminology, and any special features. Do not invent answers to important missing details. For Quick draft, label uncertain assumptions. For Guided design, ask only the single most useful next question.\n\nWhen ready to draft, work carefully: plan the construction, calculate stitch counts for each round or row, then independently check that each instruction produces the count shown and connects to the next step. Never claim the pattern has been test-crocheted.\n\nReturn only the pattern in the exact format below. Do not add an introduction, conclusion, code fence, extra heading, or commentary outside these sections. Keep the headings and field labels exactly as written. Do not put crochet steps in Materials, Before you begin, or Finishing.\n\n# [Pattern name]\n## Pattern details\nCategory: [exactly one of Plushies, Clothing, Home, Accessories, Other]\nDifficulty: [exactly one of Beginner, Confident beginner, Intermediate, Advanced]\nTerminology: ${terminology}\nHook size: [size in mm]\nYarn weight: [standard number and name]\nWork in: [rounds or rows]\n## Materials\nWrite one yarn role per line in this format: Main color: 80 yards. Estimate TOTAL yards for each color, not yards per inch, per round, or per skein. List tools and non-yarn supplies on separate plain lines.\n## Before you begin\nGive finished size, gauge or a clear gauge note, starting method, repeat or stitch-key conventions, and key assumptions. Use plain text lines without Markdown bullets. State that this is an untested draft.\n## Instructions\nInclude only crochet steps here. Put exactly one numbered row or round on each line, starting with Round 1: or Row 1:. Keep the numbers sequential, expand ranges and repeats into individual numbered steps, and give the ending stitch count in parentheses when it can be calculated. Do not put assembly, fastening off, or general notes here.\n## Finishing\nGive assembly, stuffing, fastening off, and weaving-in steps as short plain-text lines without Markdown bullets. Preserve the order the maker should follow. Do not add any other text after this section.`;

const cleanSection = (lines) =>
  lines
    .map((line) =>
      line
        .replace(/^\s*(?:[-*+]|•)\s+/, "")
        .replace(/\*\*/g, "")
        .trim(),
    )
    .filter(Boolean)
    .join("\n");
export function importPatternReply(raw) {
  const buckets = {
      materials: [],
      notes: [],
      instructions: [],
      finish: [],
      details: [],
    },
    meta = {};
  let section = "notes",
    title = "";
  for (const original of raw.replace(/\r/g, "").split("\n")) {
    const line = original.trim();
    if (!line || /^```/.test(line)) continue;
    const clean = line
      .replace(/\*\*/g, "")
      .replace(/^#{1,6}\s*/, "")
      .trim();
    const heading = clean.replace(/:$/, "").trim().toLowerCase();
    if (sections[heading]) {
      section = sections[heading];
      continue;
    }
    if (/^#\s+/.test(line) && !title) {
      title = clean;
      continue;
    }
    const label = clean
      .replace(/^[-*]\s*/, "")
      .match(
        /^(pattern name|name|category|difficulty|level|terminology|hook(?: size)?|yarn weight|work in)\s*:\s*(.+)$/i,
      );
    if (label) {
      meta[label[1].toLowerCase()] = label[2].trim();
      continue;
    }
    if (/^(?:[-*]\s*)?(?:rounds?|rows?|rnds?)\s*\d/i.test(clean)) {
      section = "instructions";
    }
    buckets[section].push(original.trim());
  }
  if (!buckets.instructions.length)
    throw Error(
      "I could not find an Instructions section or labeled rows/rounds. Keep your reply and add a heading “## Instructions” above the crochet steps.",
    );
  const text = buckets.instructions.join("\n");
  const instructions = parseInstructions(text);
  if (!instructions.length)
    throw Error(
      "Add at least one crochet row or round in the Instructions section.",
    );
  const patch = {};
  if (meta["pattern name"] || meta.name || title)
    patch.name = meta["pattern name"] || meta.name || title;
  const category = meta.category;
  if (
    ["Plushies", "Clothing", "Home", "Accessories", "Other"].includes(category)
  )
    patch.category = category;
  const level = meta.difficulty || meta.level;
  if (
    ["Beginner", "Confident beginner", "Intermediate", "Advanced"].includes(
      level,
    )
  )
    patch.level = level;
  if (/UK|British/i.test(meta.terminology || "")) patch.terminology = "UK";
  else if (/US|American/i.test(meta.terminology || ""))
    patch.terminology = "US";
  if (meta["hook size"] || meta.hook)
    patch.hook = meta["hook size"] || meta.hook;
  const weight = meta["yarn weight"] || "";
  const number = weight.match(/\b([0-7])\b/);
  if (number) patch.weight = weights[Number(number[1])];
  else {
    const match = weights.find((w) =>
      weight.toLowerCase().includes(w.split(" · ")[1].toLowerCase()),
    );
    if (match) patch.weight = match;
  }
  patch.unit =
    /rows?/i.test(meta["work in"] || "") || /^\s*row\s*\d/im.test(text)
      ? "row"
      : "round";
  patch.setup = [
    buckets.materials.length
      ? "Materials:\n" + cleanSection(buckets.materials)
      : "",
    cleanSection(buckets.details),
    cleanSection(buckets.notes),
  ]
    .filter(Boolean)
    .join("\n\n");
  patch.finish = cleanSection(buckets.finish);
  const requirements = [];
  for (const line of buckets.materials) {
    const match = line
      .replace(/^\s*(?:[-*+]|•)\s+/, "")
      .replace(/\*\*/g, "")
      .match(/^([^:]{1,80}):.*?\b(\d+)\s*(?:yards?|yds?)\b/i);
    if (match && Number(match[2]) > 0)
      requirements.push({
        role: match[1].trim(),
        yards: Number(match[2]),
        weight: patch.weight || "4 · Medium",
      });
  }
  if (requirements.length) {
    patch.requirements = requirements;
    patch.yards = requirements.reduce((n, r) => n + r.yards, 0);
  }
  return {
    patch,
    text,
    instructions,
    summary: `Organized ${instructions.length} ${patch.unit}s${requirements.length ? `, ${requirements.length} yarn colors` : ""}; materials and notes are kept outside the numbered instructions.`,
  };
}
