"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

type SlidingLensProps = {
  activeKey: string;
  children: ReactNode;
  className?: string;
};

export function SlidingLens({
  activeKey,
  children,
  className = "",
}: SlidingLensProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState({ left: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    const node = track;

    function measure() {
      const active = node.querySelector<HTMLElement>(`[data-lens-key="${cssEscape(activeKey)}"]`);
      if (!active) {
        setLens((current) => ({ ...current, ready: false }));
        return;
      }
      setLens({
        left: active.offsetLeft,
        width: active.offsetWidth,
        ready: true,
      });
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeKey]);

  return (
    <div ref={trackRef} className={`relative flex flex-wrap items-center gap-1 ${className}`}>
      <span
        className="nav-lens"
        style={{
          width: lens.width,
          transform: `translateX(${lens.left}px)`,
          opacity: lens.ready ? 1 : 0,
        }}
      />
      {children}
    </div>
  );
}

function cssEscape(value: string): string {
  if (typeof CSS !== "undefined" && CSS.escape) {
    return CSS.escape(value);
  }
  return value.replace(/"/g, '\\"');
}
