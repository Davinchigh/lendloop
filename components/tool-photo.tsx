"use client";

import Image from "next/image";
import { useState } from "react";
import {
  resolveCategoryImage,
  resolveToolImage,
  type ToolImageSize,
} from "@/lib/tool-images";

type ToolPhotoProps = {
  name: string;
  category?: string;
  variant?: "card" | "thumb";
  pill?: string;
  sizes?: string;
};

export function ToolPhoto({
  name,
  category = "Home",
  variant = "card",
  pill,
  sizes,
}: ToolPhotoProps) {
  const size: ToolImageSize = variant === "thumb" ? "sm" : "full";
  const resolved = resolveToolImage(name, category, size);
  const fallback = resolveCategoryImage(category, size);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = failedSrc === resolved ? fallback : resolved;
  const frameClass = variant === "thumb" ? "tool-thumb" : "tool-photo";
  const pillTone =
    pill === "Borrowed" ? "is-borrowed" : pill === "Available" ? "is-available" : "";

  return (
    <div className={frameClass}>
      <Image
        src={src}
        alt={name}
        fill
        sizes={
          sizes ??
          (variant === "thumb" ? "160px" : "(max-width: 768px) 100vw, 420px")
        }
        className="tool-photo-zoom object-cover"
        priority={variant === "card"}
        onError={() => {
          if (src !== fallback) {
            setFailedSrc(resolved);
          }
        }}
      />
      {pill ? (
        <span className="photo-pill">
          {pillTone ? (
            <span className={`photo-pill-dot ${pillTone}`} aria-hidden="true" />
          ) : null}
          {pill}
        </span>
      ) : null}
    </div>
  );
}
