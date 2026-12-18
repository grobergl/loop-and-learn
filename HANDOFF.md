# Loop & Learn handoff

## Product goal

This is a personal crochet companion being prepared as a Christmas gift. The
maker wants to use it from an Android Home Screen, primarily to choose or
create crochet patterns, manage yarn, and track projects. For the first gift
version, studio data stays in one browser on one device. Account login and
cross-device sync are future work.

## Current gift work

Draft PR #7: https://github.com/grobergl/loop-and-learn/pull/7

The draft adds Android web-app metadata/icons, an Android share-sheet handoff
for pattern prompts and photos when supported, a separate copy path for the
ChatGPT Project workflow, a downloadable ChatGPT Project instruction guide,
and clearer pattern-import cleanup. The pattern prompt offers a quick draft
with stated assumptions or a guided process that asks one question at a time.

The current PR contains source and public assets. It is not merged or live.
Generated `docs/` output has not yet been added to the PR, so the public Pages
site remains unchanged. Both `npm run build` and `npm run build:pages` passed
locally. Feature tests were not run. Android sharing/install have not been
verified on a physical phone. Do not say the PWA is live or phone-tested.

## AI pattern workflow

The app prepares an import-formatted prompt. The maker can share prompt/photo
through Android's share sheet or copy the request and paste it into a ChatGPT
Project. Sharing to ChatGPT may start a regular chat instead of the saved
Project; the copied prompt includes the essential workflow instructions. The
maker returns the full response to Loop & Learn's full-pattern importer, which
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
cannot host the optional Node AI server. Automatic AI drafting requires a
separately configured server-side provider key and should not be exposed
publicly without authentication, usage controls, and per-user authorization.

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
