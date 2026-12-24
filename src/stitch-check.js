// Checks the arithmetic of written crochet steps. It only reports a problem
// when it fully understands a step; anything else is left unchecked rather
// than guessed at. It cannot judge shape, fit, or how a piece looks.
import { translateTerms } from "./project.js";

const ST = "(?:sc|hdc|dc|tr)";
const WORDS = [
  [/\bsingle crochets?\b/g, "sc"],
  [/\bhalf double crochets?\b/g, "hdc"],
  [/\bdouble crochets?\b/g, "dc"],
  [/\btreble crochets?\b/g, "tr"],
  [/\bmagic (?:ring|circle|loop)\b/g, "mr"],
  [/\b(?:invisible|inv\.?) decreases?\b/g, "dec"],
  [/\binv\.? dec\b/g, "dec"],
  [/\bdecreases?\b/g, "dec"],
  [/\bincreases?\b/g, "inc"],
  [/\b(?:sc|hdc|dc|tr)2tog\b/g, "dec"],
  [/\b(?:sc|hdc|dc|tr) (inc|dec)\b/g, "$1"],
  [/\bstitch(?:es)?\b/g, "st"],
  [/\bsts\b/g, "st"],
  [/\bevery\b/g, "each"],
  [/\bround\b/g, "around"],
  [
    /\b(?:(?:in|through) )?(?:the )?(?:back|front) loops?(?: only)?(?: of)?\b/g,
    " in ",
  ],
  [/\b(?:in )?(?:the )?(?:blo|flo)(?: of)?\b/g, " in "],
  [/\bin(?:\s+in)+\b/g, "in"],
  [/\bin\s+(around|across)\b/g, "$1"],
  [/\bin\s*(?=[,.;()]|$)/g, ""],
];

function normalise(raw, terminology) {
  let t = translateTerms(raw, terminology, "US")
    .toLowerCase()
    .replace(/[×✕]/g, "x")
    .replace(/[[{]/g, "(")
    .replace(/[\]}]/g, ")")
    .replace(/[(]\d+(?:\s*(?:sts?|stitch(?:es)?|sc|hdc|dc))?[)]\s*\.?\s*$/, "");
  for (const [from, to] of WORDS) t = t.replace(from, to);
  return t.replace(/[.;]/g, ",").replace(/\s+/g, " ").trim();
}

function split(text) {
  const out = [];
  let depth = 0,
    part = "";
  for (const c of text) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (depth < 0) return null;
    if (c === "," && depth === 0) {
      out.push(part.trim());
      part = "";
    } else part += c;
  }
  if (depth) return null;
  out.push(part.trim());
  return out.filter(Boolean);
}

const n = (value) => (value ? Number(value) : 1);

// Returns { uses, makes, rest?, start? } or null when not understood.
// `rest` is the number of stitches made in each remaining stitch.
function item(text) {
  let m;
  text = text.replace(/^(?:and|then|repeat|work|make)\s+/, "").trim();
  if (
    (m = text.match(
      /^\((.+)\)\s*(?:x\s*(\d+)|(?:repeat )?(\d+)\s*(?:x|times))(?: around| across)?$/,
    ))
  ) {
    const inner = total(m[1]);
    const times = Number(m[2] || m[3]);
    return inner && !inner.rest && !inner.start
      ? { uses: inner.uses * times, makes: inner.makes * times }
      : null;
  }
  if (
    (m = text.match(
      new RegExp(`^(\\d+) ${ST} (?:in|into) (?:a |an |the )?(?:mr|ring)$`),
    ))
  )
    return { uses: 0, makes: n(m[1]), start: true };
  if ((m = text.match(new RegExp(`^mr,? ?(\\d+) ${ST}$`))))
    return { uses: 0, makes: n(m[1]), start: true };
  // One or more stitches in every remaining stitch.
  if (
    (m = text.match(
      new RegExp(
        `^(?:(\\d+) )?(${ST}|inc)(?: (?:in|into) (?:each|all)(?: remaining)?(?: st)?)?(?: (?:around|across|to end))$`,
      ),
    )) ||
    (m = text.match(
      new RegExp(
        `^(?:(\\d+) )?(${ST}|inc) (?:in|into) (?:each|all)(?: remaining)? st$`,
      ),
    ))
  ) {
    const inEach = / (?:in|into) (?:each|all)/.test(text);
    if (m[1] && !inEach) return null;
    return { uses: 0, makes: 0, rest: n(m[1]) * (m[2] === "inc" ? 2 : 1) };
  }
  if (/^dec(?: around| across)$/.test(text))
    return { uses: 0, makes: 0, rest: 0.5 };
  if (
    (m = text.match(
      new RegExp(
        `^(\\d+) ${ST} (?:in|into) (?:the )?(?:next|same|first|last)(?: st)?$`,
      ),
    ))
  )
    return /same/.test(text) ? null : { uses: 1, makes: n(m[1]) };
  if (
    (m = text.match(
      new RegExp(
        `^(${ST}|inc|dec) (?:in|into|over) (?:each of )?(?:the )?(?:next|first|last)(?: (\\d+))?(?: st)?$`,
      ),
    ))
  ) {
    const k = n(m[2]);
    if (m[1] === "inc") return { uses: k, makes: 2 * k };
    if (m[1] === "dec") return k === 2 ? { uses: 2, makes: 1 } : null;
    return { uses: k, makes: k };
  }
  if ((m = text.match(new RegExp(`^(?:(\\d+) )?(${ST}|inc|dec)$`)))) {
    const k = n(m[1]);
    if (m[2] === "inc") return { uses: k, makes: 2 * k };
    if (m[2] === "dec") return { uses: 2 * k, makes: k };
    return { uses: k, makes: k };
  }
  if ((m = text.match(/^(?:sk|skip)(?: (?:the )?next)?(?: (\d+))?(?: st)?$/)))
    return { uses: n(m[1]), makes: 0 };
  return null;
}

function total(text) {
  const parts = split(text);
  if (!parts?.length) return null;
  const sum = { uses: 0, makes: 0 };
  for (const part of parts) {
    const v = item(part);
    if (!v) return null;
    if (
      (v.rest !== undefined && sum.rest !== undefined) ||
      (v.start && parts.length > 1)
    )
      return null;
    sum.uses += v.uses;
    sum.makes += v.makes;
    if (v.rest !== undefined) sum.rest = v.rest;
    if (v.start) sum.start = true;
  }
  return sum;
}

// previous: stitches available from the step before (null when unknown).
export function readStep(raw, previous, terminology = "US") {
  let t = normalise(raw, terminology);
  const foundation = t.match(
    new RegExp(
      `^ch (\\d+), ${ST} in (?:the )?(?:2nd|second) ch from (?:the )?hook,? and (?:in )?each (?:remaining )?ch(?: across)?(?:, turn)?,?$`,
    ),
  );
  if (foundation) return { uses: null, makes: Number(foundation[1]) - 1 };
  // Turning chains and joins do not count as stitches in these drafts.
  t = t
    .replace(/^ch \d+,? (?:and )?(?:turn,? )?/, "")
    .replace(/^turn,? /, "")
    .replace(
      /(?:, ?(?:turn|ch \d+(?: and)?,? turn|(?:join|sl st)[^,()]*|fasten off))*,?\s*$/,
      "",
    );
  const v = total(t);
  if (!v) return null;
  if (v.start) return { uses: null, makes: v.makes };
  if (v.rest === undefined) return { uses: v.uses, makes: v.makes };
  if (previous == null) return null;
  const left = previous - v.uses;
  const makes = v.makes + left * v.rest;
  if (left < 0 || !Number.isInteger(makes)) return null;
  return { uses: previous, makes };
}

// steps: [{ text, count }]. Fills in a missing count when it can be worked out.
export function checkPiece(name, unit, steps, terminology = "US") {
  const issues = [];
  let previous = null,
    checked = 0;
  const label = unit === "row" ? "row" : "round";
  const result = steps.map((step, i) => {
    const read = readStep(step.text, previous, terminology);
    let count = step.count;
    if (read) {
      const where = `${name}, ${label} ${i + 1}`;
      checked++;
      if (read.uses != null && previous != null && read.uses !== previous)
        issues.push(
          `${where}: the instructions use ${read.uses} stitches, but the ${label} before has ${previous}.`,
        );
      if (count == null) count = read.makes;
      else if (read.makes !== count)
        issues.push(
          `${where}: the instructions make ${read.makes} stitches, but the pattern says ${count}.`,
        );
    }
    previous = count ?? null;
    return { ...step, count };
  });
  return { steps: result, issues, checked };
}
