// Device-level reading size. Saved on this device only (not in studio
// backups), and applied by scaling the root font size.
export const TEXT_SIZES = [
  { id: "default", name: "Default", note: "Comfortable for holding the phone" },
  { id: "large", name: "Large", note: "Easier to glance at" },
  { id: "xl", name: "Extra large", note: "Best for a propped-up phone" },
];
const KEY = "stitchbook.textSize";

export function readTextSize(storage = globalThis.localStorage) {
  try {
    const v = storage?.getItem(KEY);
    return TEXT_SIZES.some((s) => s.id === v) ? v : "default";
  } catch {
    return "default";
  }
}

export function applyTextSize(
  size,
  root = globalThis.document?.documentElement,
) {
  if (!root) return;
  if (size && size !== "default") root.dataset.textSize = size;
  else delete root.dataset.textSize;
}

export function saveTextSize(size, storage = globalThis.localStorage) {
  const value = TEXT_SIZES.some((s) => s.id === size) ? size : "default";
  try {
    storage?.setItem(KEY, value);
  } catch {}
  applyTextSize(value);
  return value;
}
