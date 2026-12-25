"use client";

import { useId } from "react";
import type { ToolCategory } from "@/convex/lib/constants";

const SCENE: Record<
  ToolCategory,
  { from: string; to: string; accent: string }
> = {
  "Power Tools": { from: "#d9c3a0", to: "#8aa090", accent: "#2c5f4e" },
  Garden: { from: "#c9d7c4", to: "#7d9a86", accent: "#1e4337" },
  Kitchen: { from: "#ead7c0", to: "#d8c09a", accent: "#6d5420" },
  Camping: { from: "#c5d5d2", to: "#6f9b96", accent: "#1e4337" },
  Home: { from: "#e4d8c8", to: "#cbb79a", accent: "#2c5f4e" },
  Outdoor: { from: "#d5e0d4", to: "#8eaea8", accent: "#2c5f4e" },
};

type CategoryArtProps = {
  category: ToolCategory | string;
  title: string;
};

export function CategoryArt({ category, title }: CategoryArtProps) {
  const scene = SCENE[category as ToolCategory] ?? SCENE.Home;
  const washId = `wash-${useId().replace(/:/g, "")}`;

  return (
    <div className="market-art relative">
      <svg
        className="market-art-zoom"
        viewBox="0 0 320 144"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`${title} category artwork`}
      >
        <defs>
          <linearGradient id={washId} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor={scene.from} />
            <stop offset="100%" stopColor={scene.to} />
          </linearGradient>
        </defs>
        <rect width="320" height="144" fill={`url(#${washId})`} />
        <circle cx="268" cy="28" r="34" fill="rgba(255,255,255,0.28)" />
        <circle cx="42" cy="118" r="46" fill="rgba(255,255,255,0.16)" />
        <SceneMarks category={category} accent={scene.accent} />
      </svg>
    </div>
  );
}

function SceneMarks({
  category,
  accent,
}: {
  category: string;
  accent: string;
}) {
  if (category === "Garden") {
    return (
      <g fill="none" stroke={accent} strokeWidth="3" opacity="0.7">
        <path d="M70 108c18-34 38-34 56 0" />
        <path d="M126 108c16-28 34-28 50 0" />
        <path d="M176 108c20-38 42-38 62 0" />
      </g>
    );
  }

  if (category === "Kitchen") {
    return (
      <g fill="none" stroke={accent} strokeWidth="3" opacity="0.7">
        <ellipse cx="160" cy="86" rx="46" ry="18" />
        <path d="M114 86c4 28 88 28 92 0" />
        <path d="M160 50v18" />
      </g>
    );
  }

  if (category === "Camping") {
    return (
      <g fill="none" stroke={accent} strokeWidth="3" opacity="0.72">
        <path d="M92 112 L160 42 L228 112 Z" />
        <path d="M160 42v70" />
      </g>
    );
  }

  if (category === "Power Tools") {
    return (
      <g fill="none" stroke={accent} strokeWidth="3" opacity="0.72">
        <rect x="118" y="58" width="84" height="28" rx="8" />
        <path d="M202 72h28" />
        <path d="M118 72H96" />
      </g>
    );
  }

  if (category === "Outdoor") {
    return (
      <g fill="none" stroke={accent} strokeWidth="3" opacity="0.72">
        <circle cx="160" cy="72" r="26" />
        <path d="M160 36v-10M160 118v-10M124 72h-10M206 72h-10" />
      </g>
    );
  }

  return (
    <g fill="none" stroke={accent} strokeWidth="3" opacity="0.72">
      <path d="M108 108V70l52-28 52 28v38" />
      <path d="M148 108V84h24v24" />
    </g>
  );
}
