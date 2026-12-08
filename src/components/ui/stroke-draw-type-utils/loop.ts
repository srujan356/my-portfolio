import { useCallback, useEffect, useRef, type RefObject } from "react";

type FrameFn = (dt: number) => boolean;

export function useVisibleLoop(
  targetRef: RefObject<HTMLElement | null>,
  frame: FrameFn,
  options: { enabled?: boolean } = {},
) {
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const enabledRef = useRef(options.enabled ?? true);
  enabledRef.current = options.enabled ?? true;
  const visibleRef = useRef(true);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);

  const cancel = useCallback(() => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }, []);

  const wake = useCallback(() => {
    if (rafRef.current !== null || !enabledRef.current || !visibleRef.current) return;
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastRef.current) / 1000));
      lastRef.current = now;
      const busy = frameRef.current(dt);
      if (enabledRef.current && visibleRef.current && busy) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const element = targetRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (visibleRef.current) wake();
        else cancel();
      },
      { threshold: 0.01 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancel();
    };
  }, [targetRef, wake, cancel]);

  useEffect(() => {
    if (enabledRef.current) wake();
    else cancel();
    return cancel;
  }, [options.enabled, wake, cancel]);

  return { wake };
}
