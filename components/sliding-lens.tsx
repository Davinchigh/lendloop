"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";

type SlidingLensProps = {
  activeKey: string;
  children: ReactNode;
  className?: string;
};

type LensBox = {
  left: number;
  top: number;
  width: number;
  height: number;
  ready: boolean;
};

const EMPTY_LENS: LensBox = {
  left: 0,
  top: 0,
  width: 0,
  height: 0,
  ready: false,
};

export function SlidingLens({
  activeKey,
  children,
  className = "",
}: SlidingLensProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<LensBox>(EMPTY_LENS);
  const [hover, setHover] = useState<LensBox>(EMPTY_LENS);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    const node = track;

    function measure() {
      const active = node.querySelector<HTMLElement>(
        `[data-lens-key="${cssEscape(activeKey)}"]`,
      );
      setLens(active ? boxFrom(active) : EMPTY_LENS);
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

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    const item = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-lens-key]",
    );
    if (!item || !track.contains(item)) {
      setHover(EMPTY_LENS);
      return;
    }
    setHover(boxFrom(item));
  }

  return (
    <div
      ref={trackRef}
      className={`relative flex flex-wrap items-center gap-1 ${className}`}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setHover(EMPTY_LENS)}
    >
      <span
        className="nav-hover-pill"
        style={{
          width: hover.width,
          height: hover.height,
          transform: `translate(${hover.left}px, ${hover.top}px)`,
          opacity: hover.ready ? 1 : 0,
        }}
      />
      <span
        className="nav-lens"
        style={{
          width: lens.width,
          height: lens.height,
          transform: `translate(${lens.left}px, ${lens.top}px)`,
          opacity: lens.ready ? 1 : 0,
        }}
      />
      {children}
    </div>
  );
}

function boxFrom(node: HTMLElement): LensBox {
  return {
    left: node.offsetLeft,
    top: node.offsetTop,
    width: node.offsetWidth,
    height: node.offsetHeight,
    ready: true,
  };
}

function cssEscape(value: string): string {
  if (typeof CSS !== "undefined" && CSS.escape) {
    return CSS.escape(value);
  }
  return value.replace(/"/g, '\\"');
}
