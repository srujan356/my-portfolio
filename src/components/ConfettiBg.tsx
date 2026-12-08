import { useEffect, useRef } from 'react';

/** Lightweight static confetti background: colorful falling pieces, no motion. */
export default function ConfettiBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = ['#ff4f7b', '#ffb938', '#2fc7ad', '#4f7dff', '#a5b4ff', '#ffffff'];
    let w = 0;
    let h = 0;
    let pieces: { x: number; y: number; size: number; color: string; rot: number }[] = [];

    const draw = () => {
      if (w === 0 || h === 0) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pieces) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width || canvas.parentElement?.clientWidth || window.innerWidth;
      h = rect.height || canvas.parentElement?.clientHeight || 400;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pieces = [];
      const COUNT = 100;
      for (let i = 0; i < COUNT; i++) {
        pieces.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 8 + Math.random() * 12,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
        });
      }
      draw();
    };

    // Try immediately, then retry after layout settles
    init();
    const t1 = window.setTimeout(init, 100);
    const t2 = window.setTimeout(init, 500);
    const ro = new ResizeObserver(() => init());
    ro.observe(canvas);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}