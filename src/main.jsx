import appInfo from "../package.json";
import { libraryIds } from "./stitch-library.js";
import { categoryVisual } from "./categories.js";
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/plus-jakarta-sans/latin-800.css";
import { applyTextSize, readTextSize } from "./text-size.js";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  BookOpen,
  FolderHeart,
  Layers,
  GraduationCap,
  Plus,
  ArrowUpRight,
  ArrowRight,
  Search,
  Check,
  ChevronRight,
  ChevronLeft,
  X,
  Heart,
  MoreHorizontal,
  Leaf,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Download,
  Settings,
  ExternalLink,
  Scissors,
  Sparkles,
  Menu,
  Minus,
  Pencil,
  Trash2,
  ArrowLeft,
  Info,
  Undo2,
  ChevronDown,
  House,
  PenLine,
  Camera,
} from "lucide-react";
import { stitches, freshState } from "./data";
import {
  allPatterns,
  projectPattern,
  materialsFor,
  upgradeState,
  validateBackup,
  recommendations,
  translateTerms,
  stitchName,
  projectProgress,
  componentDone,
} from "./project.js";
import {
  activeProjects,
  reserved,
  available,
  shortages,
  canMake,
  finishProject,
} from "./model";
import { Yarn, PatternArt, HeroArt } from "./art";
import "./style.css";
import { Modal } from "./Modal";
import { Stat, SectionTitle, PageHeading, SearchInput, Empty } from "./ui";
import { localDay, pendingYards } from "./purchases.js";
import { DeliveryReminders } from "./Purchases.jsx";
import { CategoryTile, ProgressRing } from "./sb-ui.jsx";
import { RowWriter } from "./RowWriter.jsx";
import { ideaTitle } from "./ideas.js";
import { prepareYarnPhoto } from "./yarn-photo.js";
const brandMark =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="%235e2b7e"/><g fill="none" stroke="%23fff9ec" stroke-width="3"><circle cx="30" cy="34" r="17"/><path d="M16 25q25 0 28 18M14 33q18-3 25 15M23 18q-6 23 9 32M34 17q-9 22 10 24M43 26l12-17q3-6-2-5"/></g></svg>'.replaceAll(
      "%23",
      "#",
    ),
  );
const KEY = "loop-and-learn.v1";
const nav = [
  ["Dashboard", House],
  ["Patterns", BookOpen],
  ["My projects", FolderHeart],
  ["Yarn stash", Layers],
  ["Stitch library", GraduationCap],
];
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (validateBackup(s)) return upgradeState(s);
  } catch {}
  return upgradeState(freshState());
}
const uid = () => crypto.randomUUID();
const cap = (t = "") => t.charAt(0).toUpperCase() + t.slice(1);
function App() {
  const [state, setState] = useState(load),
    [page, setPage] = useState("Dashboard"),
    [modal, setModal] = useState(null),
    [toast, setToast] = useState(""),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState("All patterns"),
    [onlySaved, setOnlySaved] = useState(false),
    [ready, setReady] = useState(false),
    [projectFilter, setProjectFilter] = useState("Active"),
    [mobile, setMobile] = useState(false),
    [selected, setSelected] = useState(null),
    [selectedPiece, setSelectedPiece] = useState("overview"),
    [projectTab, setProjectTab] = useState("work"),
    [showDoneSteps, setShowDoneSteps] = useState(false),
    [showAllIdeas, setShowAllIdeas] = useState(false),
    [pieceError, setPieceError] = useState(""),
    [storageError, setStorageError] = useState(false),
    [today, setToday] = useState(localDay),
    [stitchFilter, setStitchFilter] = useState("My stitches"),
    [difficulty, setDifficulty] = useState("All levels");
  const [installPrompt, setInstallPrompt] = useState(null),
    [installed, setInstalled] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [state]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const updateDay = () => setToday(localDay());
    const timer = setInterval(updateDay, 60000);
    window.addEventListener("focus", updateDay);
    document.addEventListener("visibilitychange", updateDay);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", updateDay);
      document.removeEventListener("visibilitychange", updateDay);
    };
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const updateInstalled = () =>
      setInstalled(media.matches || navigator.standalone === true);
    const captureInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const markInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    updateInstalled();
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    window.addEventListener("appinstalled", markInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
      window.removeEventListener("appinstalled", markInstalled);
    };
  }, []);
  const notify = (t) => setToast(t);
  const installApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    setInstallPrompt(null);
    notify(
      outcome === "accepted"
        ? "Stitchbook was added to your home screen."
        : "You can add Stitchbook from Chrome’s menu whenever you’re ready.",
    );
  };
  const go = (p) => {
    setPage(p);
    setSelected(null);
    setSelectedPiece("overview");
    setPieceError("");
    setQuery("");
    setMobile(false);
    window.scrollTo(0, 0);
  };
  const patterns = allPatterns(state),
    term = state.profile?.terminology || "US";
  const active = activeProjects(state),
    short = shortages(state),
    mastered = stitches.filter((s) => state.skills[s.id] === "Mastered").length,
    completed = state.projects.filter((p) => p.status === "completed");
  const savePattern = (id) => {
    setState((s) => ({
      ...s,
      saved: s.saved.includes(id)
        ? s.saved.filter((x) => x !== id)
        : [...s.saved, id],
    }));
  };
  const updateProject = (id, change) =>
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === id ? { ...p, ...change } : p)),
    }));
  const markProgress = (id, change) =>
    updateProject(id, { ...change, lastWorkedAt: Date.now() });
  const stepInfo = (p) => {
    const pattern = projectPattern(state, p),
      pieces = pattern.components || [],
      progress = projectProgress(pattern, p);
    let next = null;
    if (pieces.length) {
      for (const piece of pieces) {
        const d = componentDone(p, piece);
        if (d.length < piece.instructions.length) {
          const ins = piece.instructions[d.length];
          next = {
            label: `${piece.name} · ${piece.itemLabel} ${d.length + 1}`,
            text: ins.text,
          };
          break;
        }
      }
    } else {
      const i = pattern.instructions.findIndex((_, i) => !p.done.includes(i));
      if (i >= 0)
        next = {
          label: `${cap(pattern.unit)} ${i + 1}`,
          text: pattern.instructions[i].text,
        };
    }
    return { pattern, done: progress.completed, total: progress.total, next };
  };
  const openProject = (id) => {
    go("My projects");
    setProjectTab("work");
    setShowDoneSteps(false);
    setSelected(id);
    setSelectedPiece("overview");
    setPieceError("");
  };
  const startProject = (p) => setModal({ type: "start", pattern: p });
  const skillGap = (p) =>
    p.stitches.filter((id) => state.skills[id] !== "Mastered").length;
  const patternCard = (p) => (
    <article className="pattern-card" key={p.id}>
      <button
        className="pattern-image"
        style={{
          background: categoryVisual(p.category).background,
        }}
        onClick={() => setModal({ type: "pattern", pattern: p })}
        aria-label={`View ${p.name}`}
      >
        <PatternArt category={p.category} type={p.art} color={p.color} />
      </button>
      <button
        className={
          "save-button " + (state.saved.includes(p.id) ? "is-saved" : "")
        }
        aria-label={`${state.saved.includes(p.id) ? "Unsave" : "Save"} ${p.name}`}
        onClick={() => savePattern(p.id)}
      >
        <Heart
          size={17}
          fill={state.saved.includes(p.id) ? "currentColor" : "none"}
        />
      </button>
      <div className="pattern-content">
        <div className="eyebrow">
          {p.category} <span>·</span> {p.level}
        </div>
        <button
          className="title-button"
          onClick={() => setModal({ type: "pattern", pattern: p })}
        >
          {p.name}
        </button>
        <p>{p.subtitle}</p>
        <div className="pattern-meta">
          <span>
            {p.yards} yd <span className="dot">·</span> {p.hook}
          </span>
          {canMake(state, p) ? (
            <span className="ready-tag">
              <Check size={12} /> Stash ready
            </span>
          ) : (
            <span>
              {p.instructions.length} {p.unit}s
            </span>
          )}
        </div>
      </div>
    </article>
  );
  const projectCard = (p) => {
    const pattern = projectPattern(state, p),
      progress = projectProgress(pattern, p),
      pct = Math.round((progress.completed / progress.total) * 100),
      y = state.yarn.find((y) => y.id === p.yarnId);
    return (
      <button
        className="project-card"
        key={p.id}
        onClick={() => openProject(p.id)}
      >
        <div
          className="project-art"
          style={{
            background: categoryVisual(pattern.category).background,
          }}
        >
          <PatternArt
            category={pattern.category}
            type={pattern.art}
            color={y?.hex || pattern.color}
          />
        </div>
        <div className="project-body">
          <div className="project-top">
            <span className="eyebrow">{pattern.category}</span>
            <ArrowUpRight size={18} />
          </div>
          <h3>{p.name}</h3>
          <p>{pattern.name}</p>
          <div className="progress-text">
            <span>
              {p.status === "completed"
                ? "Completed"
                : pattern.components?.length
                  ? `${progress.completed} of ${progress.total} steps · ${progress.completedPieces} of ${progress.pieceCount} pieces complete`
                  : `${progress.completed} of ${progress.total} ${pattern.unit}s`}
            </span>
            <strong>{pct}%</strong>
          </div>
          <div className="progress-track">
            <span style={{ width: pct + "%" }} />
          </div>
        </div>
      </button>
    );
  };
  function Dashboard() {
    // Most recently worked first; a project never worked on counts from the
    // day it was started.
    const recency = (p) => p.lastWorkedAt || Date.parse(p.created) || 0;
    const ordered = [...active].sort((a, b) => recency(b) - recency(a));
    const lead = ordered[0],
      others = ordered.slice(1);
    const leadInfo = lead && stepInfo(lead);
    return (
      <div className="sb-home">
        <div className="sb-home-heading">
          <div>
            <h1>Hi, {state.maker}</h1>
            <p>What are we making today?</p>
          </div>
          <button
            className="button primary"
            onClick={() => setModal({ type: "pick" })}
          >
            <Plus size={17} /> New project
          </button>
        </div>
        {!state.profile?.onboarded && (
          <section className="profile-invite">
            <div>
              <strong>What kind of crocheter are you?</strong>
              <p>
                Set your crochet rhythm, the stitches you know, terminology, and
                optional supplies.
              </p>
            </div>
            <button
              className="button outline"
              onClick={() => setModal({ type: "profile" })}
            >
              Set up my crochet profile <ArrowRight size={15} />
            </button>
            <button
              className="icon-button"
              aria-label="Skip profile setup for now"
              onClick={() =>
                setState((s) => ({
                  ...s,
                  profile: { ...s.profile, onboarded: true, level: "Beginner" },
                }))
              }
            >
              <X size={16} />
            </button>
          </section>
        )}
        {lead ? (
          <section
            className="sb-continue"
            aria-label="Pick up where you left off"
          >
            <div className="sb-continue-top">
              <ProgressRing done={leadInfo.done} total={leadInfo.total} light />
              <div>
                <span className="sb-continue-kicker">
                  Pick up where you left off
                </span>
                <h2>{lead.name}</h2>
              </div>
            </div>
            {leadInfo.next ? (
              <p className="sb-continue-step">
                <strong>{leadInfo.next.label}</strong> ·{" "}
                {translateTerms(
                  leadInfo.next.text,
                  leadInfo.pattern.terminology || "US",
                  term,
                )}
              </p>
            ) : (
              <p className="sb-continue-step">
                Every {leadInfo.pattern.unit} is checked off. Ready to finish.
              </p>
            )}
            <button
              className="sb-continue-button"
              onClick={() => openProject(lead.id)}
            >
              Continue <ArrowRight size={18} />
            </button>
          </section>
        ) : (
          <Empty
            icon={FolderHeart}
            title="Your hook is ready"
            text="Design something new, paste a pattern, or choose one from the library."
            action="New project"
            onClick={() => setModal({ type: "pick" })}
          />
        )}
        <section className="sb-section" aria-labelledby="idea-heading">
          <h2 id="idea-heading" className="sb-section-heading">
            Idea notebook
          </h2>
          <div className="sb-idea-capture">
            <button
              className="sb-idea-input"
              onClick={() => setModal({ type: "idea" })}
            >
              <PenLine size={20} /> Jot down a design idea…
            </button>
            <label
              className="sb-idea-camera"
              aria-label="Start an idea from a photo"
            >
              <Camera size={22} />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="visually-hidden"
                onChange={async (e) => {
                  const file = e.target.files[0];
                  e.target.value = "";
                  if (!file) return;
                  try {
                    setModal({
                      type: "idea",
                      photo: await prepareYarnPhoto(file),
                    });
                  } catch (err) {
                    notify(err.message);
                  }
                }}
              />
            </label>
          </div>
          {(state.ideas || []).length > 0 && (
            <div className="sb-list">
              {(showAllIdeas ? state.ideas : state.ideas.slice(0, 3)).map(
                (idea) => (
                  <button
                    className="sb-list-row"
                    key={idea.id}
                    onClick={() => setModal({ type: "idea", idea })}
                  >
                    {idea.photo ? (
                      <img className="sb-idea-thumb" src={idea.photo} alt="" />
                    ) : (
                      <span className="sb-idea-thumb icon" aria-hidden="true">
                        <Sparkles size={20} />
                      </span>
                    )}
                    <span className="sb-list-main">
                      <strong>{ideaTitle(idea.text)}</strong>
                      <small>
                        {idea.projectId &&
                        state.projects.some((p) => p.id === idea.projectId)
                          ? "Became a project"
                          : "Idea"}
                      </small>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ),
              )}
              {state.ideas.length > 3 && (
                <button
                  className="sb-list-more"
                  onClick={() => setShowAllIdeas(!showAllIdeas)}
                >
                  {showAllIdeas
                    ? "Show fewer"
                    : `Show all ${state.ideas.length} ideas`}
                </button>
              )}
            </div>
          )}
        </section>
        <DeliveryReminders
          state={state}
          setState={setState}
          today={today}
          openModal={setModal}
          notify={notify}
        />
        {short.length > 0 && (
          <button
            className="sb-yarn-alert"
            onClick={() => setModal({ type: "shopping" })}
          >
            <span className="sb-swatches" aria-hidden="true">
              {short.slice(0, 3).map((y) => (
                <span key={y.id} style={{ background: y.hex }} />
              ))}
            </span>
            <span>
              <strong>Need more yarn</strong>{" "}
              {short
                .slice(0, 2)
                .map((y) => `${y.color} +${y.short} yd`)
                .join(" · ")}
              {short.length > 2 ? ` · ${short.length - 2} more` : ""}
              <small>Includes yarn reserved for all active projects.</small>
            </span>
            <ChevronRight size={18} />
          </button>
        )}
        {others.length > 0 && (
          <section className="sb-section">
            <SectionTitle
              title="Also on the hook"
              action="All projects"
              onClick={() => go("My projects")}
            />
            <div className="sb-list">
              {others.map((p) => {
                const info = stepInfo(p);
                return (
                  <button
                    className="sb-list-row"
                    key={p.id}
                    onClick={() => openProject(p.id)}
                  >
                    <CategoryTile category={info.pattern.category} />
                    <span className="sb-list-main">
                      <strong>{p.name}</strong>
                      <span className="sb-mini-progress">
                        <span className="progress-track">
                          <span
                            style={{
                              width: (info.done / info.total) * 100 + "%",
                            }}
                          />
                        </span>
                        <small>
                          {info.next ? info.next.label : "Ready to finish"}
                        </small>
                      </span>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                );
              })}
            </div>
          </section>
        )}
        <section className="sb-section">
          <SectionTitle
            title={
              state.profile?.onboarded ? "Patterns for you" : "Patterns to try"
            }
            action="All patterns"
            onClick={() => go("Patterns")}
          />
          <div className="sb-list">
            {recommendations(state)
              .slice(0, 3)
              .map((p) => (
                <button
                  className="sb-list-row"
                  key={p.id}
                  onClick={() => setModal({ type: "pattern", pattern: p })}
                >
                  <CategoryTile category={p.category} />
                  <span className="sb-list-main">
                    <strong>{p.name}</strong>
                    <small>
                      {p.instructions.length} {p.unit}s · {p.level}
                    </small>
                  </span>
                  <ChevronRight size={18} />
                </button>
              ))}
          </div>
        </section>
        <div className="sb-quick-links" role="group" aria-label="More">
          <button onClick={() => go("Yarn stash")}>
            <Layers size={18} /> Yarn stash
          </button>
          <button onClick={() => go("Stitch library")}>
            <GraduationCap size={18} /> Stitch guides
          </button>
        </div>
      </div>
    );
  }
  function PatternPage() {
    let list = patterns.filter(
      (p) =>
        (category === "All patterns" || p.category === category) &&
        (difficulty === "All levels" || p.level === difficulty) &&
        (!onlySaved || state.saved.includes(p.id)) &&
        (!ready || canMake(state, p)) &&
        `${p.name} ${p.subtitle} ${p.category} ${p.occasion} ${p.level}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    );
    return (
      <>
        <PageHeading
          eyebrow="A LITTLE INSPIRATION"
          title="Find your next favorite."
          text="Something cozy, something useful, something entirely yours."
          action="New project"
          onClick={() => setModal({ type: "pick" })}
        />
        <div className="library-banner">
          <BookOpen size={22} />
          <div>
            <strong>A small collection to grow with</strong>
            <p>
              {patterns.length} patterns · {term} terminology first · Yardage is
              an estimate
            </p>
          </div>
        </div>
        <div className="toolbar">
          <SearchInput
            query={query}
            setQuery={setQuery}
            placeholder="Search patterns, occasions, or ideas…"
          />
          <label className="difficulty-filter">
            Difficulty
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option>All levels</option>
              {[
                "Beginner",
                "Confident beginner",
                "Intermediate",
                "Advanced",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button
            className={
              "button outline " + (onlySaved ? "selected-control" : "")
            }
            onClick={() => setOnlySaved(!onlySaved)}
          >
            <Heart size={16} /> Saved ({state.saved.length})
          </button>
          <label className="check-filter">
            <input
              type="checkbox"
              checked={ready}
              onChange={(e) => setReady(e.target.checked)}
            />{" "}
            Use my stash
          </label>
        </div>
        <div className="tabs">
          {["All patterns", "Plushies", "Clothing", "Home", "Accessories"].map(
            (c) => (
              <button
                key={c}
                className={category === c ? "active" : ""}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ),
          )}
        </div>
        <div className="results-line">
          {list.length} patterns to make your own{" "}
          <span>
            Materials checked against unreserved, matching-weight yarn
          </span>
        </div>
        <div className="pattern-grid">{list.map(patternCard)}</div>
        {!list.length && (
          <Empty
            icon={Search}
            title="No patterns just yet"
            text="Try another search or turn off a filter."
            action="Clear filters"
            onClick={() => {
              setQuery("");
              setCategory("All patterns");
              setDifficulty("All levels");
              setReady(false);
              setOnlySaved(false);
            }}
          />
        )}
        <p className="page-footnote">
          Patterns are sample or maker-supplied instructions and have not been
          independently test-crocheted. AI drafts require the connected AI helper and
          human review. Check gauge, fit, and materials before making a gift.
        </p>
      </>
    );
  }
  function ProjectsPage() {
    const p = state.projects.find((p) => p.id === selected);
    if (p) return ProjectDetail({ project: p });
    const list = state.projects.filter(
      (p) =>
        p.status === projectFilter.toLowerCase() &&
        p.name.toLowerCase().includes(query.toLowerCase()),
    );
    return (
      <>
        <PageHeading
          eyebrow="A STITCH HERE, A STITCH THERE"
          title="Your handmade stories."
          text="Every project starts somewhere. Keep your place, and enjoy the making."
          action="New project"
          onClick={() => setModal({ type: "pick" })}
        />
        <div className="toolbar">
          <SearchInput
            query={query}
            setQuery={setQuery}
            placeholder="Find a project…"
          />
        </div>
        <div className="tabs">
          {["Active", "Completed"].map((c) => (
            <button
              key={c}
              className={projectFilter === c ? "active" : ""}
              onClick={() => setProjectFilter(c)}
            >
              {c}{" "}
              <span>
                {
                  state.projects.filter((p) => p.status === c.toLowerCase())
                    .length
                }
              </span>
            </button>
          ))}
        </div>
        <div className="project-grid large-projects">
          {list.map(projectCard)}
        </div>
        {!list.length && (
          <Empty
            icon={FolderHeart}
            title={
              query
                ? "No matching projects"
                : projectFilter === "Completed"
                  ? "Your future finish line"
                  : "Your hook is ready"
            }
            text={
              projectFilter === "Completed"
                ? "Finished projects will find a home here."
                : "Choose a pattern to start your next handmade story."
            }
            action="New project"
            onClick={() => setModal({ type: "pick" })}
          />
        )}
      </>
    );
  }
  function ProjectDetail({ project: p }) {
    const pat = projectPattern(state, p),
      src = pat.terminology || "US",
      pieces = pat.components || [],
      hasPieces = pieces.length > 0,
      progress = projectProgress(pat, p),
      done = progress.completed,
      total = progress.total,
      all = done === total,
      isActive = p.status === "active",
      tr = (text) => translateTerms(text, src, term);
    // The piece shown on the Work and Pattern tabs.
    const workPiece = hasPieces
      ? pieces.find((x) => x.id === selectedPiece) ||
        pieces.find(
          (x) => componentDone(p, x).length < x.instructions.length,
        ) ||
        pieces[pieces.length - 1]
      : null;
    const steps = hasPieces ? workPiece.instructions : pat.instructions,
      itemLabel = hasPieces ? workPiece.itemLabel : cap(pat.unit),
      pieceDone = hasPieces ? componentDone(p, workPiece) : null,
      current = hasPieces
        ? pieceDone.length
        : steps.findIndex((_, i) => !p.done.includes(i)),
      stepsDone = current < 0 || current >= steps.length;
    const markDone = () => {
      if (!isActive || stepsDone) return;
      setPieceError("");
      if (hasPieces)
        markProgress(p.id, {
          componentProgress: {
            ...p.componentProgress,
            [workPiece.id]: [...pieceDone, current],
          },
        });
      else
        markProgress(p.id, {
          done: [...p.done, current].sort((a, b) => a - b),
        });
    };
    const undo = () => {
      if (!isActive) return;
      if (hasPieces) {
        if (!pieceDone.length) return;
        markProgress(p.id, {
          componentProgress: {
            ...p.componentProgress,
            [workPiece.id]: pieceDone.slice(0, -1),
          },
        });
      } else {
        if (!p.done.length) return;
        const before = p.done.filter((i) => current < 0 || i < current),
          drop = before.length ? Math.max(...before) : Math.max(...p.done);
        markProgress(p.id, { done: p.done.filter((i) => i !== drop) });
      }
    };
    const canUndo =
      isActive && (hasPieces ? pieceDone.length > 0 : p.done.length > 0);
    const abbreviations = pat.stitches
      .map((id) => stitches.find((s) => s.id === id))
      .filter(Boolean)
      .slice(0, 4)
      .map((s) => `${s.abbr} ${stitchName(s, term).toLowerCase()}`)
      .join(" · ");
    const piecePicker = hasPieces && (
      <div className="sb-piece-picker" role="group" aria-label="Pieces">
        {pieces.map((item) => {
          const d = componentDone(p, item).length,
            complete = d === item.instructions.length;
          return (
            <button
              type="button"
              key={item.id}
              className={
                "sb-chip" +
                (item.id === workPiece.id ? " active" : "") +
                (complete ? " complete" : "")
              }
              aria-pressed={item.id === workPiece.id}
              onClick={() => {
                setSelectedPiece(item.id);
                setPieceError("");
              }}
            >
              {complete && <Check size={14} />} {item.name}
              <small>
                {d}/{item.instructions.length}
              </small>
            </button>
          );
        })}
      </div>
    );
    const tabs = [
      ["work", "Work"],
      ["pattern", "Pattern"],
      ["yarn", "Yarn"],
      ["notes", "Notes"],
    ];
    const workTab =
      p.writing && isActive ? (
        <div className="sb-work">
          <RowWriter
            key={p.id}
            project={p}
            pattern={pat}
            shortcuts={state.customStitchShortcuts || []}
            setState={setState}
            notify={notify}
          />
        </div>
      ) : (
        <div className="sb-work">
          {piecePicker}
          {p.status === "completed" ? (
            <section className="sb-current done">
              <span className="sb-current-kicker">Finished</span>
              <p className="sb-current-text">All done. Lovely work.</p>
              <p className="sb-muted">
                {p.actualYards} yd used · Yarn deducted from stash
              </p>
            </section>
          ) : !stepsDone ? (
            <section className="sb-current" aria-label="Current step">
              <div className="sb-current-top">
                <span className="sb-current-kicker">You're on</span>
                {steps[current].count != null && (
                  <span className="sb-pill">
                    {steps[current].count} stitches
                  </span>
                )}
              </div>
              <h2 className="sb-current-label">
                {hasPieces && <small>{workPiece.name}</small>}
                {itemLabel} {current + 1}
              </h2>
              <p className="sb-current-text">{tr(steps[current].text)}</p>
              {src !== term && (
                <p className="sb-muted">
                  {src} original: {steps[current].text}
                </p>
              )}
              {abbreviations && (
                <p className="sb-current-help">{abbreviations}</p>
              )}
            </section>
          ) : (
            <section className="sb-current done" aria-label="Current step">
              <span className="sb-current-kicker">
                {hasPieces ? `${workPiece.name} complete` : "All checked off"}
              </span>
              <p className="sb-current-text">
                {all
                  ? "Every step is done. Record your actual yarn use to finish."
                  : "This piece is done. Choose another piece above."}
              </p>
              {all && pat.finish && (
                <p className="sb-muted">Finishing: {tr(pat.finish)}</p>
              )}
            </section>
          )}
          {!stepsDone && current + 1 < steps.length && (
            <section className="sb-coming" aria-label="Coming up">
              <span className="sb-coming-title">Coming up</span>
              {steps.slice(current + 1, current + 3).map((s, i) => (
                <div className="sb-coming-row" key={i}>
                  <span className="sb-coming-label">
                    {itemLabel} {current + i + 2}
                  </span>
                  <span className="sb-coming-text">{tr(s.text)}</span>
                  {s.count != null && (
                    <span className="sb-coming-count">{s.count} st</span>
                  )}
                </div>
              ))}
            </section>
          )}
          {isActive && (
            <div className="sb-action-bar">
              <button
                className="sb-undo"
                onClick={undo}
                disabled={!canUndo}
                aria-label="Undo last checked step"
              >
                <Undo2 size={22} />
              </button>
              {all ? (
                <button
                  className="sb-done finish"
                  onClick={() => setModal({ type: "finish", project: p })}
                >
                  <CheckCircle2 size={22} /> Finish project
                </button>
              ) : stepsDone ? (
                <button
                  className="sb-done"
                  onClick={() => setProjectTab("pattern")}
                >
                  See all pieces
                </button>
              ) : (
                <button className="sb-done" onClick={markDone}>
                  <Check size={22} strokeWidth={2.6} /> Done · {itemLabel}{" "}
                  {current + 1}
                </button>
              )}
            </div>
          )}
        </div>
      );
    // Fold finished steps from the start, but keep the most recently
    // finished one visible so a step never vanishes as it is checked.
    const prefixDone = hasPieces
      ? 0
      : (() => {
          let k = 0;
          while (k < steps.length && p.done.includes(k)) k++;
          return Math.max(0, k - 1);
        })();
    const collapse = !hasPieces && prefixDone >= 2 && !showDoneSteps;
    const patternTab = (
      <div className="sb-pattern">
        {pat.setup && (
          <details className="sb-fold">
            <summary>
              Before you begin <ChevronDown size={18} />
            </summary>
            <p>{tr(pat.setup)}</p>
          </details>
        )}
        {piecePicker}
        {hasPieces && workPiece.setup && (
          <div className="info-box piece-setup">
            <strong>For this piece</strong>
            <p>{tr(workPiece.setup)}</p>
          </div>
        )}
        {steps.length === 0 && (
          <p className="sb-card sb-muted">
            No {pat.unit}s written yet. Use the Work tab to write {pat.unit} 1
            once you've crocheted it.
          </p>
        )}
        <section
          className="sb-steps instructions"
          aria-label="Steps"
          hidden={!steps.length}
        >
          {!hasPieces && prefixDone >= 2 && (
            <button
              className="sb-steps-summary"
              onClick={() => setShowDoneSteps(!showDoneSteps)}
              aria-expanded={showDoneSteps}
            >
              <span className="sb-check-dot done" aria-hidden="true">
                <Check size={16} strokeWidth={3} />
              </span>
              <span>
                {cap(pat.unit)}s 1–{prefixDone} done
              </span>
              <small>{showDoneSteps ? "Hide" : "Show"}</small>
            </button>
          )}
          {steps.map((r, i) => {
            if (collapse && i < prefixDone) return null;
            const checked = hasPieces
                ? pieceDone.includes(i)
                : p.done.includes(i),
              locked = hasPieces && i > pieceDone.length,
              isCurrent = i === current && isActive;
            return (
              <label
                key={i}
                className={
                  "instruction sb-step" +
                  (checked ? " done" : "") +
                  (locked ? " locked" : "") +
                  (isCurrent ? " current" : "")
                }
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!isActive || (hasPieces && checked)}
                  onChange={() => {
                    if (hasPieces) {
                      if (i !== pieceDone.length) {
                        setPieceError(
                          `Complete ${workPiece.itemLabel} ${pieceDone.length + 1} before marking ${workPiece.itemLabel} ${i + 1} complete.`,
                        );
                        return;
                      }
                      setPieceError("");
                      markProgress(p.id, {
                        componentProgress: {
                          ...p.componentProgress,
                          [workPiece.id]: [...pieceDone, i],
                        },
                      });
                    } else
                      markProgress(p.id, {
                        done: p.done.includes(i)
                          ? p.done.filter((x) => x !== i)
                          : [...p.done, i].sort((a, b) => a - b),
                      });
                  }}
                />
                <span className="round-label">
                  {itemLabel} {i + 1}
                  {isCurrent && <em className="sb-pill">You're on</em>}
                </span>
                <span className="round-text">
                  {tr(r.text)}
                  {src !== term && (
                    <small className="source-terms">
                      {src} original: {r.text}
                    </small>
                  )}
                  {locked && (
                    <small>
                      Locked until {workPiece.itemLabel.toLowerCase()} {i} is
                      complete
                    </small>
                  )}
                </span>
                {r.count != null && (
                  <span className="sb-step-count">{r.count} st</span>
                )}
              </label>
            );
          })}
        </section>
        {pieceError && (
          <p className="form-error piece-error" role="alert">
            <AlertCircle size={16} />
            {pieceError}
          </p>
        )}
        {pat.finish && (
          <details className="sb-fold">
            <summary>
              Finishing touches <ChevronDown size={18} />
            </summary>
            <p>{tr(pat.finish)}</p>
          </details>
        )}
        <section className="sb-card">
          <h3>Stitches in this pattern</h3>
          <div className="stitch-links">
            {pat.stitches.map((id) => {
              const s = stitches.find((x) => x.id === id);
              if (!s) return null;
              return (
                <div className="required-stitch" key={id}>
                  <button
                    onClick={() => setModal({ type: "stitch", stitch: s })}
                  >
                    <span>
                      <strong>{stitchName(s, term)}</strong>
                      <small>
                        {s.name} · {s.abbr} · US
                      </small>
                    </span>
                    {state.skills[id] === "Mastered" ? (
                      <CheckCircle2 size={18} className="green" />
                    ) : (
                      <ChevronRight size={18} />
                    )}
                  </button>
                  {(!state.skills[id] ||
                    state.skills[id] === "Want to learn") && (
                    <div className="new-stitch-prompt">
                      <p>New to you, or already familiar?</p>
                      <button
                        className="text-link"
                        aria-label={`Learn ${s.name}`}
                        onClick={() => {
                          setState((st) => ({
                            ...st,
                            skills: { ...st.skills, [id]: "Learning" },
                          }));
                          setModal({ type: "stitch", stitch: s });
                        }}
                      >
                        Learn this stitch
                      </button>
                      <button
                        className="text-link"
                        aria-label={`I know ${s.name}`}
                        onClick={() =>
                          setState((st) => ({
                            ...st,
                            skills: { ...st.skills, [id]: "Mastered" },
                          }))
                        }
                      >
                        I know this stitch
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
    const yarnTab = (
      <section className="sb-card sb-materials">
        <h3>Your materials</h3>
        {materialsFor(p).map((m, i) => {
          const yarn = state.yarn.find((y) => y.id === m.yarnId);
          return (
            <div className="project-material" key={m.id}>
              <div className="yarn-detail">
                <span
                  className="swatch large"
                  style={{ background: yarn?.hex || "#e1d6bd" }}
                />
                <div>
                  <strong>
                    {m.role || `Color ${i + 1}`} ·{" "}
                    {yarn?.color || "Need to buy"}
                  </strong>
                  <small>{yarn?.name || "No stash yarn assigned"}</small>
                </div>
              </div>
              <dl>
                <div>
                  <dt>{isActive ? "Reserved" : "Estimated"}</dt>
                  <dd>{m.yards} yd</dd>
                </div>
                <div>
                  <dt>Yarn weight</dt>
                  <dd>{m.weight || pat.weight}</dd>
                </div>
              </dl>
              {isActive && (!m.yarnId || available(state, m.yarnId) < 0) && (
                <p className="material-warning">
                  {m.yarnId
                    ? `${-available(state, m.yarnId)} yd short across active projects`
                    : "Assign yarn in Edit project after buying it."}
                </p>
              )}
            </div>
          );
        })}
        <dl>
          <div>
            <dt>Hook</dt>
            <dd>{pat.hook}</dd>
          </div>
        </dl>
        {p.additionalSupplies && (
          <p className="small-print">Other supplies: {p.additionalSupplies}</p>
        )}
        {p.referenceImage && (
          <img
            className="reference-photo"
            src={p.referenceImage}
            alt={`Reference for ${p.name}`}
          />
        )}
        <p className="small-print">
          Yarn amounts are estimates. Reserved yarn stays in your stash until
          you finish.
        </p>
      </section>
    );
    const notesTab = (
      <section className="sb-card">
        <h3>Little notes</h3>
        <textarea
          aria-label="Project notes"
          placeholder="A reminder, a color idea, a little win…"
          value={p.notes}
          onChange={(e) => updateProject(p.id, { notes: e.target.value })}
          rows={8}
        />
        <small className="muted">Saved as you type.</small>
      </section>
    );
    return (
      <div className="sb-project">
        <div className="sb-project-bar">
          <button
            className="sb-round-button"
            aria-label="All projects"
            onClick={() => {
              setSelected(null);
              setSelectedPiece("overview");
              setPieceError("");
            }}
          >
            <ChevronLeft size={22} />
          </button>
          <nav className="sb-tabs" aria-label="Project sections">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                className={projectTab === id ? "active" : ""}
                aria-current={projectTab === id ? "page" : undefined}
                onClick={() => setProjectTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
        <div className="sb-project-title">
          <ProgressRing done={done} total={total} />
          <div>
            <h1>{p.name}</h1>
            <p>
              {pat.name !== p.name ? `${pat.name} · ` : ""}
              {pat.hook} hook · {term} terms
              {p.writing ? " · writing as you go" : ""}
              {src !== term ? ` (source ${src})` : ""}
            </p>
          </div>
          {isActive && (
            <button
              className="sb-text-button"
              aria-label="Edit project"
              onClick={() => setModal({ type: "editProject", project: p })}
            >
              <Pencil size={16} /> Edit
            </button>
          )}
        </div>
        {projectTab === "work"
          ? workTab
          : projectTab === "pattern"
            ? patternTab
            : projectTab === "yarn"
              ? yarnTab
              : notesTab}
      </div>
    );
  }
  function StashPage() {
    const list = state.yarn.filter((y) =>
      `${y.name} ${y.color} ${y.fiber} ${y.weight}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    );
    return (
      <>
        <PageHeading
          eyebrow="GOOD THINGS IN YOUR BASKET"
          title="A stash full of possibilities."
          text="Know what you have. Make something you love."
          action="Add yarn"
          onClick={() => setModal({ type: "yarn" })}
        />
        <div className="stash-totals">
          <div>
            <span className="eyebrow">ON HAND</span>
            <strong>
              {state.yarn.reduce((n, y) => n + y.yards, 0).toLocaleString()}{" "}
              <small>yd</small>
            </strong>
          </div>
          <div>
            <span className="eyebrow">RESERVED FOR PROJECTS</span>
            <strong>
              {active.reduce((n, p) => n + p.yards, 0).toLocaleString()}{" "}
              <small>yd</small>
            </strong>
          </div>
          <div>
            <span className="eyebrow">TO TOP UP</span>
            <strong>
              {short.reduce((n, y) => n + y.short, 0)} <small>yd</small>
            </strong>
          </div>
          <button
            className="button outline"
            onClick={() => setModal({ type: "shopping" })}
          >
            <ShoppingBag size={16} /> Shopping list
          </button>
        </div>
        <div className="toolbar">
          <SearchInput
            query={query}
            setQuery={setQuery}
            placeholder="Search colors, fibers, or yarn names…"
          />
          <div className="purchase-actions">
            <button
              className="button outline"
              onClick={() => setModal({ type: "purchases" })}
            >
              Purchase history
            </button>
            <button
              className="button outline"
              onClick={() => setModal({ type: "purchase" })}
            >
              <Plus size={15} /> Record a purchase
            </button>
          </div>
        </div>
        <div className="yarn-grid">
          {list.map((y) => {
            const r = reserved(state, y.id),
              a = available(state, y.id);
            return (
              <article className="yarn-card" key={y.id}>
                <div className="yarn-visual">
                  {y.photo ? (
                    <img
                      className="yarn-photo"
                      src={y.photo}
                      alt={`${y.name} — ${y.color}`}
                    />
                  ) : (
                    <Yarn color={y.hex} />
                  )}
                  <button
                    className="icon-button"
                    aria-label={`Edit ${y.color}`}
                    onClick={() => setModal({ type: "yarn", yarn: y })}
                  >
                    <Pencil size={16} />
                  </button>
                </div>
                <div className="yarn-content">
                  <span className="eyebrow">
                    {y.fiber} · {y.weight}
                  </span>
                  <h3>{y.color}</h3>
                  <p>{y.name}</p>
                  <dl>
                    <div>
                      <dt>On hand</dt>
                      <dd>{y.yards} yd</dd>
                    </div>
                    <div>
                      <dt>Reserved</dt>
                      <dd>{r} yd</dd>
                    </div>
                  </dl>
                  {pendingYards(state, y.id) > 0 && (
                    <p className="pending-yarn-note">
                      {pendingYards(state, y.id)} yd purchased, awaiting
                      delivery
                    </p>
                  )}
                  <div className={"availability " + (a < 0 ? "low" : "")}>
                    <span>
                      {a < 0 ? "Needs a top-up" : "Available to plan"}
                    </span>
                    <strong>
                      {a < 0 ? Math.abs(a) : a} yd {a < 0 ? "short" : ""}
                    </strong>
                  </div>
                  <div className="purchase-actions yarn-purchase-actions">
                    <button
                      className="text-link"
                      aria-label={`Record purchase for ${y.color}`}
                      onClick={() =>
                        setModal({ type: "purchase", yarnId: y.id })
                      }
                    >
                      Record a purchase
                    </button>
                    <button
                      className="text-link"
                      aria-label={`Purchase history for ${y.color}`}
                      onClick={() =>
                        setModal({ type: "purchases", yarnId: y.id })
                      }
                    >
                      History
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {!list.length && (
          <Empty
            icon={Layers}
            title="Make room for some yarn"
            text="Add your yarn with its remaining yardage to start planning."
            action="Add yarn"
            onClick={() => setModal({ type: "yarn" })}
          />
        )}
        <div className="info-box inline-info">
          <Info size={18} />
          <p>
            “On hand” includes yarn set aside for active projects. Reservations
            are released when a project is canceled. Yarn is deducted only when
            you finish and confirm actual use.
          </p>
        </div>
      </>
    );
  }
  function StitchPage() {
    const filter = stitchFilter,
      setFilter = setStitchFilter;
    const list = stitches.filter(
      (s) =>
        `${s.name} ${s.abbr} ${s.kind}`
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        ((filter === "My stitches" && libraryIds(state).includes(s.id)) ||
          (filter === "Discover" && !libraryIds(state).includes(s.id)) ||
          (state.skills[s.id] || "Want to learn") === filter),
    );
    return (
      <>
        <PageHeading
          eyebrow="YOUR GROWING TOOLKIT"
          title="Every stitch is a new possibility."
          text="Learn it. Practice it. Come back whenever you need a little reminder."
        />
        <section className="skills-summary">
          <div
            className="skill-ring"
            style={{ "--pct": (mastered / stitches.length) * 100 + "%" }}
          >
            <span>
              {mastered}
              <small>of {stitches.length}</small>
            </span>
          </div>
          <div>
            <h2>Look how far you’ve come.</h2>
            <p>
              {libraryIds(state).length} stitches in your library · {mastered}{" "}
              mastered · {stitches.length} guides available. New projects add
              their required stitches automatically.
            </p>
            <span className="badge">Your pace. Your progress.</span>
          </div>
          <GraduationCap className="summary-cap" size={68} strokeWidth={1} />
        </section>
        <div className="toolbar">
          <SearchInput
            query={query}
            setQuery={setQuery}
            placeholder="Find a stitch or abbreviation…"
          />
        </div>
        <div className="tabs">
          {[
            "My stitches",
            "Discover",
            "Want to learn",
            "Learning",
            "Mastered",
          ].map((f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="stitch-grid">
          {list.map((s, i) => (
            <article className="stitch-card" key={s.id}>
              <div className="stitch-card-top">
                <span className={"stitch-glyph glyph-" + i} aria-hidden="true">
                  {{
                    ch: "∽",
                    sc: "×",
                    sl: "•",
                    hdc: "Ŧ",
                    dc: "Ŧ",
                    mr: "◎",
                    inc: "∨",
                    dec: "∧",
                    blo: "⌒",
                  }[s.id] || <Sparkles size={23} />}
                </span>
                <span
                  className={
                    "status-tag status-" +
                    (state.skills[s.id] || "Want to learn")
                      .split(" ")[0]
                      .toLowerCase()
                  }
                >
                  {state.skills[s.id] || "Want to learn"}
                </span>
              </div>
              <span className="eyebrow">
                {s.kind} · {s.abbr}
              </span>
              <h3>{stitchName(s, term)}</h3>
              <small className="muted">
                {term === "US"
                  ? translateTerms(s.name, "US", "UK") + " · UK"
                  : s.name + " · US"}
              </small>
              <p>{s.description}</p>
              <button
                className="text-link"
                onClick={() => setModal({ type: "stitch", stitch: s })}
              >
                Open stitch guide <ArrowRight size={15} />
              </button>
            </article>
          ))}
        </div>
        {!list.length && (
          <Empty
            icon={GraduationCap}
            title="A little room to grow"
            text="Try a different search or stitch status."
            action="Discover stitches"
            onClick={() => {
              setFilter("Discover");
              setQuery("");
            }}
          />
        )}
        <p className="page-footnote">
          Stitch guides retain their labeled US source; names show your
          preferred terminology. Statuses are yours to choose; finishing a
          project never marks a stitch mastered automatically.
        </p>
      </>
    );
  }
  return (
    <div className="app-shell" data-app-version={appInfo.version}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {mobile && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <button className="brand" onClick={() => go("Dashboard")}>
          <span className="brand-icon">
            <img src={brandMark} alt="" />
          </span>
          <span>
            Stitchbook<small>CROCHET PROJECTS</small>
          </span>
        </button>
        <div className="nav-label">YOUR STUDIO</div>
        <nav>
          {nav.map(([label, Icon]) => (
            <button
              key={label}
              className={page === label ? "active" : ""}
              onClick={() => go(label)}
            >
              <Icon size={19} strokeWidth={1.65} />
              <span>{label === "Dashboard" ? "Home" : label}</span>
              {label === "My projects" && <small>{active.length}</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-message">
            <div className="mini-flower" aria-hidden="true">
              <svg width="44" height="44" viewBox="0 0 44 44">
                {Array.from({ length: 8 }, (_, i) => (
                  <ellipse
                    key={i}
                    cx="22"
                    cy="12"
                    rx="2.5"
                    ry="10"
                    fill="currentColor"
                    transform={`rotate(${i * 45} 22 22)`}
                  />
                ))}
                <circle cx="22" cy="22" r="4" fill="#f5f3ed" />
              </svg>
            </div>
            <p>
              Good things
              <br />
              take a few stitches.
            </p>
            <span>A LITTLE EVERY DAY IS ENOUGH.</span>
          </div>
          <button
            className="profile"
            onClick={() => setModal({ type: "settings" })}
          >
            <span className="avatar">
              {state.maker.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>{state.maker}’s studio</strong>
              <small>Make yourself at home</small>
            </span>
            <Settings size={16} />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span>My studio</span>
            <ChevronRight size={13} />
            <strong>{page === "Dashboard" ? "Home" : page}</strong>
          </div>
          <div className="topbar-right">
            <span className={"save-status" + (storageError ? " error" : "")}>
              <span />{" "}
              {storageError ? "Changes not saved" : "Saved on this device"}
            </span>
            <button
              className="avatar small"
              aria-label="Studio settings"
              onClick={() => setModal({ type: "settings" })}
            >
              {state.maker.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>
        <main id="main">
          {storageError && (
            <div className="error-banner">
              Your browser couldn’t save your changes. Export a backup in Studio
              settings before leaving.
            </div>
          )}
          {page === "Dashboard"
            ? Dashboard()
            : page === "Patterns"
              ? PatternPage()
              : page === "My projects"
                ? ProjectsPage()
                : page === "Yarn stash"
                  ? StashPage()
                  : StitchPage()}
          <footer>
            <span>Stitchbook</span>
            <p>A place to plan projects and keep track of your ideas.</p>
            <span>v{appInfo.version} · MADE ONE STITCH AT A TIME</span>
          </footer>
        </main>
      </div>
      {modal && (
        <Modal
          modal={modal}
          close={() => setModal(null)}
          state={state}
          setState={setState}
          notify={notify}
          startProject={startProject}
          openProject={openProject}
          openProfile={() => setModal({ type: "profile" })}
          openModal={setModal}
          installPrompt={installPrompt}
          installed={installed}
          onInstall={installApp}
        />
      )}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast">
            <CheckCircle2 size={18} />
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
applyTextSize(readTextSize());
createRoot(document.getElementById("root")).render(<App />);
