# Stitchbook handoff (formerly Loop & Learn)

## Product goal

This is a personal crochet companion being prepared as a Christmas gift. The
maker wants to use it from an Android Home Screen, primarily to choose or
create crochet patterns, manage yarn, and track projects. For the first gift
version, studio data stays in one browser on one device. Account login and
cross-device sync are future work.

## Stitchbook redesign (Dec 2026)

Part 1 (#11): new look (Plus Jakarta Sans, plum/green), rem-based type
with a 13px floor and a device text-size setting, new Home, and the tabbed
project page (Work / Pattern / Yarn / Notes). Part 2: Idea notebook (Home)
and "Write rows as I go" (RowWriter on the Work tab; see README and AGENTS). New studios start empty (freshState); browser
specs seed the sample studio through tests/fixtures.js, and
tests/fresh-start.spec.js covers a real first launch. All 31 browser specs and
41 unit tests pass (run `npx vite --port 5173 --host 127.0.0.1`, then
`npx playwright test`).

## AI drafts inside the app (3.2.0)

"Generate an AI draft" now uses Google Gemini through a private Cloudflare
Worker (`worker/`), protected by a passcode. Drafts arrive as a fixed form, the
stitch math is checked, and multi-piece projects get one checklist per piece.
Piece steps can be edited before saving and in Edit project. Tests use a mocked
provider. The Worker is deployed at https://stitchbook-ai.lucyalevie.workers.dev
(DEFAULT_HELPER_URL in `src/ai-connection.js`) and its setup page reported both
secrets set on December 22, 2026. Still to do: make one real draft from the
live site, then connect on the Android phone.

## Current gift work

PR #7, https://github.com/grobergl/stitchbook/pull/7, was merged by the
maker on December 18, 2026.

It added Android web-app metadata and icons, an Android share-sheet handoff
for pattern prompts and photos when supported, a separate copy path for the
ChatGPT Project workflow, a downloadable ChatGPT Project instruction guide,
and clearer pattern-import cleanup. The pattern prompt offers a quick draft
with stated assumptions or a guided process that asks one question at a time.

The public Pages deployment was verified after that merge. The app now lives at
https://grobergl.github.io/stitchbook/ (the repository was renamed from
loop-and-learn).

An install button appears in Settings when Chrome offers one, with steps for
installing from Chrome's menu otherwise. This is included in the 3.1.0 build in
`docs/` (#14). Still to do: confirm the live site serves 3.1.0, then check
installing and sharing on a physical Android phone.

## AI pattern workflow

The app prepares an import-formatted prompt. The maker can share prompt/photo
through Android's share sheet or copy the request and paste it into a ChatGPT
Project. Sharing to ChatGPT may start a regular chat instead of the saved
Project; the copied prompt includes the essential workflow instructions. The
maker returns the full response to Stitchbook's full-pattern importer, which
separates pattern details, materials, setup, numbered instructions, and
finishing. Review the imported fields. AI drafts are untested; the prompt can
encourage arithmetic checks but cannot guarantee a correct pattern.

The guide references Craft Yarn Council terminology, stitch-count, turning-
chain, gauge, and yarn-weight standards. A pattern's quality still needs
independent review and preferably test-crocheting.

## Technical limits

The app currently saves one studio to browser storage. It has no sign-in,
database sync, or cross-device account. Clearing browser data can remove work;
JSON export/restore is available. GitHub Pages serves static assets only and
cannot host the AI helper, which runs on Cloudflare. It is meant for one
household on a free Gemini key; a paid key or more makers needs real
authentication, usage controls, and per-user authorization.

The existing downloadable app includes local workflows. Photos and saved
records live in the browser and must not be committed to Git. Never put API
keys in browser code, backups, logs, or source control.

## Delivery and checks

Read `AGENTS.md` before coding. Preserve existing projects and saved progress.
Do not run feature tests unless the user asks. Before app delivery, run
`npm run build` and `npm run build:standalone`; for a Pages update also run
`npm run build:pages` and commit source plus generated `docs/` together. Verify
the actual HTTPS site and Android install/share flows before describing them
as working. The user has asked that changes be reviewable and not merged or
published without their approval.
