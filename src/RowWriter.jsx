import React, { useId, useState } from "react";
import {
  Copy,
  Undo2,
  ArrowRight,
  Minus,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { detectStitches, libraryIds } from "./stitch-library.js";
import { commonStitchKeys, moreStitchKeys, appendToken } from "./ideas.js";

const cap = (t = "") => t.charAt(0).toUpperCase() + t.slice(1);
const numberKeys = [
  ["1"],
  ["2"],
  ["3"],
  ["4"],
  ["5"],
  ["6"],
  ["7"],
  ["8"],
  ["9"],
  ["0"],
  ["(", "("],
  [")", ")"],
  ["x", " x ", "times"],
  [",", ", ", "comma"],
  ["[ ]", "[", "brackets"],
];
const wordKeys = [
  ["times", " times"],
  ["around", " around"],
  ["in next", " in next"],
];

// Writes a project's pattern one row or round at a time. Each saved step is
// added to the project's own pattern snapshot and checked off, because the
// maker has just crocheted it.
export function RowWriter({
  project: p,
  pattern: pat,
  shortcuts = [],
  setState,
  notify,
}) {
  const id = useId();
  const rows = pat.instructions;
  const last = rows[rows.length - 1];
  const label = cap(pat.unit);
  const [text, setText] = useState(""),
    [count, setCount] = useState(last?.count ?? null),
    [tab, setTab] = useState("stitches"),
    [showMore, setShowMore] = useState(false),
    [adding, setAdding] = useState(false),
    [custom, setCustom] = useState(""),
    [error, setError] = useState("");
  const write = (fn) =>
    setState((s) => ({
      ...s,
      projects: s.projects.map((x) =>
        x.id === p.id ? { ...fn(x), lastWorkedAt: Date.now() } : x,
      ),
    }));
  const save = () => {
    const value = text.trim();
    if (!value) {
      setError(`Write what you did in ${label} ${rows.length + 1} first.`);
      return;
    }
    setError("");
    const found = detectStitches(value, pat.terminology || "US");
    setState((s) => {
      const projects = s.projects.map((x) => {
        if (x.id !== p.id) return x;
        const instructions = [
          ...x.pattern.instructions,
          count == null ? { text: value } : { text: value, count },
        ];
        return {
          ...x,
          lastWorkedAt: Date.now(),
          pattern: {
            ...x.pattern,
            instructions,
            stitches: [...new Set([...x.pattern.stitches, ...found])],
          },
          done: [...x.done, instructions.length - 1],
        };
      });
      return {
        ...s,
        projects,
        skillLibraryIds: [...new Set([...libraryIds(s), ...found])],
      };
    });
    setText("");
  };
  const undo = () => {
    if (!last) return;
    // Put the last step back in the box so nothing typed is lost.
    write((x) => {
      const instructions = x.pattern.instructions.slice(0, -1);
      return {
        ...x,
        pattern: { ...x.pattern, instructions },
        done: x.done.filter((i) => i < instructions.length),
      };
    });
    setText(last.text);
    setCount(last.count ?? null);
  };
  const finish = () => {
    if (!rows.length) {
      setError(`Write at least ${label.toLowerCase()} 1 before finishing.`);
      return;
    }
    setState((s) => {
      const x = s.projects.find((y) => y.id === p.id);
      const saved = { ...x.pattern };
      return {
        ...s,
        projects: s.projects.map((y) =>
          y.id === p.id
            ? { ...y, writing: false, lastWorkedAt: Date.now() }
            : y,
        ),
        customPatterns: (s.customPatterns || []).some((c) => c.id === saved.id)
          ? s.customPatterns
          : [...(s.customPatterns || []), saved],
      };
    });
    notify(`${pat.name} is saved to your patterns.`);
  };
  return (
    <div className="sb-writer">
      {rows.length > 0 && (
        <section className="sb-written" aria-label="Written so far">
          {rows.length > 4 && (
            <p className="sb-written-more">
              {label}s 1–{rows.length - 4} are in the Pattern tab
            </p>
          )}
          {rows.slice(-4).map((r, i) => {
            const n = rows.length - Math.min(rows.length, 4) + i + 1;
            return (
              <div className="sb-written-row" key={n}>
                <span>
                  {label} {n}
                </span>
                <span>{r.text}</span>
                {r.count != null && <span>{r.count} st</span>}
              </div>
            );
          })}
        </section>
      )}
      <section
        className="sb-writer-card"
        aria-label={`${label} ${rows.length + 1}`}
      >
        <label htmlFor={`${id}-text`} className="sb-writer-label">
          {label} {rows.length + 1}
        </label>
        <textarea
          id={`${id}-text`}
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`What did you do this ${pat.unit}?`}
          maxLength={2000}
        />
        <div
          className="sb-tabs sb-writer-tabs"
          role="tablist"
          aria-label="Insert"
        >
          {[
            ["stitches", "Stitches"],
            ["numbers", "Numbers ( ) x"],
          ].map(([key, name]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={tab === key ? "active" : ""}
              onClick={() => setTab(key)}
            >
              {name}
            </button>
          ))}
        </div>
        {tab === "stitches" ? (
          <StitchKeys
            setText={setText}
            showMore={showMore}
            setShowMore={setShowMore}
            adding={adding}
            setAdding={setAdding}
            custom={custom}
            setCustom={setCustom}
            setState={setState}
            shortcuts={shortcuts}
          />
        ) : (
          <>
            <div
              className="sb-numpad"
              role="group"
              aria-label="Insert a number or symbol"
            >
              {numberKeys.map(([k, insert = k, name = k]) => (
                <button
                  key={k}
                  type="button"
                  aria-label={name}
                  onClick={() =>
                    setText((t) => appendToken(t, insert, { raw: true }))
                  }
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="sb-wordpad" role="group" aria-label="Insert a word">
              {wordKeys.map(([k, insert]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() =>
                    setText((t) => appendToken(t, insert, { raw: true }))
                  }
                >
                  {k}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="sb-counter">
          <span id={`${id}-count`}>Stitches at the end</span>
          <div role="group" aria-labelledby={`${id}-count`}>
            <button
              type="button"
              aria-label="One fewer stitch"
              onClick={() => setCount((c) => Math.max(0, (c ?? 1) - 1))}
            >
              <Minus size={20} />
            </button>
            <output aria-live="polite">{count ?? "—"}</output>
            <button
              type="button"
              aria-label="One more stitch"
              onClick={() => setCount((c) => (c ?? 0) + 1)}
            >
              <Plus size={20} />
            </button>
          </div>
        </div>
        {count != null && (
          <button
            type="button"
            className="text-link"
            onClick={() => setCount(null)}
          >
            No stitch count for this {pat.unit}
          </button>
        )}
      </section>
      <div className="sb-writer-tools">
        <button
          type="button"
          onClick={() => {
            if (!last) return;
            setText(last.text);
            setCount(last.count ?? null);
          }}
          disabled={!last}
        >
          <Copy size={18} /> Same as last
        </button>
        <button type="button" onClick={undo} disabled={!last}>
          <Undo2 size={18} /> Undo last {pat.unit}
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="sb-finish-writing" onClick={finish}>
        <CheckCircle2 size={18} /> Done writing this pattern
      </button>
      <div className="sb-action-bar">
        <button className="sb-done" onClick={save}>
          Save {label} {rows.length + 1} · start next <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}

function StitchKeys({
  setText,
  showMore,
  setShowMore,
  adding,
  setAdding,
  custom,
  setCustom,
  setState,
  shortcuts,
}) {
  const id = useId();
  return (
    <>
      <div className="sb-stitch-keys" role="group" aria-label="Insert a stitch">
        {[...commonStitchKeys, ...(showMore ? moreStitchKeys : [])].map((k) => (
          <button
            key={k}
            type="button"
            aria-label={`Insert ${k}`}
            onClick={() => setText((t) => appendToken(t, k))}
          >
            {k}
          </button>
        ))}
        {shortcuts.map((k) => (
          <button
            key={"mine-" + k}
            type="button"
            className="mine"
            aria-label={`Insert your stitch ${k}`}
            onClick={() => setText((t) => appendToken(t, k))}
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          className="sb-more"
          aria-expanded={showMore}
          onClick={() => setShowMore(!showMore)}
        >
          {showMore ? "Fewer" : "More stitches…"}
        </button>
      </div>
      {adding ? (
        <div className="sb-add-stitch">
          <label htmlFor={`${id}-custom`} className="visually-hidden">
            Your stitch abbreviation
          </label>
          <input
            id={`${id}-custom`}
            value={custom}
            maxLength={30}
            placeholder="e.g. crocodile st"
            onChange={(e) => setCustom(e.target.value)}
          />
          <button
            type="button"
            onClick={() => {
              const value = custom.trim();
              if (value)
                setState((s) => ({
                  ...s,
                  customStitchShortcuts: [
                    ...new Set([...(s.customStitchShortcuts || []), value]),
                  ].slice(0, 60),
                }));
              setCustom("");
              setAdding(false);
            }}
          >
            Add
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="sb-add-own"
          onClick={() => setAdding(true)}
        >
          + Add my own stitch
        </button>
      )}
    </>
  );
}
