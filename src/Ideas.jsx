import React, { useRef, useState } from "react";
import {
  Sparkles,
  PenLine,
  Trash2,
  ArrowRight,
  Check,
  Plus,
  FolderHeart,
} from "lucide-react";
import { ReferencePhotoInput } from "./ReferencePhoto.jsx";
import { ideaTitle } from "./ideas.js";
import { ErrorMessage } from "./ProjectForms.jsx";

const uid = () => crypto.randomUUID();
const details = ["Size", "Colors", "Yarn I have", "Who it's for", "Style"];

// Capture or view one idea in the notebook, then choose what happens next.
export function IdeaSheet({
  idea: existing,
  photo: initialPhoto = null,
  state,
  setState,
  close,
  notify,
  openModal,
  openProject,
}) {
  const [editing, setEditing] = useState(!existing),
    [text, setText] = useState(existing?.text || ""),
    [photo, setPhoto] = useState(
      existing ? existing.photo || null : initialPhoto,
    ),
    [photoBusy, setPhotoBusy] = useState(false),
    [saved, setSaved] = useState(existing || null),
    [confirmDelete, setConfirmDelete] = useState(false),
    [error, setError] = useState("");
  const textRef = useRef(null);
  const addDetail = (label) => {
    setText((v) => `${v.trimEnd()}${v.trim() ? "\n" : ""}${label}: `);
    requestAnimationFrame(() => {
      const el = textRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  };
  const save = (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Write a few words about the idea first.");
      return;
    }
    const next = saved
      ? { ...saved, text: text.trim(), photo: photo || null }
      : {
          id: uid(),
          text: text.trim(),
          photo: photo || null,
          created: new Date().toISOString(),
        };
    setState((s) => ({
      ...s,
      ideas: saved
        ? (s.ideas || []).map((i) => (i.id === next.id ? next : i))
        : [next, ...(s.ideas || [])],
    }));
    setSaved(next);
    setEditing(false);
    setError("");
    notify(saved ? "Idea updated." : "Saved to your idea notebook.");
  };
  const remove = () => {
    setState((s) => ({
      ...s,
      ideas: (s.ideas || []).filter((i) => i.id !== saved.id),
    }));
    close();
    notify("Idea deleted.");
  };
  if (editing)
    return (
      <form className="sb-idea-form" onSubmit={save}>
        <ReferencePhotoInput
          photo={photo}
          onChange={setPhoto}
          onBusyChange={setPhotoBusy}
        />
        <label className="field">
          <span>What's the idea?</span>
          <textarea
            ref={textRef}
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="A little frog plushie, sitting up, about palm-sized…"
            maxLength={5000}
          />
        </label>
        <div className="detail-chips" role="group" aria-label="Add a detail">
          {details.map((label) => (
            <button
              key={label}
              type="button"
              className="detail-chip"
              onClick={() => addDetail(label)}
            >
              <Plus size={13} /> {label}
            </button>
          ))}
        </div>
        <ErrorMessage error={error} />
        <button
          className="button primary full"
          type="submit"
          disabled={photoBusy}
        >
          {saved ? "Save changes" : "Save idea"}
        </button>
        {saved && (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setText(saved.text);
              setPhoto(saved.photo || null);
              setEditing(false);
            }}
          >
            Cancel
          </button>
        )}
      </form>
    );
  const project =
    saved.projectId && state.projects.find((p) => p.id === saved.projectId);
  return (
    <div className="sb-idea-view">
      <article className="sb-idea-card">
        {saved.photo ? (
          <img src={saved.photo} alt="Idea reference" />
        ) : (
          <span className="sb-idea-icon" aria-hidden="true">
            <Sparkles size={26} />
          </span>
        )}
        <div>
          <span className="sb-idea-status">
            <Check size={14} strokeWidth={3} />{" "}
            {project ? "Became a project" : "In your idea notebook"}
          </span>
          <strong>{ideaTitle(saved.text, 80)}</strong>
          {saved.text.length > ideaTitle(saved.text, 80).length && (
            <p>{saved.text}</p>
          )}
        </div>
      </article>
      {project ? (
        <button
          className="button primary full"
          onClick={() => {
            close();
            openProject(project.id);
          }}
        >
          <FolderHeart size={18} /> Open {project.name}
        </button>
      ) : (
        <>
          <h3 className="sb-idea-question">Make it a project?</h3>
          <button
            className="sb-choice primary"
            onClick={() =>
              openModal({ type: "pick", fromIdea: saved, mode: "ai" })
            }
          >
            <Sparkles size={24} />
            <span>
              <strong>Get an AI pattern draft</strong>
              <small>
                Send the idea{saved.photo ? " and photo" : ""} to ChatGPT, then
                paste the reply back
              </small>
            </span>
          </button>
          <button
            className="sb-choice"
            onClick={() =>
              openModal({ type: "pick", fromIdea: saved, mode: "write" })
            }
          >
            <PenLine size={24} />
            <span>
              <strong>Write rows as I go</strong>
              <small>
                Start with the first round and add each one while crocheting
              </small>
            </span>
            <ArrowRight size={18} />
          </button>
          <button className="button outline full" onClick={close}>
            Keep it as an idea for now
          </button>
        </>
      )}
      <div className="sb-idea-actions">
        <button className="text-link" onClick={() => setEditing(true)}>
          Edit idea
        </button>
        {!confirmDelete ? (
          <button className="text-link" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={14} /> Delete idea
          </button>
        ) : (
          <div className="sb-confirm" role="alert">
            <p>
              Delete this idea{saved.photo ? " and its photo" : ""}? This can't
              be undone.
              {project ? " The project stays." : ""}
            </p>
            <button
              className="button outline"
              onClick={() => setConfirmDelete(false)}
            >
              Don't delete
            </button>
            <button className="button danger" onClick={remove}>
              Delete idea
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
