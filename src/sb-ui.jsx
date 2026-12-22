import React from "react";
import { Rabbit, Shirt, House, ShoppingBag, Shapes } from "lucide-react";
import { categoryVisual } from "./categories.js";

const icons = { Rabbit, Shirt, House, ShoppingBag, Shapes };

// Fixed category symbol (not a picture of the finished project).
export function CategoryTile({ category }) {
  const visual = categoryVisual(category);
  const Icon = icons[visual.icon] || Shapes;
  return (
    <span
      className="sb-category-tile"
      style={{ background: visual.background }}
    >
      <Icon
        size={22}
        strokeWidth={1.8}
        role="img"
        aria-label={`${category || "Other"} category`}
      />
    </span>
  );
}

export function ProgressRing({ done, total, size = 56, light = false }) {
  const r = size / 2 - 6,
    c = 2 * Math.PI * r,
    pct = total ? Math.min(done / total, 1) : 0;
  return (
    <span
      className={"sb-ring" + (light ? " light" : "")}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${done} of ${total} done`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="6"
          className="sb-ring-track"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="sb-ring-fill"
          strokeDasharray={`${(pct * c).toFixed(1)} ${c.toFixed(1)}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span aria-hidden="true">
        {done}/{total}
      </span>
    </span>
  );
}
