// Stitchbook's private AI helper, for Cloudflare Workers.
// Secrets (set in Cloudflare, never in this file):
//   GEMINI_API_KEY        key from Google AI Studio
//   STITCHBOOK_PASSCODE   at least 10 characters, typed once into the app
// Optional variables: ALLOWED_ORIGIN, GEMINI_MODEL
import { generateDraft } from "../src/ai-service.js";

const DEFAULT_ORIGIN = "https://grobergl.github.io";
const MAX_BYTES = 1500000;
const failures = new Map(),
  drafts = new Map();

const digest = async (text) =>
  new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
  );
async function samePasscode(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return x.reduce((diff, v, i) => diff | (v ^ y[i]), 0) === 0;
}
// Best-effort limits: they reset when Cloudflare restarts the Worker.
const recent = (map, key, windowMs) => {
  const list = (map.get(key) || []).filter((t) => Date.now() - t < windowMs);
  if (map.size > 1000) map.clear();
  map.set(key, list);
  return list;
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url),
      origin = request.headers.get("Origin"),
      allowed = env.ALLOWED_ORIGIN || DEFAULT_ORIGIN;
    const headers = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      Vary: "Origin",
      ...(origin === allowed
        ? {
            "Access-Control-Allow-Origin": allowed,
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Authorization, Content-Type",
            "Access-Control-Max-Age": "86400",
          }
        : {}),
    };
    const send = (status, body) =>
      new Response(JSON.stringify(body), { status, headers });
    const passcode = (env.STITCHBOOK_PASSCODE || "").trim(),
      hasPasscode = passcode.length >= 10,
      hasKey = !!env.GEMINI_API_KEY;

    // Opening the address in a browser shows whether setup is finished.
    if (url.pathname === "/" && request.method === "GET")
      return send(200, {
        app: "Stitchbook AI helper",
        aiKey: hasKey ? "set" : "missing: add the secret GEMINI_API_KEY",
        passcode: hasPasscode
          ? "set"
          : "missing or under 10 characters: add the secret STITCHBOOK_PASSCODE",
      });
    if (!["/api/status", "/api/generate"].includes(url.pathname))
      return send(404, { error: "Unknown address." });
    if (origin && origin !== allowed)
      return send(403, { error: "Use the Stitchbook website." });
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (!hasPasscode || !hasKey)
      return send(503, {
        error:
          "The AI helper is not fully set up yet. Check its secrets in Cloudflare.",
      });

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const misses = recent(failures, ip, 900000);
    if (misses.length >= 10)
      return send(429, {
        error: "Too many wrong passcodes. Wait 15 minutes and try again.",
      });
    const given = (request.headers.get("Authorization") || "").replace(
      /^Bearer /,
      "",
    );
    if (!(await samePasscode(given, passcode))) {
      misses.push(Date.now());
      return send(401, { error: "That passcode was not accepted." });
    }
    if (url.pathname === "/api/status")
      return request.method === "GET"
        ? send(200, { aiReady: true })
        : send(405, { error: "Method not allowed." });
    if (request.method !== "POST")
      return send(405, { error: "Method not allowed." });

    const made = recent(drafts, ip, 600000);
    if (made.length >= 10)
      return send(429, {
        error: "Please wait a few minutes before another draft.",
      });
    if (Number(request.headers.get("Content-Length")) > MAX_BYTES)
      return send(413, { error: "The image or request is too large." });
    let input;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BYTES)
        return send(413, { error: "The image or request is too large." });
      input = JSON.parse(raw);
    } catch {
      return send(400, { error: "Invalid request." });
    }
    made.push(Date.now());
    try {
      return send(
        200,
        await generateDraft(input, {
          apiKey: env.GEMINI_API_KEY.trim(),
          model: env.GEMINI_MODEL || undefined,
        }),
      );
    } catch (e) {
      return send(e.status || 500, {
        error: e.status
          ? e.message
          : "The AI helper could not complete this request.",
      });
    }
  },
};
