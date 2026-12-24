// The private AI helper's address and passcode. Saved on this device only:
// never part of studio data or backups.
const KEY = "stitchbook.aiHelper";
// Prefilled in settings, so only the passcode must be typed. Not a secret.
export const DEFAULT_HELPER_URL =
  "https://stitchbook-ai.lucyalevie.workers.dev";

export function cleanHelperUrl(value) {
  let url;
  try {
    const text = value.trim();
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    throw Error(
      "Enter the helper address, like https://stitchbook-ai.name.workers.dev",
    );
  }
  const local = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !local)
    throw Error("The helper address must start with https://");
  if (!local && !url.hostname.includes("."))
    throw Error(
      "Enter the helper address, like https://stitchbook-ai.name.workers.dev",
    );
  return url.origin;
}
export function readHelper(storage = globalThis.localStorage) {
  try {
    const v = JSON.parse(storage?.getItem(KEY));
    return typeof v?.url === "string" &&
      typeof v?.passcode === "string" &&
      v.passcode
      ? { url: cleanHelperUrl(v.url), passcode: v.passcode }
      : null;
  } catch {
    return null;
  }
}
export function saveHelper(helper, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(helper));
}
export function forgetHelper(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(KEY);
  } catch {}
}
async function call(helper, path, options = {}, fetchImpl = fetch) {
  let r, data;
  try {
    r = await fetchImpl((helper?.url || "") + path, {
      ...options,
      headers: {
        ...options.headers,
        ...(helper ? { Authorization: `Bearer ${helper.passcode}` } : {}),
      },
    });
  } catch (e) {
    throw Error(
      e.name === "TimeoutError"
        ? "The AI took too long to answer. Your description is still here; try again."
        : "The AI helper could not be reached. Check the internet connection and try again.",
    );
  }
  try {
    data = await r.json();
  } catch {
    throw Error("That address did not answer like the Stitchbook AI helper.");
  }
  if (r.status === 401 && path !== "/api/status")
    throw Error(
      "The saved passcode was not accepted. Update it in Studio settings.",
    );
  if (!r.ok)
    throw Error(data?.error || "The AI helper could not create a draft.");
  return data;
}
export async function connectHelper(url, passcode, fetchImpl) {
  // Header values must be plain characters; this also catches smart quotes.
  const code = passcode.trim();
  if (!/^[\x21-\x7e]+(?: [\x21-\x7e]+)*$/.test(code))
    throw Error(
      "Enter the passcode using plain letters, numbers, and symbols.",
    );
  const helper = { url: cleanHelperUrl(url), passcode: code };
  const s = await call(
    helper,
    "/api/status",
    { signal: AbortSignal.timeout(20000) },
    fetchImpl,
  );
  if (!s?.aiReady)
    throw Error("That address did not answer like the Stitchbook AI helper.");
  return helper;
}
export async function requestDraft(input, helper = readHelper(), fetchImpl) {
  const data = await call(
    helper,
    "/api/generate",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(280000),
    },
    fetchImpl,
  );
  if (!data?.pattern) throw Error("The AI helper could not create a draft.");
  return data;
}
