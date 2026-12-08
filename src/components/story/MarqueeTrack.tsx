import { useEffect, useRef, type ReactNode } from "react";

/* Preserve visual speed in px/s. Original thin strip: total 1660, -50%, 28s => ~29.64 px/s. */
const TARGET_SPEED_PX_PER_S = 29.64;

export default function MarqueeTrack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const half = el.scrollWidth / 2;
      if (half > 0) {
        const speed = parseFloat(getComputedStyle(el).getPropertyValue("--marq-speed")) || TARGET_SPEED_PX_PER_S;
        el.style.animationDuration = `${(half / speed).toFixed(3)}s`;
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    document.fonts?.ready.then(update).catch(() => undefined);
    return () => ro.disconnect();
  }, []);

  return (
    <div aria-hidden="true" className="animate-marquee" ref={ref}>
      {children}
    </div>
  );
}
