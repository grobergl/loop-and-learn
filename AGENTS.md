# Stitchbook project instructions (formerly Loop & Learn)

## Purpose and context

Help crocheters choose or create projects, plan materials, follow editable
patterns, organize yarn, and grow stitch skills. The near-term product goal is
a phone-friendly companion for one maker; saved studio data remains local to
one browser until account sync is deliberately implemented.
Read README.md and inspect relevant source before proposing code changes.
State what you inspected, what you will change, and an observable success
criterion before editing application code. Keep changes within the request.

## Current capabilities and connection limits

Three creation paths exist: library, pasted pattern, and "Design something new"
(a description with an optional picture, saved as source idea or photo).
Pasted text is organized locally; Enter separates instructions. Labeled
ranges can expand into individual rows or rounds. The maker can correct them.
Idea/photo paths save the brief/reference and allow manual instructions or
copying a request to an AI chat. Automatic AI drafts need the private helper
(worker/, on Cloudflare) or the local Node server, with a server-side
GEMINI_API_KEY. Never claim generated instructions when no AI
call occurred. The adapter has mocked contract tests, not live-provider proof.
Real sign-ins, separate authenticated makers, database sync, and Supabase
integration are not implemented. The current studio is one maker per browser.
GitHub repository: grobergl/stitchbook (renamed from loop-and-learn). A push is not proof the website is live.
Confirm GitHub Pages deployment and the served build. Do not claim a ZIP upload
configures any service.

## Profile and recommendations

Ask about crochet habits, including unfinished and occasional projects; allow
multiple descriptions. Years/frequency alone do not establish skill level.
The maker selects stitch familiarity. Suggest a level transparently and let
them override it. Keep all difficulty levels accessible, including simple
projects for experienced makers. Do not automatically mark skills mastered.
Interests and learning preferences inform recommendations. The small library
may not contain advanced projects; do not present basic patterns as advanced.
Supplies and hook setup are optional. Supply notes are not measured inventory.

## Pattern and terminology rules

Keep the source pattern's declared US or UK terminology. Show the maker's
preferred system first, with the source/equivalent labeled. The built-in
guides retain their labeled US source. Do not guess ambiguous source terms.
Samples and AI drafts have not been independently test-crocheted. Label yarn
estimates and unverified AI output. Do not promise exact photo reconstruction.
A project has its own pattern snapshot. Editing it must not change another
project or the library original. Ask explicitly before clearing checked rows
when instructions change. Row progress does not mean time or yarn progress.

## Interface and import expectations

Phone-first project page: Work / Pattern / Yarn / Notes tabs, pinned Done and
Undo, 17px phone body text, 13px minimum text, 44px minimum tap targets. Text
size (default/large/xl) is a device setting in localStorage "stitchbook.textSize";
keep studio data under the original "loop-and-learn.v1" key.
Idea notebook: state.ideas ({id, text, photo?, created, projectId?}); photos use
the yarn-photo resize/validation. A "write as you go" project has writing:true
and may have zero instructions only while writing and active; every other
pattern (and every library pattern) still needs at least one. Done writing
saves the snapshot to customPatterns. state.customStitchShortcuts are typing
shortcuts, never catalogue stitches.
Use fixed category icons everywhere: bunny/Plushies, shirt/Clothing,
house/Home, bag/Accessories, shapes/Other. They are category symbols, not
finished-project images. Keep the desktop profile accessible at short window
heights by reducing decorative spacing; let the main content scroll.
The full-pattern importer must separate materials, assumptions, setup, and
finishing from numbered crochet instructions. Keep the copied AI prompt in
agreement with its supported headings. Preserve the original reply until
import succeeds and invite review of ambiguous or missing fields.
The personal stitch library grows from recognised project requirements or
explicit familiarity selections. Offer Learn / already known choices; never
infer mastery. The catalogue has 24 guides; unknown stitches are not silently
invented. Include textured techniques in optional onboarding assessment.

## Yarn and project records

Projects link to stash yarn by stable IDs. Each color role has an estimated
quantity and a selected yarn record or an explicit need-to-buy entry.
Weight compatibility does not guarantee suitable fiber, color, or gauge.
Active projects reserve estimated yarn; reservations do not reduce stock.
Aggregate reservations for every project/color using the same yarn record.
Unassigned colors become shopping needs. Keep shortages separate by yarn.
Adding yarn, changing assignments, or revising estimates must recalculate
availability. Exclude the edited project's old reservation from its preview.
Canceling releases reservations without consuming yarn.
Finishing deducts confirmed actual use once per yarn record and releases all
reservations. Combine uses of the same yarn before validating stock limits.
Reject missing/negative usage and spending more yarn than is on hand.

Purchase history links to yarn IDs. Awaiting deliveries never count as on-hand
stock or reduce the physical-stock shortage. Record receipt explicitly and
credit purchased yards only once, updating history and stock together.
Expected arrival dates only prompt the maker; they never prove receipt.
Reminders are in-app and use the maker's local calendar dates. Preserve purchase
history in backups; older backups upgrade to empty history without replaying
stock additions. Keep yarn linked to purchase history from being deleted.
Gift sharing and surprise mode are planned, not connected capabilities.
Record a purchase must support typing a new yarn directly, without requiring
Add yarn first. Create its yarn record and purchase together; failed or canceled
forms must not leave empty yarn records. Repeat purchases can explicitly link
to an existing yarn ID. For skein-based entry require yards per skein from the
label; never guess a conversion. Show Expected delivery only for awaiting
purchases and Date received for yarn already in hand.
Yarn photos/screenshots are optional. Resize JPG/PNG/WebP uploads locally, save
them with the yarn, and preserve them through edits and backup restore. Keep
the previous photo if a replacement fails; canceling a form must not save it.
Photo changes never alter stock or reservations. Keep a fallback color and
color name; never infer yarn identity, fiber, quantity, or suitability from a
photo. Camera capture depends on the device; automated file-upload checks are
not proof of a live camera test. No image service is connected for these photos.

## Boundaries and persistence

Preserve unrelated work and existing records. Maintain compatibility with
version 1 JSON backups and single-color projects. Never silently reset a
studio during an upgrade. Show a save error if browser storage is full.
Use isolated test contexts; do not alter the maker's real browser records.
Ask before deleting stored data, adding paid services, or changing access to
public. A user confirming a specific cancellation or restore authorizes it.
Keep AI keys on the server, out of browser code, exports, logs, and Git.
The Node AI server is local only. The hosted Cloudflare helper is for one
household: free Gemini plan with billing off, and a shared passcode. Paid keys
or more makers require real authentication and per-user authorization first.
The helper address and passcode live in localStorage "stitchbook.aiHelper",
never in studio data or backups. After changing worker/index.js or the src/
files it imports, run npm run build:worker and redeploy the bundle.
Future-feature notes are context, not blanket authorization to implement them.

## Verification and delivery

Use npm test for business calculations, parsing, migration, and AI contracts.
Check affected browser flows for interface changes, including awkward cases.
Run npm run build and npm run build:standalone before delivering app changes.
For GitHub publication run npm run build:pages, then commit source and docs/
together. Keep public uploads free of .env and personal backup/image files.
Report passed/failed checks and distinguish mocked tests from live services.
Do not call unavailable UI settings verified. Deliver a current standalone
HTML plus source ZIP through the existing private download Page. Update its
instructions and known limits. Include AGENTS.md and HANDOFF.md in the ZIP.
