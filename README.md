# Stitchbook

(Formerly Loop & Learn.)

[Open the website](https://grobergl.github.io/stitchbook/) · [Source repository](https://github.com/grobergl/stitchbook)

Crochet planning app for choosing or creating patterns, organizing yarn, and
tracking projects.

## Try the app without installing anything

Open the standalone HTML download in a modern browser. It includes its fonts,
illustrations, and application code. The app saves one maker's studio in that
browser. It does not have separate sign-ins or cross-device sync yet.

Before replacing an earlier version, open Studio settings and export a JSON
backup. In this version, restore that backup and explicitly confirm replacing
the sample studio. Version 1 backups and single-color projects are supported.
Browser storage for local HTML files varies by browser; keep exported backups.
Clearing browser data removes locally saved work. Reference pictures use
storage too; the app reports save failures rather than claiming success.

New project is available from Home, the project list, and the pattern library.

## Working on a project (phone-first)

An open project has four tabs: **Work**, **Pattern**, **Yarn**, and **Notes**.

- **Work** shows the current row or round in large type, its stitch count when
  the pattern gives one, the stitch abbreviations used, and the next two steps.
  **Done** (pinned at the bottom) checks off the current step; **Undo** unchecks
  the most recent one. Multi-piece patterns show a piece picker and keep their
  in-order rule. When everything is checked, the button becomes Finish project.
- **Pattern** lists every step with large check circles. Leading finished steps
  fold into one "Rounds 1–4 done" line. Setup, finishing, and the pattern's
  stitches (with Learn / I know this stitch) are here.
- **Yarn** holds materials, reservations, hook, supplies, and any reference
  picture. **Notes** saves as you type.

**Idea notebook (Home):** jot down a design idea or start from a photo
(resized on the device, never sent anywhere unless you share it). Each idea
can become a project two ways: **Get an AI pattern draft** opens Design
something new with the idea and photo filled in; **Write rows as I go** sets up
a project whose pattern is written one row or round at a time on the Work tab.
The row writer has stitch shortcut buttons (common stitches, More stitches…,
and the maker's own saved shortcuts), a numbers/symbols pad, a stitch counter,
Same as last, and Undo (which puts the last step back in the box). Done writing
turns it into a normal pattern and saves a copy to the pattern library. Ideas
and own-stitch shortcuts are included in backups. Own-stitch shortcuts are
typing aids only; they are not added to the stitch guide catalogue.

Home shows the most recently worked project first, other active projects, a
yarn shortfall alert, delivery reminders, and pattern suggestions. New makers
are still invited to set up a crochet profile (habits, stitches they know,
terminology).

**Text size** (Studio settings): Default, Large, or Extra large. It scales text
across the app, is saved on this device only, and is not part of backups.
Saved studio data keeps its original browser storage key, so renaming the app
does not lose projects.

## Three ways to start

1. **Choose a pattern:** choose from built-in or maker-added patterns, including
   a difficulty filter. Give the project its own name and materials.
2. **Paste my pattern:** paste or type instructions. Enter separates checkable
   rows/rounds; `Round 1:`, `Row 1:`, Markdown bullets, and numbered lists work.
   `Rounds 3–5: sc around` expands into three separate rounds. Preview and edit
   before saving. `#` headings are ignored; put essential setup/finishing notes
   into the fields provided. Declaring source terminology is the maker's job.
3. **Design something new:** describe the project (quick buttons add Size,
   Colors, Who it's for, Yarn I have, and Style lines) and optionally take or
   choose a picture. Pictures of any size up to 15 MB are resized on the device
   before saving. Difficulty and terminology sit under a collapsed setting.
   The main button sends the request (and picture) through the phone's share
   menu; copying for a ChatGPT Project is under "More ways to get a draft."
   With the AI helper connected, the main button generates a draft instead.
   Choose "Next" to paste the returned reply into the importer, or to write
   instructions yourself. A picture is for a crochet interpretation, not exact
   reconstruction of hidden construction. Projects with a picture keep the
   `photo` source; projects without one keep `idea`.

## Use on an Android phone

The hosted app can be added to the Android Home Screen from Chrome. Open the
app site, use Chrome's menu, and choose **Install app** or **Add to Home screen**
(the wording depends on the device). The app opens from its own icon. It still
needs an internet connection to load or send requests to an AI app.

Studio records are saved in that browser on that device. There is no sign-in or
cross-device sync. Export a JSON backup from Studio settings to keep a copy.

For a reusable ChatGPT pattern helper, create a ChatGPT Project and use the
downloadable `crochet-pattern-helper-chatgpt.md` instructions. If a project is
shared from a school or managed account, its sharing settings may restrict who
can join. The maker can create the Project in their own account and add the
same instructions instead.

The idea/photo paths never fabricate generated output. Without a configured
AI helper, Generate an AI draft is disabled and explains what is missing.
User-entered or AI-generated patterns need human review and test crocheting.

## Icons, sidebar, and whole-pattern replies

Project pictures are fixed category symbols: bunny for Plushies, shirt for
Clothing, house for Home, bag for Accessories, and shapes for Other. Changing
the category changes the icon automatically, including in the pattern editor.
Symbols do not claim to depict the finished project. No image service is used.
The desktop sidebar uses compact spacing; decoration yields at short window
heights so the profile stays visible. The main content scrolls independently.

The editor includes “Paste a full AI reply or written pattern.” Paste the whole
response there and choose “Organize reply into fields.” It separates Pattern
details, Materials, Notes, Instructions, and Finishing. Recognised hook/weight/
terminology fields and per-color total yard estimates are filled in. Only the
Instructions section becomes numbered rows/rounds. Review the preview and
fields: this is a heading-based importer, not a guarantee for arbitrary prose.
The copied AI prompt requests those same headings and total yards per color.

## Personal setup

The dashboard offers a four-step setup: crochet rhythm, stitch familiarity,
preferences, and optional supplies. Habits include unfinished projects,
occasional work, weekly work, and starting/making one or more projects most
weeks. Multiple habits may be selected. Frequency/years alone do not set level.

A transparent starting-level suggestion uses selected mastered stitches and
reported construction experience. The maker can override it and choose
relaxing projects or challenges. All difficulties remain accessible. The
small built-in library currently tops out at Confident beginner; advanced
makers can add their own patterns. Recommendations rank the available
collection by interests, stitch familiarity, level, and learning preference.

US-first / UK-first preferences affect stitch names and supported instruction
terms. The original source terminology is retained and shown when different.
This is a glossary conversion, not a translator for arbitrary pattern syntax.
The written stitch guides remain clearly labeled US source material.

Hooks, supplies, and free-text details are optional. They are a personal
checklist, not counted stock that is automatically consumed. Stitch mastery
is always chosen by the maker, never inferred from project completion.

## A growing stitch library

Twenty-four written guides include the nine foundation/shaping techniques and
bobble, shell, puff, popcorn, clusters, post stitches, picot, reverse single
crochet, waistcoat, spike, V stitch, moss stitch, and granny clusters. Stitch
recipes vary; the guide examples do not override a pattern's stitch key.

Setup offers essentials first and an optional expanded texture/advanced list.
My stitches starts with foundation stitches and grows when projects require
recognised catalogue stitches or the maker selects familiarity. Discover
shows the rest of the catalogue. Pasted text selects likely stitches for the
maker to review; it cannot identify every abbreviation or unknown stitch.
Project creation and project details invite the maker to learn an unfamiliar
stitch or explicitly mark it known. Saving/finishing never assumes mastery.
A starting Advanced suggestion now also considers texture familiarity; levels
remain editable preferences rather than certifications.

## Materials and progress

Each project has an editable pattern snapshot and multiple color roles. Each
role has a yarn weight, estimated yardage, and an actual stash yarn ID or
explicit Need to buy status. Add yarn inside creation, change assignments in
Edit project, and add or remove color roles. Custom library patterns preserve
color-role requirements for reuse, without forcing old stash assignments.

Reservations aggregate across projects and across color roles using the same
yarn. They do not subtract from on-hand stock. Availability is on hand minus
active reservations; shopping shortages are max(0, reserved minus stock).
Unassigned colors appear as their full estimated requirement in the shopping
list. A weight match does not verify fiber, gauge, or suitability.

At completion, enter actual use for each color. Combined use of the same yarn
must not exceed stock. Stock is deducted once and reservations released.
Completion is irreversible in this version. Canceling releases reservations
without consuming yarn. Reassign purchased yarn before recording its use.

Each project keeps its own instructions; editing a project does not rewrite
the library or another project. If instructions change after progress was
recorded, saving requires explicit confirmation to reset the checked rows.
Row/round percentage is not an estimate of time, material use, or difficulty.

The jellyfish prototype is a multi-piece pattern with Bell, Tentacles, Face,
and Assembly sections. Each piece has its own ordered checklist, and the maker
can begin with any piece. Later steps stay locked until earlier steps in that
piece are complete; completed steps cannot be unchecked. The overview shows
each piece's status and combines completed steps for overall progress. Existing
single-piece patterns keep their original checklist behavior. The jellyfish
sample has not been independently test-crocheted.

## Purchases and deliveries

In Yarn stash, choose **Record a purchase** on a yarn card, or use the button
beside search. Type a new yarn's name and fill in its color and weight in that
same form, or type to find an existing yarn and choose **Use this yarn**.
You do not need to use Add yarn first, even with an empty stash. New yarn and
its purchase are saved together. Add yarn remains available to list yarn you
already own without recording a purchase.

Choose **Total yards** or **Skeins**. Total yards means additional yards
purchased, not the new stock total. For skeins, enter both the number purchased
and yards per skein from the label; the app calculates and saves total yards.
Store and purchase notes are optional.

New-yarn purchases and the Add/Edit yarn form accept an optional photo or
screenshot. Use **Upload photo or screenshot**, or **Take a photo** on a device
that supports camera capture. JPG, PNG, and WebP files up to 15 MB are resized
locally before saving. The yarn card, repeat-purchase preview, and shopping
list display the saved photo. Photos are included in studio JSON backups and
can be replaced or removed in Edit yarn. They do not change stock or project
reservations. Color names remain searchable; the color picker is tucked under
**Optional fallback color** for yarn without a photo or small color indicators.
Photos stay in browser storage; no image service or AI connection is involved.

- **Purchased — I have it:** save the dated purchase and add its yards to stock.
  The date field is **Date received**.
- **Purchased — awaiting delivery:** save the order without changing stock.
  Optionally enter **Expected delivery**. New yarn awaiting delivery starts
  with 0 yards on hand.
- **Purchase history:** view all purchases or one yarn's history, filter by
  status, change an expected date, or mark an awaiting purchase received.

Dashboard reminders ask whether yarn has arrived on or after its expected
date. **Still waiting** postpones that reminder until the next calendar day;
**Change expected delivery** reschedules it. Clearing the expected date turns
off date reminders while keeping the order in the awaiting list. Reminders
appear only while the app is open; no email or background notifications run.

Mark received only after the full purchase arrives. Receipt adds its yards
once, records the receipt date, and releases the delivery reminder. It does
not change project reservations. Availability and shortages recalculate from
the updated stock. Awaiting quantities appear separately on stash cards and
shopping lists; they are not subtracted from the physical-stock shortage.

History is included in studio JSON backups. Old backups gain an empty history
without inventing past purchases or changing stock. Restoring a backup does
not add its received purchases to stock a second time. Yarn linked to project
or purchase history cannot be deleted; use a stock correction to mark it used
up. This version does not support partial receipts, purchase deletion, or
returns. Gift lists, surprise mode, and shared purchase tracking remain
planned features; purchase records currently stay in this browser.

## Work on the source

Requires Node 22.12+ (tested with Node 24). Run from this folder:

```sh
npm ci
npm run dev -- --port 5173
```

For a local static build or a new downloadable app:

```sh
npm run build
npm run build:standalone
```

Standard web assets are in `dist/`. The complete downloadable file is
`standalone/index.html`. No cloud preview settings are needed for that file.
The cloud machine's localhost is not a browser link on another computer.

## Optional automatic AI drafting

Copy-and-paste workflows never need this. For drafts inside the app, a private
Cloudflare Worker holds a free Google Gemini key: follow `worker/SETUP.md`,
then connect each device under Studio settings → AI pattern drafts. The address
and passcode stay on that device and are not part of backups.

The request (`src/pattern-prompt.js`) includes the idea, optional picture,
difficulty, terminology, and the maker's hooks, supplies, known stitches, and
free yarn. Gemini must fill in a fixed form. `src/stitch-check.js` then checks
the arithmetic of every step it can read. If something does not add up, the
draft is sent back once for correction, and remaining problems are listed for
the maker. The check cannot judge shape, size, fit, or special stitches.

If the main model is busy or out of free requests, a lighter Gemini model is
tried. On the free plan Google may use and review what is sent.

To run it on your own computer instead, copy `.env.example` to `.env`, set
`GEMINI_API_KEY`, run `npm run build` and `npm start`, and open the printed
address. That local server has no passcode, so keep it local.

Tests use a mocked provider; they do not prove a live Gemini request works.

## Checks

```sh
npm test
npx playwright test
```

Start Vite on port 5173 and the optional Node server on 4174 before browser
checks. Tests use an isolated Chromium context; they do not change the maker's
saved browser data. The Playwright config uses `/usr/bin/chromium`; adjust to
your installation or install Playwright's browser on another computer.

## Source map

- `AGENTS.md`: durable instructions, business rules, boundaries, and checks.
- `HANDOFF.md`: current state, delivery workflow, and what to provide next chat.
- `src/main.jsx`: navigation, studio state, dashboard, and pages.
- `src/ProjectForms.jsx`: all four starts, instruction editor, color assignments.
- `src/Profile.jsx`: optional personal setup.
- `src/project.js`: instruction parsing, glossary, profiles, backup validation.
- `src/model.js`: reservations, shortages, and actual yarn consumption.
- `src/purchases.js`: purchase validation, receipt, pending quantities, and reminder dates.
- `src/yarn.js`: shared yarn weights and validation of newly purchased yarn.
- `src/YarnPhoto.jsx` and `src/yarn-photo.js`: optional photo upload, local resizing, and photo validation.
- `src/Purchases.jsx`: purchase forms, history, receipt, and delivery reminders.
- `src/Modal.jsx`: dialogs, stash forms, stitch guides, backups, and completion.
- `src/data.js`: original sample patterns, stitches, and demonstration records.
- `src/ai-service.js`, `src/pattern-prompt.js`, `src/stitch-check.js`: AI request, form, and stitch math.
- `src/ai-connection.js`: saved helper address and passcode on this device.
- `worker/` and `server.mjs`: hosted (Cloudflare) and local AI helper.
- `tests/`: business checks, browser workflows, and mocked AI contract checks.

## Publishing and future connections

The app source is published to https://github.com/grobergl/stitchbook (formerly loop-and-learn).
GitHub reported a successful Pages deployment for the app build on 2026-11-24.
The build environment cannot directly open grobergl.github.io under its
network policy; the live rendered page has not been visually inspected here.
Read DEPLOY.md for GitHub Pages setup. `npm run build:pages` creates a complete
static website in docs/. GitHub Pages must be enabled for main /docs before
that website is live; never assume a source upload itself proves publication.
Pages cannot run the AI helper; it is hosted separately on Cloudflare. Static/manual workflows work.

Supabase authentication/database storage are not yet connected. A real
multi-user version needs data ownership and row-level access policies, not a
local profile switcher. Preserve local records during that migration. Private
Page attachments remain available for standalone and source downloads.
