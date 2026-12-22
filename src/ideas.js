import { validYarnPhoto } from "./yarn-photo.js";

// A design idea in the maker's notebook: words, an optional resized photo,
// and (once started) the project it became.
export function validIdea(i) {
  return (
    !!i &&
    typeof i.id === "string" &&
    typeof i.text === "string" &&
    i.text.trim().length > 0 &&
    i.text.length <= 5000 &&
    validYarnPhoto(i.photo) &&
    typeof i.created === "string" &&
    (i.projectId === undefined || typeof i.projectId === "string")
  );
}

export const ideaTitle = (text = "", max = 48) => {
  const first = text
    .trim()
    .split(/\n|[.!?](\s|$)/)[0]
    .trim();
  return first.length > max ? first.slice(0, max - 1).trimEnd() + "…" : first;
};

// Shortcut buttons for the row writer. These are typing shortcuts only;
// they never add stitches to the guide catalogue.
export const commonStitchKeys = [
  "sc",
  "hdc",
  "dc",
  "tr",
  "inc",
  "dec",
  "ch",
  "sl st",
];
export const moreStitchKeys = [
  "magic ring",
  "sc2tog",
  "inv dec",
  "FLO",
  "BLO",
  "FPdc",
  "BPdc",
  "bobble",
  "popcorn",
  "puff",
  "cluster",
  "V-st",
  "shell",
  "picot",
  "ch-sp",
  "sk",
  "rep",
  "tch",
];

// Insert a shortcut at the end of a row, adding a space when needed.
export function appendToken(text, token, { raw = false } = {}) {
  if (raw) return text + token;
  return (text && !/[\s([]$/.test(text) ? text + " " : text) + token;
}
