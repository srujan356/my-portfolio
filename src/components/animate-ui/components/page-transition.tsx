"use client";

import * as React from "react";

export type PageTransitionEffect = "slide" | "fade" | "scale" | "none";

const EXIT_MS = 220;
const ENTER_MS = 420;

/** Kept compatible with the shadcn/Animate-UI-style `controls` lookup. */
export const controls = {
  PageTransition: {
    effect: {
      options: {
        slide: { label: "Slide" },
        fade: { label: "Fade" },
        scale: { label: "Scale" },
        none: { label: "None" },
      },
    },
  },
};

type PageTransitionProps = {
  effect?: PageTransitionEffect;
  pageKey: React.Key;
  className?: string;
  children: React.ReactNode;
};

/**
 * Re-keyed page transition with a short exit and a slightly longer,
 * overshooting enter. Falls back to instant swaps for reduced motion.
 */
export function PageTransition({ effect = "slide", pageKey, className = "", children }: PageTransitionProps) {
  const [renderedKey, setRenderedKey] = React.useState(pageKey);
  const [renderedChildren, setRenderedChildren] = React.useState(children);
  const [phase, setPhase] = React.useState<"idle" | "exit" | "enter">("idle");
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const timerRef = React.useRef<number | null>(null);
  const frameRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  React.useLayoutEffect(() => {
    if (pageKey === renderedKey) {
      if (phase === "idle") setRenderedChildren(children);
      return;
    }

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);

    const nextChildren = children;
    const nextKey = pageKey;

    if (reducedMotion || effect === "none") {
      setRenderedKey(nextKey);
      setRenderedChildren(nextChildren);
      setPhase("idle");
      return;
    }

    setPhase("exit");
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setRenderedKey(nextKey);
      setRenderedChildren(nextChildren);
      setPhase("enter");
      timerRef.current = window.setTimeout(() => {
        setPhase("idle");
        timerRef.current = null;
      }, ENTER_MS);
    }, EXIT_MS);
  }, [pageKey, renderedKey, children, reducedMotion, effect]);

  const phaseClass =
    phase === "exit"
      ? "page-transition__page--exit"
      : phase === "enter"
        ? "page-transition__page--enter"
        : "page-transition__page--idle";

  return (
    <div className={`animated-page-transition ${className}`.trim()} data-effect={effect} data-phase={phase}>
      <div key={String(renderedKey)} className={`page-transition__page ${phaseClass}`}>
        {renderedChildren}
      </div>
    </div>
  );
}

type PageTransitionSharedProps = {
  name: string;
  className?: string;
  children?: React.ReactNode;
};

/** Marks a shared element for view-transition engines; safe no-op otherwise. */
export function PageTransitionShared({ name, className = "", children }: PageTransitionSharedProps) {
  const style = { viewTransitionName: name } as React.CSSProperties;
  return (
    <div className={className} data-page-transition-shared={name} style={style}>
      {children}
    </div>
  );
}
