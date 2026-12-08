import { useEffect, useId, useLayoutEffect, useRef, type CSSProperties, type MutableRefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 50, 18, 58, 26],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

type DitherEdgeProps = {
  color: string;
  height?: number;
  progressRef?: MutableRefObject<number>;
  className?: string;
};

/**
 * A grainy, ordered-dither edge. The top stays transparent so the surface
 * behind it shows through; the bottom fills with `color`.
 */
export function DitherEdge({ color, height = 132, progressRef, className = "" }: DitherEdgeProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    const canvas = canvasRef.current;
    if (!shell || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let dpr = 1;
    let frame = 0;
    let lastDraw = 0;
    let visible = true;

    const resize = () => {
      width = Math.max(1, shell.clientWidth);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      draw(performance.now() / 1000);
    };

    const draw = (time: number) => {
      const progress = progressRef?.current ?? 0.55;
      const cell = 3;
      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const drift = (progress - 0.5) * 16;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;

      for (let column = 0; column < columns; column += 1) {
        const x = column * cell;
        const wave =
          Math.sin(x * 0.026 + time * 0.85) * 7 +
          Math.sin(x * 0.009 - time * 1.2) * 11 +
          Math.sin(x * 0.058 + time * 0.4) * 2.5;
        const edge = height * 0.44 + wave + drift;

        context.fillRect(x, edge + cell * 7, cell + 0.6, height - edge - cell * 7);

        for (let row = Math.max(0, Math.floor((edge - cell * 7) / cell)); row < Math.min(rows, Math.ceil((edge + cell * 7) / cell)); row += 1) {
          if (row < 0 || row >= rows) continue;
          const threshold = (row * cell - edge) / (cell * 14) + 0.5;
          if (threshold <= 0) continue;

          const bayer = BAYER[row % 8][column % 8] / 64;
          if (threshold >= 1 || threshold > bayer) {
            context.fillRect(x, row * cell, cell + 0.5, cell + 0.5);
          }
        }
      }
    };

    const loop = (now: number) => {
      if (visible && !reduced && now - lastDraw > 38) {
        lastDraw = now;
        draw(now / 1000);
      }
      frame = window.requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { rootMargin: "180px 0px" },
    );
    observer.observe(shell);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(shell);
    resize();
    frame = window.requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [color, height, progressRef]);

  return (
    <div
      ref={shellRef}
      aria-hidden="true"
      className={`pointer-events-none relative w-full ${className}`}
      style={{ height }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

type DitheredJoinProps = {
  from: string;
  to: string;
  height?: number;
  className?: string;
  style?: CSSProperties;
};

/**
 * The scroll-scrubbed seam between two surfaces. It deliberately adds only
 * the join; neither neighbouring section is altered.
 */
export default function DitheredJoin({ from, to, height = 136, className = "", style }: DitheredJoinProps) {
  const ref = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0.35);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const trigger = ScrollTrigger.create({
      trigger: element,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        progressRef.current = self.progress;
      },
    });

    return () => trigger.kill();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`story-join relative w-full overflow-hidden ${className}`}
      style={{ height, backgroundColor: from, ...style }}
    >
      <DitherEdge color={to} height={height} progressRef={progressRef} />
    </div>
  );
}


/* ==========================================================================
   GlassJoin: soft frosted-glass seam. No square-pixel dithering. Feathered
   cream->dark gradient + progressive backdrop-filter blur + bright crest rim
   + inner sheen + slow specular sweep + ~2.5% noise grain. Wavy silhouette =
   two summed sine waves (amp ~24px, wavelengths ~520/340, slow 10-16s phase
   + ~0.2-wavelength scroll scrub). Decorative, pointer-events:none.
   ========================================================================== */

type GlassJoinProps = {
  from: string;
  to: string;
  height?: number;
  className?: string;
  style?: CSSProperties;
};

type Rgb = { r: number; g: number; b: number };

function toRgb(color: string): Rgb {
  let hex = color.trim().replace('#', '');
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  const int = parseInt(hex.slice(0, 6), 16);
  if (Number.isNaN(int)) return { r: 255, g: 255, b: 255 };
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

function lerp(a: Rgb, b: Rgb, t: number): Rgb {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}

function rgba(c: Rgb, a: number): string {
  return `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${a})`;
}

function glassGradient(from: Rgb, to: Rgb): string {
  return `linear-gradient(to bottom, ${[
    `${rgba(from, 0)} 0%`,
    `${rgba(lerp(from, to, 0.1), 0.18)} 10%`,
    `${rgba(lerp(from, to, 0.22), 0.28)} 22%`,
    `${rgba(lerp(from, to, 0.42), 0.45)} 40%`,
    `${rgba(lerp(from, to, 0.55), 0.52)} 52%`,
    `${rgba(lerp(from, to, 0.78), 0.78)} 70%`,
    `${rgba(to, 1)} 100%`,
  ].join(', ')})`;
}

const GLASS_AMP = 24;
const WAVE1 = (Math.PI * 2) / 520;
const WAVE2 = (Math.PI * 2) / 340;
const SCROLL_SCRUB = 0.2 * Math.PI * 2;

function crestAt(x: number, crestY: number, p1: number, p2: number, sp: number): number {
  return crestY + Math.sin(x * WAVE1 + p1 + sp) * GLASS_AMP * 0.6 + Math.sin(x * WAVE2 + p2 + sp * 0.7) * GLASS_AMP * 0.4;
}

function wavePath(width: number, height: number, crestY: number, p1: number, p2: number, sp: number, step = 8): string {
  const pts: string[] = [];
  for (let x = 0; x <= width; x += step) pts.push(`${x.toFixed(1)} ${crestAt(x, crestY, p1, p2, sp).toFixed(2)}`);
  pts.push(`${width.toFixed(1)} ${crestAt(width, crestY, p1, p2, sp).toFixed(2)}`);
  return `M0 ${height + GLASS_AMP + 40} L${pts.join(' L')} L${width.toFixed(1)} ${height + GLASS_AMP + 40} Z`;
}

function rimPath(width: number, crestY: number, p1: number, p2: number, sp: number, step = 8): string {
  const pts: string[] = [];
  for (let x = 0; x <= width; x += step) pts.push(`${x.toFixed(1)} ${crestAt(x, crestY, p1, p2, sp).toFixed(2)}`);
  pts.push(`${width.toFixed(1)} ${crestAt(width, crestY, p1, p2, sp).toFixed(2)}`);
  return `M${pts.join(' L')}`;
}

const GLASS_GRAIN =
  'url("data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  ) +
  '")';

const GLASS_BLURS = [2, 4, 8, 16, 28, 40];

export function GlassJoin({ from, to, height = 220, className = '', style }: GlassJoinProps) {
  const joinRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);
  const rimPathRef = useRef<SVGPathElement>(null);
  const scrollRef = useRef(0.5);
  const rawId = useId().replace(/:/g, '');
  const maskId = `glass-mask-${rawId}`;
  const rimGradId = `glass-rim-${rawId}`;

  const gradient = glassGradient(toRgb(from), toRgb(to));

  useLayoutEffect(() => {
    const element = joinRef.current;
    if (!element) return;
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        scrollRef.current = self.progress;
      },
    });
    return () => trigger.kill();
  }, []);

  useEffect(() => {
    const join = joinRef.current;
    const band = bandRef.current;
    if (!join || !band) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(1, join.clientWidth);
    let frame = 0;
    let running = false;
    const crestY = height * 0.34;
    const applyMask = (p1: number, p2: number, sp: number) => {
      maskPathRef.current?.setAttribute('d', wavePath(width, height, crestY, p1, p2, sp));
      rimPathRef.current?.setAttribute('d', rimPath(width, crestY, p1, p2, sp));
    };

    const loop = (now: number) => {
      const t = now / 1000;
      const speed = reduced ? 0 : 1 / 13;
      const p1 = reduced ? 0.4 : Math.sin(t * speed * Math.PI * 2) * 1.1 + t * speed * 0.15;
      const p2 = reduced ? 1.7 : Math.sin(t * speed * Math.PI * 2 + Math.PI / 2) * 1.3 - t * speed * 0.1;
      const sp = reduced ? 0 : (scrollRef.current - 0.5) * SCROLL_SCRUB;
      applyMask(p1, p2, sp);
      if (!reduced) frame = window.requestAnimationFrame(loop);
    };

    const resize = () => {
      width = Math.max(1, join.clientWidth);
      applyMask(0.4, 1.7, 0);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        band.classList.toggle('is-near', entry.isIntersecting);
        if (entry.isIntersecting && !reduced && !running) {
          running = true;
          frame = window.requestAnimationFrame(loop);
        } else if (!entry.isIntersecting && running) {
          running = false;
          window.cancelAnimationFrame(frame);
        }
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(join);

    const ro = new ResizeObserver(resize);
    ro.observe(join);
    resize();

    if (reduced) {
      applyMask(0.4, 1.7, 0);
      band.classList.add('is-near');
    } else {
      running = true;
      frame = window.requestAnimationFrame(loop);
    }

    return () => {
      io.disconnect();
      ro.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [height]);

  return (
    <div
      ref={joinRef}
      aria-hidden="true"
      className={`story-join glass-join pointer-events-none relative w-full overflow-hidden ${className}`}
      style={{ height, backgroundColor: from, ...style }}
    >
      <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="10000" height="10000">
            <rect x="0" y="0" width="10000" height="10000" fill="black" />
            <path ref={maskPathRef} d={wavePath(1000, height, height * 0.34, 0.4, 1.7, 0)} fill="white" />
          </mask>
          <linearGradient id={rimGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.22" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="0.78" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div
        ref={bandRef}
        className="glass-band"
        style={{ ['--mask-url' as string]: `url(#${maskId})`, ['--glass-gradient' as string]: gradient }}
      >
        <span className="glass-fill" style={{ background: gradient }} />
        {GLASS_BLURS.map((blur, index) => (
          <span
            className={`glass-blur glass-blur--${index + 1}`}
            key={blur}
            style={{ backdropFilter: `blur(${blur}px) saturate(130%)`, WebkitBackdropFilter: `blur(${blur}px) saturate(130%)` }}
          />
        ))}
        <span className="glass-sheen" />
        <span className="glass-sweep" />
        <span className="glass-grain" style={{ backgroundImage: GLASS_GRAIN }} />
      </div>

      <svg aria-hidden="true" className="glass-rim-svg" preserveAspectRatio="none">
        <path
          ref={rimPathRef}
          d={rimPath(1000, height * 0.34, 0.4, 1.7, 0)}
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          style={{ filter: 'blur(1px)' }}
        />
      </svg>
    </div>
  );
}