import { useEffect, useRef } from "react";

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

/** One canvas, blue halftone abstract shapes behind the text, ~30fps, pauses offscreen. */
export default function MarqueeCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let running = false;
    let visible = false;
    let last = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const pitch = 5;
    const dot = 3;
    const mobile = () => window.innerWidth < 768;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawShape = (cx: number, cy: number, r: number, phase: number, t: number, seed: number) => {
      const cols = Math.ceil(r / pitch);
      for (let i = -cols; i <= cols; i += 1) {
        for (let j = -cols; j <= cols; j += 1) {
          const px = cx + i * pitch;
          const py = cy + j * pitch;
          const nx = (px - cx) / r;
          const ny = (py - cy) / r;
          const d = nx * nx + ny * ny;
          // abstract blob + a petal cutout, halftone ramp density
          const inside = d < 1 && !(nx > 0.15 && Math.abs(ny) < 0.42 && nx > 0.35);
          if (!inside) continue;
          const ramp = 0.5 + 0.5 * Math.sin((nx * 1.3 + ny) * 2.2 + phase + t * 0.6 + seed);
          const density = (1 - Math.sqrt(d)) * 0.7 + 0.3 * ramp;
          const cell = (((i % 8) + 8) % 8) + (((j % 8) + 8) % 8) * 0 + 0;
          const threshold = BAYER[((j % 8) + 8) % 8][((i % 8) + 8) % 8] / 64;
          if (density > threshold) {
            const size = dot * (0.75 + 0.5 * density);
            ctx.fillRect(px - size / 2, py - size / 2, size, size);
            void cell;
          }
        }
      }
    };

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(43, 61, 255, 0.85)"; // accent blue ~#2b3dff @85%
      const drift = (t * 0.009) % 12;
      const breathe = 1 + 0.15 * Math.sin(t * 0.35);
      const n = mobile() ? 1 : 3;
      drawShape(width * 0.74 + Math.sin(t * 0.1) * 10, height * 0.42 + drift, height * 0.52 * breathe, 0, t, 0);
      if (n >= 2) drawShape(width * 0.9, height * 0.22 + drift * 0.5, height * 0.32 * breathe, 1.3, t, 2);
      if (n >= 3) drawShape(width * 0.62, height * 0.7, height * 0.28 * breathe, 2.6, t, 4);
    };

    const loop = (now: number) => {
      if (running && visible && now - last >= 33) {
        last = now;
        draw(now / 1000);
      }
      frame = window.requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        canvas.classList.toggle("is-near", visible);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now() / 1000);
    });
    ro.observe(canvas);

    resize();
    draw(performance.now() / 1000);

    if (reduced) {
      draw(0);
    } else {
      running = true;
      frame = window.requestAnimationFrame(loop);
    }

    return () => {
      io.disconnect();
      ro.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas aria-hidden="true" className="marq-canvas" ref={ref} />;
}
