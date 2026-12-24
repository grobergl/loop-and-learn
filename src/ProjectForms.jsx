import { patternReplyRequest, importPatternReply } from "./pattern-import.js";
import { detectStitches, libraryIds } from "./stitch-library.js";
import React, { useState, useEffect, useId, useRef } from "react";
import { readHelper, requestDraft } from "./ai-connection.js";
import { ReferencePhotoInput } from "./ReferencePhoto.jsx";
import { ideaTitle } from "./ideas.js";
import {
  Plus,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardPaste,
  Sparkles,
  Check,
  Trash2,
  AlertCircle,
  Scissors,
  Upload,
} from "lucide-react";
import {
  allPatterns,
  parseInstructions,
  instructionsText,
  materialsFor,
  projectPattern,
  weights,
  levels,
  stitchName,
} from "./project.js";
import { available } from "./model.js";
import { stitches } from "./data.js";
import { PatternArt } from "./art.jsx";
const uid = () => crypto.randomUUID();
const base = () => ({
  id: uid(),
  name: "",
  subtitle: "A pattern made your way.",
  category: "Plushies",
  occasion: "Just because",
  level: "Beginner",
  yards: 100,
  weight: "4 · Medium",
  hook: "4.5 mm",
  unit: "round",
  terminology: "US",
  color: "#a6b9b0",
  art: "ball",
  stitches: [],
  setup: "",
  finish: "",
  instructions: [],
  source: "paste",
});
export function Field({ label, children, hint }) {
  const id = useId();
  return (
    <label className="field">
      <span>{label}</span>
      {React.cloneElement(children, {
        "aria-label": children.props["aria-label"] || label,
        ...(hint ? { "aria-describedby": id } : {}),
      })}
      {hint && <small id={id}>{hint}</small>}
    </label>
  );
}
export function ErrorMessage({ error }) {
  return error ? (
    <p className="form-error" role="alert">
      <AlertCircle size={16} />
      {error}
    </p>
  ) : null;
}
// One editable text box per piece. Keyed by piece id.
const pieceTexts = (pattern) =>
  Object.fromEntries(
    (pattern.components || []).map((c) => [
      c.id,
      c.instructions.map((r) => r.text).join("\n"),
    ]),
  );
// Pieces whose text was not touched keep their exact original steps.
const withPieceTexts = (pattern, texts) => {
  const before = pieceTexts(pattern);
  return pattern.components.map((c) => {
    if (texts[c.id] === before[c.id]) return c;
    const instructions = parseInstructions(texts[c.id]);
    if (!instructions.length)
      throw Error(`Add at least one step to ${c.name}.`);
    return { ...c, instructions };
  });
};
function PieceEditor({ pattern, texts, setTexts }) {
  return (
    <div className="piece-editor">
      <strong>Pieces</strong>
      <p className="small-print">
        Each line is one checkable step. Put the stitch count in parentheses at
        the end.
      </p>
      {pattern.components.map((c) => (
        <details key={c.id}>
          <summary>
            {c.name}
            <small>
              {texts[c.id].split("\n").filter((x) => x.trim()).length} steps
            </small>
          </summary>
          {c.setup && <p className="small-print">{c.setup}</p>}
          <Field label={`${c.name} steps`}>
            <textarea
              className="pattern-source"
              rows={9}
              value={texts[c.id]}
              onChange={(e) =>
                setTexts((t) => ({ ...t, [c.id]: e.target.value }))
              }
            />
          </Field>
        </details>
      ))}
    </div>
  );
}
function DraftReview({ review }) {
  if (!review) return null;
  return (
    <div className="warning-box draft-review" role="status">
      {review.issues.length ? (
        <>
          <strong>Check these steps before you start</strong>
          <ul>
            {review.issues.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </>
      ) : (
        review.checked > 0 && (
          <strong>
            Stitch math adds up on {review.checked} of {review.total} steps.
          </strong>
        )
      )}
      {review.checked < review.total && (
        <p>
          Steps the app could not count: {review.total - review.checked}. Check
          those yourself.
        </p>
      )}
      <p>
        AI draft: not test-crocheted. The math check cannot judge shape, size,
        or how pieces fit together.
      </p>
    </div>
  );
}
export function PatternEditor({ draft, setDraft, text, setText, pieces }) {
  const [fullReply, setFullReply] = useState(""),
    [importMessage, setImportMessage] = useState(""),
    [importError, setImportError] = useState("");
  const organize = () => {
    try {
      const result = importPatternReply(fullReply);
      setDraft((d) => ({
        ...d,
        ...result.patch,
        stitches: [
          ...new Set([
            ...d.stitches,
            ...detectStitches(
              result.text,
              result.patch.terminology || d.terminology || "US",
            ),
          ]),
        ],
      }));
      setText(result.text);
      setImportMessage(result.summary);
      setImportError("");
    } catch (e) {
      setImportError(e.message);
      setImportMessage("");
    }
  };
  let rows = [],
    parseError = "";
  try {
    rows = parseInstructions(text);
  } catch (e) {
    parseError = e.message;
  }
  const edit = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  return (
    <>
      {!pieces && (
        <details className="full-pattern-import">
          <summary>Paste a full AI reply or written pattern</summary>
          <p>
            Use this box when the reply includes materials, notes, and finishing
            details as well as rounds. Clear headings help keep them separate.
          </p>
          <Field label="Full pattern reply">
            <textarea
              rows={9}
              value={fullReply}
              onChange={(e) => setFullReply(e.target.value)}
              placeholder={
                "# Pattern name\n## Pattern details\nHook size: 4 mm\n## Materials\nMain color: 80 yards\n## Notes\nUntested draft.\n## Instructions\nRound 1: 6 sc into a ring.\n## Finishing\nWeave in ends."
              }
            />
          </Field>
          <button
            type="button"
            className="button outline full"
            disabled={!fullReply.trim()}
            onClick={organize}
          >
            Organize reply into fields
          </button>
          <ErrorMessage error={importError} />
          {importMessage && (
            <p className="material-ok" role="status">
              {importMessage} Check the fields below before continuing.
            </p>
          )}
        </details>
      )}
      <div className="form-columns">
        <Field label="Pattern name">
          <input
            value={draft.name}
            maxLength={100}
            onChange={(e) => edit("name", e.target.value)}
            required
          />
        </Field>
        <Field label="Difficulty">
          <select
            value={draft.level}
            onChange={(e) => edit("level", e.target.value)}
          >
            {levels.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
      </div>
      <div className="form-columns">
        <Field label="Category">
          <select
            value={draft.category}
            onChange={(e) => edit("category", e.target.value)}
          >
            {["Plushies", "Clothing", "Home", "Accessories", "Other"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </Field>
        <Field label="Instructions use">
          <select
            value={draft.terminology || "US"}
            onChange={(e) => edit("terminology", e.target.value)}
          >
            <option value="US">US terms</option>
            <option value="UK">UK terms</option>
          </select>
        </Field>
      </div>
      <div className="category-icon-preview">
        <PatternArt category={draft.category} color={draft.color} />
        <div>
          <strong>{draft.category} icon</strong>
          <small>
            This category symbol is used for your project. It is not a picture
            of the finished piece.
          </small>
        </div>
      </div>
      <div className="form-columns">
        <Field label="Work in">
          <select
            value={draft.unit}
            onChange={(e) => edit("unit", e.target.value)}
          >
            <option value="round">Rounds</option>
            <option value="row">Rows</option>
          </select>
        </Field>
        <Field label="Hook size">
          <input
            value={draft.hook}
            onChange={(e) => edit("hook", e.target.value)}
            maxLength={40}
          />
        </Field>
      </div>
      <Field label="Before you begin">
        <textarea
          rows={2}
          value={draft.setup}
          onChange={(e) => edit("setup", e.target.value)}
          placeholder="Size, gauge, starting chain, materials, or other notes…"
        />
      </Field>
      {pieces || (
        <Field
          label="Pattern instructions"
          hint="Only rows or rounds belong here. Use the full-reply importer above for materials and other notes. Press Enter for a new row or round. Optional labels: Round 1: … or Row 1: … . Rounds 3–5: … expands into three checkable rounds. # headings are ignored; keep essential notes above or below."
        >
          <textarea
            className="pattern-source"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              edit("stitches", [
                ...new Set([
                  ...draft.stitches,
                  ...detectStitches(e.target.value, draft.terminology || "US"),
                ]),
              ]);
              if (
                /(?:^|\n)\s*(?:row|rows)\s*\d/i.test(e.target.value) &&
                !/(?:^|\n)\s*(?:round|rnd)\s*\d/i.test(e.target.value)
              )
                edit("unit", "row");
            }}
            rows={9}
            placeholder={
              "Round 1: 6 sc into a magic ring. (6)\nRound 2: Inc in every stitch. (12)"
            }
            required
          />
        </Field>
      )}
      <div className="editor-preview">
        <strong>
          {rows.length} checkable {draft.unit}s
        </strong>
        <span>Preview the first few instructions</span>
        {rows.slice(0, 4).map((r, i) => (
          <p key={i}>
            <b>
              {draft.unit} {i + 1}
            </b>{" "}
            {r.text}
          </p>
        ))}
        <ErrorMessage error={parseError} />
      </div>
      <Field label="Finishing instructions">
        <textarea
          rows={2}
          value={draft.finish}
          onChange={(e) => edit("finish", e.target.value)}
          placeholder="Assembly, fastening off, and finishing…"
        />
      </Field>
      <fieldset className="plain-fieldset">
        <legend>Stitches used</legend>
        <p className="small-print">
          Recognised stitch names are selected when you paste or edit text.
          Check these selections: abbreviations and stitch recipes vary.
        </p>
        <div className="choice-chips">
          {stitches.map((s) => (
            <label key={s.id}>
              <input
                type="checkbox"
                checked={draft.stitches.includes(s.id)}
                onChange={(e) =>
                  edit(
                    "stitches",
                    e.target.checked
                      ? [...draft.stitches, s.id]
                      : draft.stitches.filter((id) => id !== s.id),
                  )
                }
              />
              {stitchName(s, draft.terminology)} <small>{s.abbr} · US</small>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
export function MaterialsEditor({
  state,
  setState,
  pattern,
  materials,
  setMaterials,
  excludeId,
}) {
  const [addFor, setAddFor] = useState(null),
    [newYarn, setNewYarn] = useState({
      name: "",
      color: "",
      yards: 100,
      fiber: "Cotton",
      hex: "#93a38b",
    }),
    [error, setError] = useState("");
  const update = (id, key, value) =>
    setMaterials((ms) =>
      ms.map((m) =>
        m.id === id
          ? {
              ...m,
              [key]: value,
              ...(key === "weight" ? { yarnId: null } : {}),
            }
          : m,
      ),
    );
  const needed = {};
  for (const m of materials)
    if (m.yarnId)
      needed[m.yarnId] = (needed[m.yarnId] || 0) + Number(m.yards || 0);
  const saveNew = () => {
    if (
      !newYarn.name.trim() ||
      !newYarn.color.trim() ||
      !newYarn.fiber.trim() ||
      !Number.isInteger(Number(newYarn.yards)) ||
      Number(newYarn.yards) < 0
    ) {
      setError("Enter a yarn name, color, fiber, and whole yards remaining.");
      return;
    }
    const target = materials.find((m) => m.id === addFor),
      y = {
        ...newYarn,
        id: uid(),
        weight: target.weight || pattern.weight,
        yards: Number(newYarn.yards),
      };
    setState((s) => ({ ...s, yarn: [...s.yarn, y] }));
    update(addFor, "yarnId", y.id);
    setAddFor(null);
    setError("");
  };
  return (
    <>
      <div className="section-title">
        <div>
          <h3>Every color has a place</h3>
          <p>
            Add a color role and estimated yards, then link it to your stash.
          </p>
        </div>
      </div>
      {materials.map((m, i) => {
        const weight = m.weight || pattern.weight;
        const stock = m.yarnId ? available(state, m.yarnId, excludeId) : 0;
        const short = m.yarnId
          ? Math.max(0, (needed[m.yarnId] || 0) - stock)
          : m.yards;
        return (
          <section className="material-editor" key={m.id}>
            <div className="material-heading">
              <strong>Color {i + 1}</strong>
              {materials.length > 1 && (
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Remove color ${i + 1}`}
                  onClick={() =>
                    setMaterials((ms) => ms.filter((x) => x.id !== m.id))
                  }
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
            <div className="form-columns">
              <Field label={`Color ${i + 1} role`}>
                <input
                  placeholder="e.g. Body, wings, or trim"
                  value={m.role || ""}
                  onChange={(e) => update(m.id, "role", e.target.value)}
                  maxLength={80}
                />
              </Field>
              <Field label={`Color ${i + 1} yarn weight`}>
                <select
                  value={weight}
                  onChange={(e) => update(m.id, "weight", e.target.value)}
                >
                  {weights.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label={`Color ${i + 1} yarn`}>
              <select
                value={m.yarnId || ""}
                onChange={(e) => update(m.id, "yarnId", e.target.value || null)}
              >
                <option value="">Need to buy / not assigned yet</option>
                {state.yarn
                  .filter((y) => y.weight === weight)
                  .map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.color} — {y.name} (
                      {Math.max(0, available(state, y.id, excludeId))} yd
                      available)
                    </option>
                  ))}
              </select>
            </Field>
            <div className="form-columns">
              <Field label={`Color ${i + 1} estimated yards`}>
                <input
                  type="number"
                  min="1"
                  max="1000000"
                  step="1"
                  value={m.yards}
                  onChange={(e) =>
                    update(m.id, "yards", Number(e.target.value))
                  }
                  required
                />
              </Field>
              <div className="inline-yarn-action">
                <button
                  className="text-link"
                  type="button"
                  onClick={() => {
                    setAddFor(m.id);
                    setError("");
                  }}
                >
                  <Plus size={14} /> Add new yarn here
                </button>
              </div>
            </div>
            {short > 0 ? (
              <p className="material-warning">
                {m.yarnId
                  ? `${short} yd short across this plan and other active projects using this yarn.`
                  : `${m.yards} yd will be added to your shopping list until yarn is assigned.`}
              </p>
            ) : (
              <p className="material-ok">
                Enough unreserved yarn for the selected colors.
              </p>
            )}
            {addFor === m.id && (
              <div className="inline-yarn-form">
                <h4>Add yarn for this color</h4>
                <Field label="New yarn name">
                  <input
                    value={newYarn.name}
                    onChange={(e) =>
                      setNewYarn((y) => ({ ...y, name: e.target.value }))
                    }
                  />
                </Field>
                <div className="form-columns">
                  <Field label="New yarn color">
                    <input
                      value={newYarn.color}
                      onChange={(e) =>
                        setNewYarn((y) => ({ ...y, color: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="New yarn swatch">
                    <input
                      type="color"
                      value={newYarn.hex}
                      onChange={(e) =>
                        setNewYarn((y) => ({ ...y, hex: e.target.value }))
                      }
                    />
                  </Field>
                </div>
                <div className="form-columns">
                  <Field label="New yarn yards remaining">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={newYarn.yards}
                      onChange={(e) =>
                        setNewYarn((y) => ({ ...y, yards: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="New yarn fiber">
                    <input
                      value={newYarn.fiber}
                      onChange={(e) =>
                        setNewYarn((y) => ({ ...y, fiber: e.target.value }))
                      }
                    />
                  </Field>
                </div>
                <ErrorMessage error={error} />
                <div className="modal-actions">
                  <button
                    type="button"
                    className="button outline"
                    onClick={() => setAddFor(null)}
                  >
                    Never mind
                  </button>
                  <button
                    type="button"
                    className="button primary"
                    onClick={saveNew}
                  >
                    Add yarn and select it
                  </button>
                </div>
              </div>
            )}
          </section>
        );
      })}
      <button
        type="button"
        className="button outline full"
        onClick={() =>
          setMaterials((ms) => [
            ...ms,
            {
              id: uid(),
              role: "",
              yards: 25,
              yarnId: null,
              weight: pattern.weight,
            },
          ])
        }
      >
        <Plus size={16} /> Add another color
      </button>
      <p className="small-print">
        Yarn matches by weight category. Check fiber and gauge yourself. Saving
        reserves estimated yards; it never consumes yarn.
      </p>
    </>
  );
}
function makeMaterials(state, p) {
  const used = {};
  return (
    p.requirements || [
      { role: "Main color", yards: p.yards || 100, weight: p.weight },
    ]
  ).map((r) => {
    const y =
      state.yarn.find(
        (y) =>
          y.weight === (r.weight || p.weight) &&
          available(state, y.id) - (used[y.id] || 0) >= r.yards,
      ) || state.yarn.find((y) => y.weight === (r.weight || p.weight));
    if (y) used[y.id] = (used[y.id] || 0) + r.yards;
    return {
      ...r,
      id: uid(),
      weight: r.weight || p.weight,
      yarnId: y?.id || null,
    };
  });
}
export function CreateProject({
  state,
  setState,
  close,
  notify,
  openProject,
  initialPattern,
  fromIdea,
  mode,
}) {
  const writing = mode === "write" && !!fromIdea;
  const [step, setStep] = useState(
      initialPattern
        ? "materials"
        : fromIdea
          ? writing
            ? "writeSetup"
            : "inspiration"
          : "choose",
    ),
    [path, setPath] = useState(
      initialPattern
        ? "library"
        : fromIdea
          ? writing
            ? "write"
            : "idea"
          : null,
    ),
    [draft, setDraft] = useState(() =>
      initialPattern
        ? structuredClone({
            ...initialPattern,
            terminology: initialPattern.terminology || "US",
          })
        : fromIdea
          ? {
              ...base(),
              name: writing ? ideaTitle(fromIdea.text) : "",
              source: writing ? "write" : "idea",
            }
          : base(),
    ),
    [text, setText] = useState(() =>
      initialPattern ? instructionsText(initialPattern) : "",
    ),
    [name, setName] = useState(initialPattern?.name || ""),
    [materials, setMaterials] = useState(() =>
      initialPattern ? makeMaterials(state, initialPattern) : [],
    ),
    [error, setError] = useState(""),
    [idea, setIdea] = useState(fromIdea?.text || ""),
    [image, setImage] = useState(fromIdea?.photo || null),
    [photoBusy, setPhotoBusy] = useState(false),
    [busy, setBusy] = useState(false),
    [supplies, setSupplies] = useState(""),
    [connection, setConnection] = useState(() => !!readHelper()),
    [review, setReview] = useState(null),
    [texts, setTexts] = useState({}),
    [libraryLevel, setLibraryLevel] = useState("All levels");
  const ideaRef = useRef(null);
  // A described design is saved as a "photo" project when a picture is
  // attached, so records keep the same source values as before.
  const sourceFor = () =>
    path === "idea" || path === "photo" ? (image ? "photo" : "idea") : path;
  const backToMaterialsSource = () =>
    setStep(path === "write" ? "writeSetup" : "draft");
  const addDetail = (label) => {
    setIdea((v) => `${v.trimEnd()}${v.trim() ? "\n" : ""}${label}: `);
    requestAnimationFrame(() => {
      const el = ideaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  };
  useEffect(() => {
    let alive = true;
    // A server that hosts the app itself needs no saved helper.
    if (!connection && location.protocol !== "file:")
      fetch("/api/status")
        .then((r) => (r.ok ? r.json() : null))
        .then((s) => {
          if (alive) setConnection(!!s?.aiReady);
        })
        .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const choose = (p) => {
    setDraft(structuredClone({ ...p, terminology: p.terminology || "US" }));
    setText(instructionsText(p));
    setName(p.name);
    setMaterials(makeMaterials(state, p));
    setStep("materials");
  };
  const sharePatternRequest = async () => {
    setError("");
    const prompt = patternReplyRequest({
      idea,
      level: draft.level,
      terminology: draft.terminology,
      photo: !!image,
    });
    let shareData = { title: "Crochet pattern request", text: prompt };
    if (image) {
      try {
        const blob = await (await fetch(image)).blob();
        const file = new File([blob], "crochet-reference.jpg", {
          type: blob.type || "image/jpeg",
        });
        if (navigator.canShare?.({ files: [file] }))
          shareData = { ...shareData, files: [file] };
      } catch {
        // Fall back to sharing the request text and let the maker attach the photo.
      }
    }
    try {
      if (
        navigator.share &&
        (!navigator.canShare || navigator.canShare(shareData))
      ) {
        await navigator.share(shareData);
        return;
      }
    } catch (e) {
      if (e.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(prompt);
      notify(
        image && !shareData.files
          ? "Request copied. Open your AI chat and attach the reference photo."
          : "Request copied. Paste it into your AI chat.",
      );
    } catch {
      setError("Sharing and clipboard are unavailable in this browser.");
    }
  };
  const copyPatternRequest = async () => {
    const prompt = patternReplyRequest({
      idea,
      level: draft.level,
      terminology: draft.terminology,
      photo: !!image,
    });
    try {
      await navigator.clipboard.writeText(prompt);
      notify(
        image
          ? "Request copied. Paste it into your ChatGPT Project and attach the reference photo."
          : "Request copied. Paste it into your ChatGPT Project.",
      );
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  };
  const generate = async () => {
    setError("");
    setBusy(true);
    try {
      const { pattern, review } = await requestDraft({
        idea,
        image,
        level: draft.level,
        terminology: draft.terminology,
        context: {
          hooks: state.profile?.hooks || [],
          supplies: state.profile?.supplies || [],
          knownStitches: stitches
            .filter((s) => state.skills?.[s.id] === "Mastered")
            .map((s) => s.name),
          yarn: state.yarn
            .map((y) => ({
              color: y.color,
              fiber: y.fiber,
              weight: y.weight,
              yards: available(state, y.id),
            }))
            .filter((y) => y.yards > 0),
        },
      });
      const { supplies: needed = [], ...drafted } = pattern;
      const drawn = {
        ...draft,
        // A second draft must not keep pieces from the first one.
        components: undefined,
        ...drafted,
        id: draft.id,
        source: sourceFor(),
        generated: true,
        terminology: drafted.terminology || "US",
      };
      if (!drawn.components) delete drawn.components;
      setDraft(drawn);
      setTexts(pieceTexts(drawn));
      setText(drawn.instructions.map((r) => r.text).join("\n"));
      setReview(review || { checked: 0, total: 0, issues: [] });
      setMaterials([]);
      setSupplies(needed.join("\n"));
      setName(drawn.name);
      setStep("draft");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const next = () => {
    try {
      const rows = parseInstructions(text);
      if (!draft.name.trim() || !rows.length)
        throw Error("Give the pattern a name and at least one instruction.");
      if (draft.generated && draft.components) withPieceTexts(draft, texts);
      setDraft((d) => ({ ...d, instructions: rows }));
      setName((n) => n || draft.name);
      setMaterials((ms) => (ms.length ? ms : makeMaterials(state, draft)));
      setError("");
      setStep("materials");
    } catch (e) {
      setError(e.message);
    }
  };
  const save = (e) => {
    e.preventDefault();
    setError("");
    try {
      if (!name.trim()) throw Error("Give your project a name.");
      if (
        !materials.length ||
        materials.some((m) => !Number.isInteger(m.yards) || m.yards < 1)
      )
        throw Error("Each color needs an estimate of at least one whole yard.");
      const pat = {
        ...draft,
        name: draft.name.trim(),
        instructions: path === "write" ? [] : parseInstructions(text),
        yards: materials.reduce((n, m) => n + m.yards, 0),
        terminology: draft.terminology || "US",
        source: sourceFor(),
        ...(draft.generated && draft.components
          ? { components: withPieceTexts(draft, texts) }
          : {}),
        requirements: materials.map(({ role, yards, weight }) => ({
          role,
          yards,
          weight,
        })),
      };
      if (path !== "write" && !pat.instructions.length)
        throw Error("Add at least one instruction.");
      const id = uid(),
        // A pattern being written joins the library when writing is done.
        custom = path !== "library" && path !== "write",
        savedPattern = { ...pat };
      const project = {
        id,
        name: name.trim(),
        patternId: pat.id,
        pattern: pat,
        materials,
        yarnId: materials[0].yarnId,
        yards: pat.yards,
        done: [],
        ...(pat.components?.length
          ? {
              componentProgress: Object.fromEntries(
                pat.components.map((component) => [component.id, []]),
              ),
            }
          : {}),
        status: "active",
        notes: "",
        additionalSupplies: supplies,
        referenceImage: image,
        idea,
        ...(path === "write" ? { writing: true } : {}),
        ...(fromIdea ? { ideaId: fromIdea.id } : {}),
        created: new Date().toISOString(),
      };
      setState((s) => ({
        ...s,
        customPatterns: custom
          ? [...(s.customPatterns || []), savedPattern]
          : s.customPatterns || [],
        projects: [...s.projects, project],
        ideas: fromIdea
          ? (s.ideas || []).map((i) =>
              i.id === fromIdea.id ? { ...i, projectId: id } : i,
            )
          : s.ideas,
        skillLibraryIds: [...new Set([...libraryIds(s), ...pat.stitches])],
      }));
      close();
      openProject(id);
      notify(
        path === "write"
          ? `Your project is ready. Write ${draft.unit} 1 when you've made it.`
          : "Your project is ready. Make it your own.",
      );
    } catch (e) {
      setError(e.message);
    }
  };
  if (step === "choose")
    return (
      <>
        <p className="modal-intro">
          Three ways to begin. Your yarn, your ideas, your pace.
        </p>
        <div className="start-paths">
          {[
            [
              "library",
              BookOpen,
              "Choose a pattern",
              "Browse your library and make it your own.",
            ],
            [
              "paste",
              ClipboardPaste,
              "Paste my pattern",
              "Turn your own instructions into editable rounds or rows.",
            ],
            [
              "idea",
              Sparkles,
              "Design something new",
              "Describe it, add a picture if you have one, and get an AI draft.",
            ],
          ].map(([id, Icon, title, desc]) => (
            <button
              key={id}
              onClick={() => {
                setPath(id);
                setDraft((d) => ({
                  ...d,
                  source: id,
                  level: state.profile?.level || "Beginner",
                  terminology: state.profile?.terminology || "US",
                }));
                setStep(
                  id === "library"
                    ? "library"
                    : id === "paste"
                      ? "draft"
                      : "inspiration",
                );
              }}
            >
              <Icon size={25} />
              <strong>{title}</strong>
              <span>{desc}</span>
              <ArrowRight size={16} />
            </button>
          ))}
        </div>
      </>
    );
  if (step === "library")
    return (
      <>
        <button className="text-link back" onClick={() => setStep("choose")}>
          <ArrowLeft size={14} /> Ways to start
        </button>
        <Field label="Pattern difficulty">
          <select
            value={libraryLevel}
            onChange={(e) => setLibraryLevel(e.target.value)}
          >
            <option>All levels</option>
            {levels.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        {!allPatterns(state).some(
          (p) => libraryLevel === "All levels" || p.level === libraryLevel,
        ) && (
          <div className="info-box">
            <p>
              No patterns at this level yet. Start from your own pattern, idea,
              or picture to create one.
            </p>
          </div>
        )}
        <div className="pick-list">
          {allPatterns(state)
            .filter(
              (p) => libraryLevel === "All levels" || p.level === libraryLevel,
            )
            .map((p) => (
              <button key={p.id} onClick={() => choose(p)}>
                <div className="pick-art">
                  <PatternArt
                    category={p.category}
                    type={p.art}
                    color={p.color}
                  />
                </div>
                <span>
                  <strong>{p.name}</strong>
                  <small>
                    {p.level} · {p.yards} yd · {p.category}
                  </small>
                </span>
                <ArrowRight size={16} />
              </button>
            ))}
        </div>
      </>
    );
  if (step === "inspiration") {
    const ready = !!idea.trim() && !photoBusy;
    const shareButton = (className) => (
      <button
        className={className}
        disabled={!ready}
        onClick={sharePatternRequest}
      >
        Send to ChatGPT or another AI app
      </button>
    );
    return (
      <>
        <button className="text-link back" onClick={() => setStep("choose")}>
          <ArrowLeft size={14} /> Ways to start
        </button>
        <h3>What would you like to make?</h3>
        <Field
          label="Describe your project"
          hint="Say what it is, about how big, the colors, and anything special. Tap a detail below to add it."
        >
          <textarea
            ref={ideaRef}
            rows={5}
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="A small green dragon with cream wings, about 6 inches tall…"
          />
        </Field>
        <div className="detail-chips" role="group" aria-label="Add a detail">
          {["Size", "Colors", "Who it's for", "Yarn I have", "Style"].map(
            (label) => (
              <button
                key={label}
                type="button"
                className="detail-chip"
                onClick={() => addDetail(label)}
              >
                <Plus size={13} /> {label}
              </button>
            ),
          )}
        </div>
        <ReferencePhotoInput
          photo={image}
          onChange={setImage}
          onBusyChange={setPhotoBusy}
        />
        <details className="design-settings">
          <summary>
            Difficulty and terms: {draft.level} · {draft.terminology}
          </summary>
          <div className="form-columns">
            <Field label="Target difficulty">
              <select
                value={draft.level}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, level: e.target.value }))
                }
              >
                {levels.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Draft terminology">
              <select
                value={draft.terminology}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, terminology: e.target.value }))
                }
              >
                <option>US</option>
                <option>UK</option>
              </select>
            </Field>
          </div>
        </details>
        <ErrorMessage error={error} />
        <div className="design-actions">
          {connection ? (
            <>
              <button
                className="button primary full"
                disabled={busy || !ready}
                onClick={generate}
              >
                {busy ? "Writing your pattern…" : "Generate an AI draft"}
                <Sparkles size={16} />
              </button>
              {busy ? (
                <p className="small-print" role="status">
                  This can take a minute or two while the stitch counts are
                  checked. Keep this screen open.
                </p>
              ) : (
                <p className="small-print">
                  Sends your description{image ? ", picture" : ""}, difficulty,
                  yarn, hooks, supplies, and known stitches to Google’s Gemini
                  AI. On its free plan Google may use and review what is sent,
                  so leave out private details and photos of people.
                </p>
              )}
            </>
          ) : (
            <>
              {shareButton("button primary full")}
              <p className="small-print">
                Opens your phone’s share menu with the request
                {image ? " and picture" : ""}. When the AI has written the
                pattern, copy its whole reply, come back here, and choose Next.
              </p>
            </>
          )}
        </div>
        <details className="ai-helper-setup">
          <summary>More ways to get a draft</summary>
          {connection && shareButton("button outline full spaced")}
          <button
            className="button outline full spaced"
            disabled={!ready}
            onClick={copyPatternRequest}
          >
            Copy request for my ChatGPT Project
          </button>
          <p className="small-print">
            Sharing may start a regular AI chat. To use the saved ChatGPT
            Project, copy the request and paste it into a new chat there
            {image ? "; attach the picture separately" : ""}.
          </p>
          {!connection && (
            <>
              <button className="button outline full spaced" disabled>
                Generate an AI draft <Sparkles size={16} />
              </button>
              <p className="small-print">
                Automatic drafts need the AI helper. Connect it once in Studio
                settings under “AI pattern drafts.”
              </p>
            </>
          )}
          <strong>Set up a reusable pattern helper in ChatGPT</strong>
          <ol>
            <li>
              Download the instructions and create a ChatGPT Project called
              “Crochet Pattern Helper.”
            </li>
            <li>
              Copy the instructions from the file into the Project’s settings.
              They guide ChatGPT to ask about assumptions, check stitch counts,
              and return a pattern Stitchbook can organize.
            </li>
            <li>
              Use Share to invite him if your account allows it. If sharing is
              restricted, create the Project in his account and paste in the
              same instructions. He can open it in the ChatGPT Android app.
            </li>
          </ol>
          <a href="./crochet-pattern-helper-chatgpt.md" download>
            Download ChatGPT Project instructions
          </a>
        </details>
        <button
          className="button outline full spaced"
          disabled={photoBusy}
          onClick={() => {
            setDraft((d) => ({ ...d, setup: idea, name: d.name || "" }));
            setStep("draft");
          }}
        >
          Next: paste the AI reply or write my own <ArrowRight size={15} />
        </button>
      </>
    );
  }
  if (step === "writeSetup")
    return (
      <>
        <p className="sb-muted">
          You'll write each {draft.unit} as you crochet it. Set the basics now;
          everything can be changed later in Edit project.
        </p>
        <Field label="Pattern name">
          <input
            value={draft.name}
            maxLength={100}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
        </Field>
        <fieldset className="sb-segmented">
          <legend>Working in</legend>
          {["round", "row"].map((unit) => (
            <label key={unit} className={draft.unit === unit ? "active" : ""}>
              <input
                type="radio"
                name="write-unit"
                value={unit}
                checked={draft.unit === unit}
                onChange={() => setDraft((d) => ({ ...d, unit }))}
              />
              {unit === "round" ? "Rounds" : "Rows"}
            </label>
          ))}
        </fieldset>
        <div className="form-columns">
          <Field label="Category">
            <select
              value={draft.category}
              onChange={(e) =>
                setDraft((d) => ({ ...d, category: e.target.value }))
              }
            >
              {["Plushies", "Clothing", "Home", "Accessories", "Other"].map(
                (c) => (
                  <option key={c}>{c}</option>
                ),
              )}
            </select>
          </Field>
          <Field label="Hook size">
            <input
              value={draft.hook}
              maxLength={20}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hook: e.target.value }))
              }
            />
          </Field>
          <Field label="Yarn weight">
            <select
              value={draft.weight}
              onChange={(e) =>
                setDraft((d) => ({ ...d, weight: e.target.value }))
              }
            >
              {weights.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </Field>
          <Field label="Terminology">
            <select
              value={draft.terminology}
              onChange={(e) =>
                setDraft((d) => ({ ...d, terminology: e.target.value }))
              }
            >
              <option>US</option>
              <option>UK</option>
            </select>
          </Field>
        </div>
        <ErrorMessage error={error} />
        <button
          className="button primary full"
          onClick={() => {
            if (!draft.name.trim()) {
              setError("Give the pattern a name.");
              return;
            }
            setError("");
            setName((n) => n || draft.name.trim());
            setMaterials((ms) =>
              ms.length ? ms : makeMaterials(state, draft),
            );
            setStep("materials");
          }}
        >
          Choose colors and materials <ArrowRight size={16} />
        </button>
      </>
    );
  if (step === "draft")
    return (
      <>
        <button
          className="text-link back"
          onClick={() =>
            setStep(
              path === "library"
                ? "materials"
                : path === "paste"
                  ? "choose"
                  : "inspiration",
            )
          }
        >
          <ArrowLeft size={14} /> Back
        </button>
        <p className="modal-intro">
          {draft.generated && draft.components
            ? "Each piece gets its own checklist. Open a piece to read or edit its steps."
            : `One line becomes one checkable ${draft.unit}. Edit the text until it matches what you want to make.`}
        </p>
        {draft.generated && <DraftReview review={review} />}
        <PatternEditor
          draft={draft}
          setDraft={setDraft}
          text={text}
          setText={setText}
          pieces={
            draft.generated && draft.components ? (
              <PieceEditor pattern={draft} texts={texts} setTexts={setTexts} />
            ) : null
          }
        />
        <ErrorMessage error={error} />
        <button className="button primary full" onClick={next}>
          Choose colors and materials <ArrowRight size={16} />
        </button>
      </>
    );
  return (
    <form onSubmit={save}>
      <button
        type="button"
        className="text-link back"
        onClick={backToMaterialsSource}
      >
        <Scissors size={14} />{" "}
        {path === "write" ? "Edit pattern basics" : "Edit pattern instructions"}
      </button>
      <div className="start-pattern">
        <PatternArt
          category={draft.category}
          type={draft.art}
          color={draft.color}
        />
        <div>
          <strong>{draft.name}</strong>
          <small>
            {draft.level} · {draft.terminology || "US"} terminology ·{" "}
            {path === "write"
              ? `${draft.unit}s written as you go`
              : `${draft.instructions.length || parseInstructions(text).length} ${draft.unit}s`}
          </small>
        </div>
      </div>
      <Field label="Give your project a name">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
        />
      </Field>
      <MaterialsEditor
        state={state}
        setState={setState}
        pattern={draft}
        materials={materials}
        setMaterials={setMaterials}
      />
      <Field
        label="Other supplies needed"
        hint="For example: stuffing, 8 mm eyes, a yarn needle. Compare with your profile supplies."
      >
        <textarea
          rows={2}
          value={supplies}
          onChange={(e) => setSupplies(e.target.value)}
        />
      </Field>
      {state.profile?.supplies?.length > 0 && (
        <p className="small-print">
          Your supplies: {state.profile.supplies.join(", ")}. Hooks:{" "}
          {(state.profile.hooks || []).join(", ") || "not added"}.{" "}
          {state.profile.supplyNotes || ""}
        </p>
      )}
      {draft.stitches.some((id) => state.skills[id] !== "Mastered") && (
        <section className="new-stitch-review">
          <h3>A new stitch to try?</h3>
          <p>
            These stitches are not marked mastered. Learn one, or tell us you
            already know it.
          </p>
          {draft.stitches
            .filter((id) => state.skills[id] !== "Mastered")
            .map((id) => {
              const stitch = stitches.find((s) => s.id === id);
              return (
                <details key={id}>
                  <summary>
                    {stitchName(stitch, state.profile?.terminology || "US")} —{" "}
                    {state.skills[id] || "New to your toolkit"}
                  </summary>
                  <p>{stitch.description}</p>
                  <ol>
                    {stitch.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  <label className="field">
                    <span>Your familiarity with {stitch.name}</span>
                    <select
                      value={state.skills[id] || "Want to learn"}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          skills: { ...s.skills, [id]: e.target.value },
                        }))
                      }
                    >
                      <option>Want to learn</option>
                      <option>Learning</option>
                      <option>Mastered</option>
                    </select>
                  </label>
                </details>
              );
            })}
        </section>
      )}
      <ErrorMessage error={error} />
      <button className="button primary full" type="submit">
        <Plus size={16} /> Start my project
      </button>
    </form>
  );
}
export function EditProject({ project, state, setState, close, notify }) {
  const pattern = projectPattern(state, project),
    [draft, setDraft] = useState(() =>
      structuredClone({ ...pattern, terminology: pattern.terminology || "US" }),
    ),
    [text, setText] = useState(() => instructionsText(pattern)),
    [texts, setTexts] = useState(() => pieceTexts(pattern)),
    [name, setName] = useState(project.name),
    [supplies, setSupplies] = useState(project.additionalSupplies || ""),
    [materials, setMaterials] = useState(() =>
      structuredClone(materialsFor(project)),
    ),
    [reset, setReset] = useState(false),
    [confirmCancel, setConfirmCancel] = useState(false),
    [error, setError] = useState("");
  const hasPieces = !!pattern.components?.length,
    originalTexts = pieceTexts(pattern),
    changedPieces = (pattern.components || []).filter(
      (c) => texts[c.id] !== originalTexts[c.id],
    ),
    startedPieces = changedPieces.filter(
      (c) => project.componentProgress?.[c.id]?.length,
    );
  const changed =
    text !== instructionsText(pattern) || draft.unit !== pattern.unit;
  const save = (e) => {
    e.preventDefault();
    try {
      const instructions = parseInstructions(text);
      if (!name.trim() || !draft.name.trim() || !instructions.length)
        throw Error("Add names and at least one instruction.");
      if (materials.some((m) => !Number.isInteger(m.yards) || m.yards < 1))
        throw Error("Each color needs a positive whole-yard estimate.");
      if (changed && project.done.length && !reset)
        throw Error(
          "Confirm resetting checked rows or rounds before changing the instructions.",
        );
      if (startedPieces.length && !reset)
        throw Error(
          "Confirm resetting checked steps before changing a piece you have started.",
        );
      const components = hasPieces ? withPieceTexts(pattern, texts) : null;
      const yards = materials.reduce((n, m) => n + m.yards, 0);
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === project.id
            ? {
                ...p,
                name: name.trim(),
                additionalSupplies: supplies,
                pattern: {
                  ...draft,
                  instructions,
                  yards,
                  ...(components ? { components } : {}),
                },
                ...(startedPieces.length
                  ? {
                      componentProgress: {
                        ...p.componentProgress,
                        ...Object.fromEntries(
                          startedPieces.map((c) => [c.id, []]),
                        ),
                      },
                    }
                  : {}),
                materials,
                yarnId: materials[0].yarnId,
                yards,
                done: changed ? [] : p.done,
              }
            : p,
        ),
      }));
      close();
      notify("Project updated. Yarn reservations recalculated.");
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <form onSubmit={save}>
      <Field label="Project name">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
        />
      </Field>
      <MaterialsEditor
        state={state}
        setState={setState}
        pattern={draft}
        materials={materials}
        setMaterials={setMaterials}
        excludeId={project.id}
      />
      <Field label="Other supplies needed">
        <textarea
          value={supplies}
          onChange={(e) => setSupplies(e.target.value)}
          rows={2}
        />
      </Field>
      {pattern.components?.length ? (
        <details className="edit-instructions">
          <summary>Edit this project’s pattern instructions</summary>
          <p className="small-print">
            Changes apply to this project only. Other projects and the library
            pattern stay as they are.
          </p>
          <PieceEditor pattern={pattern} texts={texts} setTexts={setTexts} />
        </details>
      ) : (
        <details className="edit-instructions">
          <summary>Edit this project’s pattern instructions</summary>
          <p className="small-print">
            Changes apply to this project only. Other projects and the library
            pattern stay as they are.
          </p>
          <PatternEditor
            draft={draft}
            setDraft={setDraft}
            text={text}
            setText={setText}
          />
        </details>
      )}
      {((changed && project.done.length > 0) || startedPieces.length > 0) && (
        <label className="check-filter reset-check">
          <input
            type="checkbox"
            checked={reset}
            onChange={(e) => setReset(e.target.checked)}
          />{" "}
          {hasPieces
            ? `Reset checked steps for ${startedPieces.map((c) => c.name).join(", ")}`
            : "Reset checked rows or rounds for these revised instructions"}
        </label>
      )}
      <ErrorMessage error={error} />
      <div className="modal-actions">
        <button
          type="button"
          className="button danger-text"
          onClick={() => setConfirmCancel(true)}
        >
          Cancel project
        </button>
        <button className="button primary" type="submit">
          Save changes
        </button>
      </div>
      {confirmCancel && (
        <button
          className="button outline full spaced"
          type="button"
          onClick={() => {
            setState((s) => ({
              ...s,
              projects: s.projects.filter((p) => p.id !== project.id),
            }));
            close();
            notify("Project canceled. Reserved yarn released.");
          }}
        >
          Confirm cancellation and release yarn
        </button>
      )}
    </form>
  );
}
