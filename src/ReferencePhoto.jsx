import React, { useEffect, useId, useRef, useState } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { prepareYarnPhoto } from "./yarn-photo.js";

// Optional inspiration picture for a new design. Full-size phone photos are
// resized on this device (same helper as yarn photos) so they fit storage.
export function ReferencePhotoInput({ photo, onChange, onBusyChange }) {
  const id = useId();
  const active = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      active.current++;
      onBusyChange?.(false);
    },
    [onBusyChange],
  );
  const choose = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const token = ++active.current;
    setBusy(true);
    onBusyChange?.(true);
    setError("");
    try {
      const prepared = await prepareYarnPhoto(file);
      if (active.current === token) onChange(prepared);
    } catch (err) {
      // Keep any earlier picture when a replacement fails.
      if (active.current === token) setError(err.message);
    } finally {
      if (active.current === token) {
        setBusy(false);
        onBusyChange?.(false);
      }
    }
  };
  return (
    <div
      className="yarn-photo-input reference-photo-input"
      role="group"
      aria-label="Optional picture"
    >
      <p className="yarn-photo-label">
        Add a picture <span>(optional)</span>
      </p>
      {photo && (
        <img
          className="reference-photo"
          src={photo}
          alt="Your crochet reference"
        />
      )}
      <div className="purchase-actions">
        <label
          className="button outline"
          htmlFor={`${id}-camera`}
          aria-disabled={busy}
        >
          <Camera size={16} /> {photo ? "Retake" : "Take a photo"}
        </label>
        <input
          id={`${id}-camera`}
          className="visually-hidden"
          aria-label="Take a reference photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          disabled={busy}
          onChange={choose}
        />
        <label
          className="button outline"
          htmlFor={`${id}-file`}
          aria-disabled={busy}
        >
          <ImagePlus size={16} />{" "}
          {photo ? "Choose another" : "Choose a picture"}
        </label>
        <input
          id={`${id}-file`}
          className="visually-hidden"
          aria-label="Reference picture"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={choose}
        />
        {photo && (
          <button
            type="button"
            className="text-link"
            disabled={busy}
            onClick={() => {
              onChange(null);
              setError("");
            }}
          >
            <Trash2 size={14} /> Remove picture
          </button>
        )}
      </div>
      <p className="yarn-photo-help">
        A photo, screenshot, or sketch (JPG, PNG, or WebP up to 15 MB). It is
        resized and kept on this device, and leaves it only if you share it or
        request a draft. The AI makes a crochet interpretation, not an exact
        copy.
      </p>
      {busy && <p role="status">Preparing your picture…</p>}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
