import { useEffect, useRef } from "react";
import gsap from "gsap";

export type StoryIconName =
  | "thought-cursor"
  | "magnifier-layout"
  | "layers"
  | "radar"
  | "flow"
  | "wireframes"
  | "target-check"
  | "briefcase"
  | "graduation"
  | "badge"
  | "envelope";

type Point = { x: number; y: number; a: number; s: number; phase: number };
type ScatterPoint = { x: number; y: number };

const shapeCache = new Map<string, Point[]>();
const TAU = Math.PI * 2;

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function line(ctx: CanvasRenderingContext2D, points: number[][]) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function drawShape(ctx: CanvasRenderingContext2D, name: StoryIconName) {
  ctx.clearRect(0, 0, 320, 320);
  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (name) {
    case "thought-cursor": {
      roundedRect(ctx, 48, 48, 224, 158, 46);
      ctx.stroke();
      line(ctx, [
        [82, 198],
        [60, 248],
        [128, 204],
      ]);
      ctx.beginPath();
      ctx.moveTo(132, 89);
      ctx.lineTo(196, 171);
      ctx.lineTo(160, 173);
      ctx.lineTo(177, 209);
      ctx.lineTo(158, 218);
      ctx.lineTo(142, 180);
      ctx.lineTo(116, 203);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "magnifier-layout": {
      roundedRect(ctx, 42, 54, 172, 152, 18);
      ctx.stroke();
      line(ctx, [
        [42, 104],
        [214, 104],
      ]);
      line(ctx, [
        [104, 104],
        [104, 206],
      ]);
      line(ctx, [
        [55, 79],
        [75, 79],
      ]);
      ctx.beginPath();
      ctx.arc(211, 194, 47, 0, TAU);
      ctx.stroke();
      line(ctx, [
        [244, 228],
        [275, 260],
      ]);
      break;
    }
    case "layers": {
      [0, 54, 108].forEach((offset) => {
        ctx.beginPath();
        ctx.moveTo(160, 38 + offset);
        ctx.lineTo(266, 92 + offset);
        ctx.lineTo(160, 146 + offset);
        ctx.lineTo(54, 92 + offset);
        ctx.closePath();
        ctx.stroke();
      });
      break;
    }
    case "radar": {
      [92, 58, 24].forEach((radius) => {
        ctx.beginPath();
        ctx.arc(154, 162, radius, 0, TAU);
        ctx.stroke();
      });
      line(ctx, [
        [154, 162],
        [242, 78],
      ]);
      line(ctx, [
        [154, 162],
        [154, 54],
      ]);
      ctx.beginPath();
      ctx.arc(224, 99, 9, 0, TAU);
      ctx.fill();
      break;
    }
    case "flow": {
      roundedRect(ctx, 46, 55, 94, 56, 14);
      ctx.stroke();
      roundedRect(ctx, 178, 131, 96, 56, 14);
      ctx.stroke();
      roundedRect(ctx, 74, 220, 98, 56, 14);
      ctx.stroke();
      line(ctx, [
        [140, 83],
        [188, 83],
        [188, 131],
      ]);
      line(ctx, [
        [226, 187],
        [226, 220],
        [172, 220],
      ]);
      line(ctx, [
        [122, 220],
        [74, 220],
        [74, 187],
        [46, 187],
        [46, 111],
        [93, 111],
      ]);
      break;
    }
    case "wireframes": {
      roundedRect(ctx, 42, 64, 150, 178, 14);
      ctx.stroke();
      line(ctx, [
        [42, 112],
        [192, 112],
      ]);
      line(ctx, [
        [68, 140],
        [166, 140],
      ]);
      line(ctx, [
        [68, 164],
        [141, 164],
      ]);
      roundedRect(ctx, 142, 116, 134, 158, 14);
      ctx.stroke();
      line(ctx, [
        [142, 158],
        [276, 158],
      ]);
      line(ctx, [
        [166, 185],
        [251, 185],
      ]);
      line(ctx, [
        [166, 209],
        [232, 209],
      ]);
      break;
    }
    case "target-check": {
      [94, 62, 30].forEach((radius) => {
        ctx.beginPath();
        ctx.arc(160, 160, radius, 0, TAU);
        ctx.stroke();
      });
      line(ctx, [
        [111, 161],
        [146, 197],
        [218, 115],
      ]);
      break;
    }
    case "briefcase": {
      roundedRect(ctx, 48, 92, 224, 150, 22);
      ctx.stroke();
      roundedRect(ctx, 120, 60, 80, 34, 10);
      ctx.stroke();
      line(ctx, [
        [48, 154],
        [272, 154],
      ]);
      roundedRect(ctx, 143, 142, 34, 28, 6);
      ctx.stroke();
      break;
    }
    case "graduation": {
      ctx.beginPath();
      ctx.moveTo(52, 120);
      ctx.lineTo(160, 64);
      ctx.lineTo(268, 120);
      ctx.lineTo(160, 176);
      ctx.closePath();
      ctx.stroke();
      line(ctx, [
        [88, 143],
        [88, 211],
        [160, 247],
        [232, 211],
        [232, 143],
      ]);
      line(ctx, [
        [268, 120],
        [268, 202],
      ]);
      ctx.beginPath();
      ctx.arc(268, 209, 9, 0, TAU);
      ctx.fill();
      break;
    }
    case "badge": {
      ctx.beginPath();
      ctx.arc(160, 133, 70, 0, TAU);
      ctx.stroke();
      line(ctx, [
        [114, 187],
        [98, 263],
        [139, 240],
        [160, 263],
        [160, 203],
      ]);
      line(ctx, [
        [206, 187],
        [222, 263],
        [181, 240],
      ]);
      line(ctx, [
        [131, 133],
        [153, 156],
        [194, 109],
      ]);
      break;
    }
    case "envelope": {
      roundedRect(ctx, 44, 82, 232, 158, 18);
      ctx.stroke();
      line(ctx, [
        [48, 92],
        [160, 178],
        [272, 92],
      ]);
      line(ctx, [
        [48, 230],
        [120, 155],
      ]);
      line(ctx, [
        [272, 230],
        [200, 155],
      ]);
      break;
    }
  }
}

function sampleCandidates(name: StoryIconName, step: number) {
  const size = 320;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];

  drawShape(context, name);
  const data = context.getImageData(0, 0, size, size).data;
  const points: { x: number; y: number }[] = [];

  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      if (data[(y * size + x) * 4 + 3] > 44) {
        points.push({ x, y });
      }
    }
  }

  return points;
}

function buildShape(name: StoryIconName, count: number): Point[] {
  const key = `${name}:${count}`;
  const cached = shapeCache.get(key);
  if (cached) return cached;

  let candidates = sampleCandidates(name, 2);
  if (candidates.length < count) candidates = sampleCandidates(name, 1);
  if (candidates.length === 0) return [];

  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  const points: Point[] = [];
  for (let i = 0; i < count; i += 1) {
    const source = candidates[i % candidates.length];
    points.push({
      x: source.x / 320 - 0.5 + (Math.random() - 0.5) * 0.0018,
      y: source.y / 320 - 0.5 + (Math.random() - 0.5) * 0.0018,
      a: 0.34 + Math.random() * 0.66,
      s: 1.45 + Math.random() * 0.65,
      phase: Math.random() * TAU,
    });
  }

  shapeCache.set(key, points);
  return points;
}

function toRgba(hex: string, alpha: number) {
  const value = hex.replace("#", "");
  const normalized = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const number = Number.parseInt(normalized, 16);
  const r = (number >> 16) & 255;
  const g = (number >> 8) & 255;
  const b = number & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

type Transition = {
  start: Point[];
  end: Point[];
  scatter: ScatterPoint[];
  delays: number[];
  p: number;
};

type ParticleState = {
  ready: boolean;
  active: number;
  tint: string;
  shapes: Point[][];
  display: Point[];
  transition: Transition | null;
  pointer: { x: number; y: number; inside: boolean };
  parallax: { x: number; y: number; targetX: number; targetY: number };
  offX: Float32Array;
  offY: Float32Array;
  visible: boolean;
  time: number;
};

type ParticleFieldProps = {
  icons: StoryIconName[];
  tints: string[];
  active: number;
  className?: string;
};

/** Grainy halftone icon field. Every dot has a home; transitions scatter,
 *  dissolve and re-form those dots with turbulence. */
export default function ParticleField({ icons, tints, active, className = "" }: ParticleFieldProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<ParticleState | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const shell = shellRef.current;
    const parallax = parallaxRef.current;
    const canvas = canvasRef.current;
    if (!shell || !parallax || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = window.matchMedia("(max-width: 640px)").matches ? 1600 : 4300;
    const shapes = icons.map((icon) => buildShape(icon, count));
    const initial = Math.max(0, Math.min(shapes.length - 1, active));
    const display = shapes[initial].map((point) => ({ ...point }));

    const state: ParticleState = {
      ready: true,
      active: initial,
      tint: tints[initial] ?? "#3954ff",
      shapes,
      display,
      transition: null,
      pointer: { x: -9999, y: -9999, inside: false },
      parallax: { x: 0, y: 0, targetX: 0, targetY: 0 },
      offX: new Float32Array(count),
      offY: new Float32Array(count),
      visible: true,
      time: 0,
    };
    stateRef.current = state;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let last = performance.now();

    const buckets = Array.from({ length: 8 }, () => [] as [number, number, number][]);

    const resize = () => {
      width = Math.max(1, shell.clientWidth);
      height = Math.max(1, shell.clientHeight);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      drawFrame();
    };

    const drawFrame = () => {
      if (!width || !height) return;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      state.parallax.x += (state.parallax.targetX - state.parallax.x) * 0.085;
      state.parallax.y += (state.parallax.targetY - state.parallax.y) * 0.085;
      parallax.style.transform = `translate3d(${state.parallax.x.toFixed(2)}px, ${state.parallax.y.toFixed(2)}px, 0)`;

      buckets.forEach((bucket) => {
        bucket.length = 0;
      });

      const transition = state.transition;
      const seconds = state.time / 1000;
      const pointCount = state.shapes[0]?.length ?? 0;
      const radius = 82;

      for (let index = 0; index < pointCount; index += 1) {
        const base = state.display[index] ?? state.shapes[state.active][index];
        let x = base.x;
        let y = base.y;
        let alpha = base.a;

        if (transition) {
          const p = transition.p;
          const start = transition.start[index] ?? base;
          const end = transition.end[index] ?? base;
          const scatter = transition.scatter[index];
          const delay = transition.delays[index] ?? 0;
          const local = Math.max(0, Math.min(1, (p - delay) / Math.max(0.001, 1 - delay)));
          const eased = local * local * (3 - 2 * local);
          const driftOut = Math.min(1, p * 2.4);
          const dissolveAlpha = p < 0.38 ? 1 - p / 0.38 : 0;
          const formAlpha = local <= 0.05 ? 0 : Math.min(1, (local - 0.05) / 0.9);

          x = start.x + (scatter.x - start.x) * driftOut;
          y = start.y + (scatter.y - start.y) * driftOut;
          x += (end.x - x) * eased;
          y += (end.y - y) * eased;
          x += Math.sin(seconds * 2.6 + index * 1.73) * (1 - p) * 0.026;
          y += Math.cos(seconds * 2.15 + index * 2.11) * (1 - p) * 0.026;
          alpha = Math.max(dissolveAlpha, formAlpha) * base.a;
        } else {
          x += Math.sin(seconds * 0.8 + base.phase) * 0.0012;
          y += Math.cos(seconds * 0.72 + base.phase) * 0.0012;
          if ((index * 17 + Math.floor(state.time / 95)) % 71 === 0) alpha *= 0.3;
        }

        const px = (x + 0.5) * width;
        const py = (y + 0.5) * height;
        let offsetX = state.offX[index];
        let offsetY = state.offY[index];

        if (state.pointer.inside) {
          const dx = px - state.pointer.x;
          const dy = py - state.pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < radius && distance > 0.01) {
            const force = (1 - distance / radius) * 12;
            offsetX += ((dx / distance) * force - offsetX) * 0.2;
            offsetY += ((dy / distance) * force - offsetY) * 0.2;
          } else {
            offsetX *= 0.86;
            offsetY *= 0.86;
          }
        } else {
          offsetX *= 0.9;
          offsetY *= 0.9;
        }

        state.offX[index] = offsetX;
        state.offY[index] = offsetY;

        state.display[index] = { ...base, x, y, a: alpha };

        const bucket = Math.min(7, Math.max(0, Math.floor(alpha * 8)));
        buckets[bucket].push([px + offsetX, py + offsetY, base.s]);
      }

      for (let bucket = 0; bucket < buckets.length; bucket += 1) {
        const entries = buckets[bucket];
        if (!entries.length) continue;
        context.fillStyle = toRgba(state.tint, (bucket + 1) / 8 * 0.92);
        context.beginPath();
        for (const [x, y, size] of entries) {
          context.rect(x, y, size, size);
        }
        context.fill();
      }
    };

    const tick = (now: number) => {
      const delta = Math.min(32, now - last);
      last = now;
      state.time += delta;
      if (state.visible) drawFrame();
      frame = window.requestAnimationFrame(tick);
    };

    const handlePointer = (event: PointerEvent) => {
      const rect = shell.getBoundingClientRect();
      state.pointer.x = event.clientX - rect.left;
      state.pointer.y = event.clientY - rect.top;
      state.pointer.inside =
        event.clientX > rect.left - 120 &&
        event.clientX < rect.right + 120 &&
        event.clientY > rect.top - 120 &&
        event.clientY < rect.bottom + 120;

      state.parallax.targetX = (event.clientX / window.innerWidth - 0.5) * 24;
      state.parallax.targetY = (event.clientY / window.innerHeight - 0.5) * 18;
    };

    const handleLeave = () => {
      state.pointer.inside = false;
      state.parallax.targetX = 0;
      state.parallax.targetY = 0;
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        state.visible = entry.isIntersecting;
      },
      { rootMargin: "220px 0px" },
    );
    visibilityObserver.observe(shell);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(shell);
    resize();

    // Cursor motion does not drive this canvas; keep it calm and GPU-light.

    if (!reduced) {
      frame = window.requestAnimationFrame(tick);
    } else {
      drawFrame();
    }

    return () => {
      window.cancelAnimationFrame(frame);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      // No cursor listeners to remove.
    };
    // Shapes are intentionally built once; the active transition is handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const state = stateRef.current;
    if (!state?.ready) return;

    const next = Math.max(0, Math.min(state.shapes.length - 1, active));
    if (next === state.active && !state.transition) return;

    const end = state.shapes[next];
    if (!end?.length) return;

    state.tint = tints[next] ?? state.tint;
    const start = state.display.map((point) => ({ ...point }));
    const scatter = end.map(() => ({
      x: (Math.random() - 0.5) * 1.12,
      y: (Math.random() - 0.5) * 1.12,
    }));
    const delays = end.map((point) => {
      const distance = Math.min(1, Math.hypot(point.x, point.y) / 0.56);
      return 0.02 + distance * 0.5 + Math.random() * 0.05;
    });

    tweenRef.current?.kill();
    const proxy = { p: 0 };
    state.transition = { start, end, scatter, delays, p: 0 };
    state.active = next;

    tweenRef.current = gsap.to(proxy, {
      p: 1,
      duration: 0.9,
      ease: "power2.inOut",
      onUpdate: () => {
        if (state.transition) state.transition.p = proxy.p;
      },
      onComplete: () => {
        if (!state.transition) return;
        state.display = end.map((point) => ({ ...point }));
        state.transition = null;
      },
    });

    return () => {
      tweenRef.current?.kill();
    };
  }, [active, tints]);

  return (
    <div ref={shellRef} aria-hidden="true" className={`story-particle ${className}`} style={{ ["--particle-color" as string]: tints[active] ?? "#3954ff" }}>
      <div ref={parallaxRef} className="story-particle-parallax">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
}

/** Static line versions for reduced motion. */
export function StoryStaticIcon({ name, tint, className = "" }: { name: StoryIconName; tint: string; className?: string }) {
  const common = {
    fill: "none",
    stroke: tint,
    strokeWidth: 10,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 320 320">
      <g {...common}>
        {name === "thought-cursor" && (
          <>
            <rect height="158" rx="46" width="224" x="48" y="48" />
            <path d="M82 198 60 248 128 204" />
            <path d="M132 89 196 171 160 173 177 209 158 218 142 180 116 203Z" fill={tint} stroke="none" />
          </>
        )}
        {name === "magnifier-layout" && (
          <>
            <rect height="152" rx="18" width="172" x="42" y="54" />
            <path d="M42 104h172M104 104v102M55 79h20" />
            <circle cx="211" cy="194" r="47" />
            <path d="m244 228 31 32" />
          </>
        )}
        {name === "layers" && <path d="m160 38 106 54-106 54L54 92Zm0 54 106 54-106 54L54 146Zm0 54 106 54-106 54L54 200Z" />}
        {name === "radar" && (
          <>
            <circle cx="154" cy="162" r="92" />
            <circle cx="154" cy="162" r="58" />
            <circle cx="154" cy="162" r="24" />
            <path d="m154 162 88-84M154 162V54" />
            <circle cx="224" cy="99" fill={tint} r="9" stroke="none" />
          </>
        )}
        {name === "flow" && (
          <>
            <rect height="56" rx="14" width="94" x="46" y="55" />
            <rect height="56" rx="14" width="96" x="178" y="131" />
            <rect height="56" rx="14" width="98" x="74" y="220" />
            <path d="M140 83h48v48M226 187v33h-54M122 220H74v-33H46v-76h47" />
          </>
        )}
        {name === "wireframes" && (
          <>
            <rect height="178" rx="14" width="150" x="42" y="64" />
            <path d="M42 112h150M68 140h98M68 164h73" />
            <rect height="158" rx="14" width="134" x="142" y="116" />
            <path d="M142 158h134M166 185h85M166 209h66" />
          </>
        )}
        {name === "target-check" && (
          <>
            <circle cx="160" cy="160" r="94" />
            <circle cx="160" cy="160" r="62" />
            <circle cx="160" cy="160" r="30" />
            <path d="m111 161 35 36 72-82" />
          </>
        )}
        {name === "briefcase" && (
          <>
            <rect height="150" rx="22" width="224" x="48" y="92" />
            <rect height="34" rx="10" width="80" x="120" y="60" />
            <path d="M48 154h224" />
            <rect height="28" rx="6" width="34" x="143" y="142" />
          </>
        )}
        {name === "graduation" && (
          <>
            <path d="m52 120 108-56 108 56-108 56Z" />
            <path d="M88 143v68l72 36 72-36v-68M268 120v82" />
            <circle cx="268" cy="209" fill={tint} r="9" stroke="none" />
          </>
        )}
        {name === "badge" && (
          <>
            <circle cx="160" cy="133" r="70" />
            <path d="m114 187-16 76 41-23 21 23v-60M206 187l16 76-41-23M131 133l22 23 41-47" />
          </>
        )}
        {name === "envelope" && (
          <>
            <rect height="158" rx="18" width="232" x="44" y="82" />
            <path d="m48 92 112 86 112-86M48 230l72-75M272 230l-72-75" />
          </>
        )}
      </g>
    </svg>
  );
}
