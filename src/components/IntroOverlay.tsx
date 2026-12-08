import { useCallback, useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { motion } from "motion/react";

/**
 * Title card — editorial, mechanical, no bounce.
 *
 * One clock (a single rAF loop) drives the whole walkthrough; there are no
 * per-beat timers. Every stage is derived from elapsed time, so the order is
 * fixed: entrance → hold → flip → settle → slanted line.
 *
 * 0.40  SRUJAN rises letter by letter out of a baseline mask
 * 1.00  SAI follows with the same motion
 * 1.65  hold
 * 2.45  split-flap flips (horizontal hinge): SRUJAN → UX, then SAI → UI
 * 3.40  settled: the gap and the line's target are measured here
 * 3.60  the slanted line rises out of the bottom edge into the gap
 * 4.50  hold — the tip rests in the middle of the gap
 * 5.50  the line carries on upward and leaves through the top
 * 6.10  UX glides to the screen centre, UI closes in
 * 7.20  UX enlarges, UI becomes its exponent
 *
 * 7.75  beat on the finished lockup
 * 8.25  the lockup slides left so lockup + dash + Designer sit centred
 * 8.55  the white dash draws out to the right
 * 8.65  "Designer" comes out of its mask from the right
 * 9.45  the button drops in under the group
 *
 * Idle: clicking the small word exchanges the two words. Clicking the button
 * runs the OPENING: a line draws across, the blue page splits into two halves
 * and they part up and down, tearing the lockup, revealing the portfolio.
 */

const BLUE = "#1f3bff";
const WHITE = "#ffffff";

const OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const OUT_QUART = [0.25, 1, 0.5, 1] as const;
const IN_OUT_QUART = [0.76, 0, 0.24, 1] as const;
const IN_OUT_CUBIC = [0.65, 0, 0.35, 1] as const;
const IN_OUT_EXPO = [0.87, 0, 0.13, 1] as const;

// Cap-height ratio for Inter Tight: used to line the exponent up with UX.
const CAP = 0.727;
// Final lockup: UI is the main word, UX is the superscript exponent above it.
const BIG = 2.5;
const SMALL = 0.55;
// Gap between the main word and its exponent, in ems of the lockup's size.
const EX_GAP = 0.04;
// Lean of the travelling line, in degrees off vertical.
const LINE_ANGLE = 20;

const T = {
  skip: 1200,
  entrance: 400,
  sai: 1000,
  fold1: 2450,
  fold2: 2850,
  settle: 3500,
  line: 3600,
  lineOut: 5500,
  centre: 6100,
  measureWords: 7080,
  exponent: 7200,
  hold: 7750,
  measureGroup: 7800,
  slide: 8250,
  dash: 8550,
  designer: 8650,
  // 8.65 + 0.70: the slide-in is over and the mask can come off for good.
  designerRest: 9350,
  button: 9450,
};

const STAGE = {
  idle: 0,
  skip: 1,
  fold: 2,
  settle: 3,
  line: 4,
  lineOut: 5,
  centre: 6,
  measureWords: 7,
  exponent: 8,
  hold: 9,
  measureGroup: 10,
  slide: 11,
  dash: 12,
  designer: 13,
  designerRest: 14,
  button: 15,
};

type Plan = {
  key: string;
  char: string;
  to?: string;
  keep: boolean;
  at: number;
  entrance: number;
};

function planWord(
  word: string,
  keyPrefix: string,
  foldStart: number,
  entranceStart: number,
  keepIndex: number,
  morph: Record<number, string>,
): Plan[] {
  return [...word].map((char, index) => ({
    key: `${keyPrefix}${index}`,
    char,
    to: morph[index],
    keep: index === keepIndex,
    at: foldStart + index * 80,
    entrance: entranceStart + index * 45,
  }));
}

const WORD_1 = planWord("SRUJAN", "a", T.fold1, T.entrance, 2, { 3: "X" });
const WORD_2 = planWord("SAI", "b", T.fold2, T.sai, 2, { 0: "U" });
const PLANS = [...WORD_1, ...WORD_2];

type LetterState = { out: boolean; gone: boolean; char: string };

// The flip is finished when every letter has reached its final state. The
// settle beat — and therefore everything the line depends on — can never
// arrive before that.
const FLIP_DONE = PLANS.reduce(
  (last, plan) => (plan.keep ? last : Math.max(last, plan.at + (plan.to ? 150 : 300))),
  0,
);
const SETTLE_AT = Math.max(T.settle, FLIP_DONE + 120);

// The master timeline: the only place time enters the score.
const BEATS: [number, number][] = [
  [T.skip, STAGE.skip],
  [T.fold1, STAGE.fold],
  [SETTLE_AT, STAGE.settle],
  [T.line, STAGE.line],
  [T.lineOut, STAGE.lineOut],
  [T.centre, STAGE.centre],
  [T.measureWords, STAGE.measureWords],
  [T.exponent, STAGE.exponent],
  [T.hold, STAGE.hold],
  [T.measureGroup, STAGE.measureGroup],
  [T.slide, STAGE.slide],
  [T.dash, STAGE.dash],
  [T.designer, STAGE.designer],
  [T.designerRest, STAGE.designerRest],
  [T.button, STAGE.button],
];

function stageAt(time: number) {
  let stage = STAGE.idle;
  for (const [at, value] of BEATS) if (time >= at) stage = value;
  return stage;
}

function lettersAt(time: number): Record<string, LetterState> {
  const next: Record<string, LetterState> = {};
  for (const plan of PLANS) {
    if (plan.keep) {
      next[plan.key] = { out: false, gone: false, char: plan.char };
      continue;
    }
    if (time >= plan.at + (plan.to ? 150 : 300)) {
      next[plan.key] = { out: true, gone: !plan.to, char: plan.to ?? plan.char };
    } else if (time >= plan.at) {
      next[plan.key] = { out: true, gone: false, char: plan.char };
    } else {
      next[plan.key] = { out: false, gone: false, char: plan.char };
    }
  }
  return next;
}

function sameLetters(a: Record<string, LetterState>, b: Record<string, LetterState>) {
  return PLANS.every(
    (plan) =>
      a[plan.key].out === b[plan.key].out &&
      a[plan.key].gone === b[plan.key].gone &&
      a[plan.key].char === b[plan.key].char,
  );
}

type Box = { x: number; y: number; w: number; h: number };
type Vec = { dx: number; dy: number };
type Rect = { left: number; top: number; w: number; h: number };

type Metrics = {
  base: number;
  gapOpen: number;
  gapClosed: number;
  shift: number;
  lineX: number;
  lineY: number;
  lineStartY: number;
  lineOutY: number;
  lineReady: boolean;
  lineLength: number;
  thickness: number;
  // Lockup geometry, measured once the exponent has settled.
  uxEx: Vec | null;
  uiEx: Vec | null;
  uiMain: Vec | null;
  uxBigW: number;
  uiBigW: number;
  slotCx: number;
  dashLeft: number;
  dashLeftUx: number;
  dashTop: number;
  dashW: number;
  dashT: number;
  designerF: number;
  gapUnit: number;
  buttonTop: number;
  buttonH: number;
  hotSmall: Rect;
  hotBig: Rect | null;
  groupShiftUi: number | null;
  groupShiftUx: number | null;
  designerOffset: number | null;
  frameW: number;
  frameH: number;
};

const type = {
  color: WHITE,
  fontFamily: '"Inter Tight", "Helvetica Neue", Helvetica, Arial, sans-serif',
  fontWeight: 700,
  letterSpacing: "-0.02em",
  textTransform: "uppercase" as const,
  lineHeight: 0.9,
};

const emptyRect: Rect = { left: 0, top: 0, w: 0, h: 0 };

export default function IntroOverlay({ onDismiss }: { onDismiss: () => void }) {
  const lenis = useLenis();
  const [stage, setStage] = useState<number>(STAGE.idle);
  const [armed, setArmed] = useState(false);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [letters, setLetters] = useState<Record<string, LetterState>>(() => lettersAt(-1));

  // Swap state: true = UI big with UX as its exponent (the resting lockup).
  const [swapped, setSwapped] = useState(true);
  const [swapPhase, setSwapPhase] = useState(false);
  // The opening, driven by the button.
  const [opening, setOpening] = useState(false);
  const [shutters, setShutters] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [hover, setHover] = useState(false);

  const rowRef = useRef<HTMLDivElement>(null);
  const gapRef = useRef<HTMLSpanElement>(null);
  const uxRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  // Hidden bold-width probes: the swap changes font-weight, and a bold "UX"
  // is wider than the regular one that was measured before the exponent.
  const uxProbeRef = useRef<HTMLSpanElement>(null);
  const uiProbeRef = useRef<HTMLSpanElement>(null);
  const dismissed = useRef(false);
  const timers = useRef<number[]>([]);
  const skipRef = useRef<() => void>(() => undefined);

  // Swap bookkeeping: a running exchange swallows every click, no queueing.
  const swapping = useRef(false);

  const finish = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    const hero =
      document.querySelector<HTMLElement>(".home-hero-section") ?? document.getElementById("top");
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    if (hero) hero.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    onDismiss();
  }, [lenis, onDismiss]);

  const enter = useCallback(() => {
    if (dismissed.current || opening || stage < STAGE.button) return;
    setOpening(true);
    setPressed(true);
    timers.current.push(window.setTimeout(() => setPressed(false), 100));
    // The arrow is already gone by now; only then do the two strokes part.
    timers.current.push(window.setTimeout(() => setShutters(true), 300));
    timers.current.push(window.setTimeout(finish, 1300));
  }, [finish, opening, stage]);

  const skip = useCallback(() => {
    if (dismissed.current || opening) return;
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setOpening(true);
    setShutters(true);
    timers.current.push(window.setTimeout(finish, 800));
  }, [finish, opening]);

  skipRef.current = skip;

  // A true exchange: both words travel at once, same 0.8 s. Clicks that land
  // while it runs are dropped — never queued.
  const swapNow = useCallback(() => {
    if (swapping.current) return;
    swapping.current = true;
    setSwapPhase(true);
    setSwapped((value) => !value);
    window.setTimeout(() => {
      swapping.current = false;
    }, 800);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    // Reserve the scrollbar's width on the body *before* the page behind the
    // intro is unlocked. Without this the home page is 15px wider behind the
    // overlay and snaps sideways the moment the scrollbar comes back.
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty("--intro-scrollbar-w", `${scrollbarW}px`);
    document.body.classList.add("intro-active");
    document.documentElement.classList.add("intro-scroll-lock");
    lenis?.stop();

    const release = () => {
      document.body.classList.remove("intro-active");
      document.documentElement.classList.remove("intro-scroll-lock");
      document.documentElement.style.removeProperty("--intro-scrollbar-w");
      lenis?.start();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return release;
    }

    let first = 0;
    let second = 0;
    let cancelled = false;
    const arm = () => {
      if (cancelled) return;
      first = window.requestAnimationFrame(() => {
        if (cancelled) return;
        second = window.requestAnimationFrame(() => setArmed(true));
      });
    };

    // The lockup geometry is measured from the real face. If the web font is
    // still swapping in when the clock starts, every measured gap is taken
    // from the fallback and "Designer" ends up in the wrong place.
    const fonts = document.fonts;
    if (fonts) {
      const loaded = Promise.all([
        fonts.load('400 100px "Inter Tight"'),
        fonts.load('700 100px "Inter Tight"'),
      ]).catch(() => null);
      const timeout = new Promise((resolve) => window.setTimeout(resolve, 2200));
      Promise.race([loaded, timeout]).then(arm, arm);
    } else {
      arm();
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") skipRef.current();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
      window.removeEventListener("keydown", onKey);
      release();
    };
  }, [finish, lenis]);

  // THE CLOCK. Everything in the walkthrough is derived from this one loop.
  useEffect(() => {
    if (!armed) return;
    const started = performance.now();
    let frame = 0;
    const tick = () => {
      const elapsed = performance.now() - started;
      const nextStage = stageAt(elapsed);
      setStage((prev) => (prev === nextStage ? prev : nextStage));
      const nextLetters = lettersAt(elapsed);
      setLetters((prev) => (sameLetters(prev, nextLetters) ? prev : nextLetters));
      if (elapsed < T.button + 160) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [armed]);

  // Base geometry, once.
  useEffect(() => {
    if (!armed) return;
    const row = rowRef.current;
    const base = row ? parseFloat(window.getComputedStyle(row).fontSize) || 118 : 118;
    const frameW = window.innerWidth;
    const frameH = window.innerHeight;
    setMetrics((prev) =>
      prev
        ? prev
        : {
            base,
            gapOpen: base * 1.1,
            gapClosed: base * 0.04,
            shift: 0,
            lineX: frameW / 2,
            lineY: frameH / 2,
            lineStartY: frameH / 2 + 90,
            lineOutY: -frameH,
            lineReady: false,
            lineLength: frameH * 0.8,
            thickness: Math.max(2, frameW * 0.01),
            uxEx: null,
            uiEx: null,
            uiMain: null,
            uxBigW: 0,
            uiBigW: 0,
            slotCx: 0,
            dashLeft: 0,
            dashLeftUx: 0,
            dashTop: 0,
            dashW: 0,
            dashT: 2,
            designerF: 12,
            gapUnit: 8,
            buttonTop: 0,
            buttonH: Math.max(56, Math.round(frameH * 0.09)),
            hotSmall: emptyRect,
            hotBig: null,
            groupShiftUi: null,
            groupShiftUx: null,
            designerOffset: null,
            frameW,
            frameH,
          },
    );
  }, [armed]);

  // Settled: aim the line at the real gap and check the clearance.
  useEffect(() => {
    if (stage < STAGE.settle || metrics?.lineReady) return;
    const row = rowRef.current;
    const ux = uxRef.current;
    const ui = uiRef.current;
    if (!row || !ux || !ui) return;
    const xSpan = ux.lastElementChild as HTMLElement | null;
    const uSpan = ui.firstElementChild as HTMLElement | null;
    if (!xSpan || !uSpan) return;

    const frameW = window.innerWidth;
    const frameH = window.innerHeight;
    const base = parseFloat(window.getComputedStyle(row).fontSize) || 118;
    const capH = base * CAP;

    // Layout boxes: offset* ignores transforms, so a dropped frame can never
    // make this read a mid-animation position.
    const rowLeft = (frameW - row.offsetWidth) / 2;
    const xRight = rowLeft + xSpan.offsetLeft + xSpan.offsetWidth;
    const uLeft = rowLeft + uSpan.offsetLeft;
    const uiWidth = ui.offsetWidth;

    // Clearance: 0.4 cap either side means the gap wants 1.5 cap. Widen it if
    // the measured ink gap is tighter than that.
    const inkGap = uLeft - xRight;
    const needed = 1.5 * capH;
    const extra = inkGap < needed ? needed - inkGap + 6 : 0;

    // Target: midway between the X's right edge and the U's left edge, at the
    // vertical centre of the capitals. Widening the gap moves UI right, so the
    // midpoint follows by half the extra.
    const midX = (xRight + uLeft) / 2 + extra / 2;
    // The row is centred on the frame's centre line and the caps are centred
    // in the row's box, so the cap centre is the frame centre.
    const midY = frameH / 2;

    setMetrics((prev) =>
      prev
        ? {
            ...prev,
            base,
            gapOpen: prev.gapOpen + extra,
            shift: (prev.gapClosed + uiWidth) / 2,
            lineX: midX,
            lineY: midY,
            // Hidden: the tip starts below the bottom edge, and leaves far
            // enough up that the whole shaft clears the top.
            lineStartY: frameH - midY + 90,
            lineOutY: -(midY + prev.lineLength + 80),
            lineReady: true,
            frameW,
            frameH,
          }
        : prev,
    );
  }, [stage]);

  // Before the exponent: measure the unscaled words and derive every target
  // transform — both states of the exchange plus the group's geometry.
  useEffect(() => {
    if (stage < STAGE.measureWords || metrics?.uxEx) return;
    const row = rowRef.current;
    const ux = uxRef.current;
    const ui = uiRef.current;
    if (!row || !ux || !ui) return;

    const base = parseFloat(window.getComputedStyle(row).fontSize) || 118;

    // Layout boxes, so this stays correct even if the stage jumped ahead.
    const ux0: Box = { x: ux.offsetLeft, y: ux.offsetTop, w: ux.offsetWidth, h: ux.offsetHeight };
    const ui0: Box = { x: ui.offsetLeft, y: ui.offsetTop, w: ui.offsetWidth, h: ui.offsetHeight };

    // Both words become bold when they own the main slot. The DOM measures UX
    // while it is still regular and small, which is narrower than the bold word
    // that actually lands beside "Designer" — so take the real bold width from
    // the probes instead of deriving it from the current layout.
    const uxBoxW = uxProbeRef.current?.getBoundingClientRect().width || ux0.w;
    const uiBoxW = uiProbeRef.current?.getBoundingClientRect().width || ui0.w;
    // The gap span's target from this stage on is always `gapClosed`; never
    // read its current layout width, which may still be mid-animation if the
    // stage clock jumped frames.
    const gapNow = base * 0.04;

    const capH0 = base * CAP;
    const slotCx = ux0.x + uxBoxW / 2;
    const slotCy = ux0.y + ux0.h / 2;
    const capH = BIG * capH0;

    // Both words get a fixed box as wide as their bold version, so swapping the
    // font weights can never reflow the row (and never drift "Designer").
    const uxBox: Box = { x: ux0.x, y: ux0.y, w: uxBoxW, h: ux0.h };
    const uiBox: Box = {
      x: ux0.x + uxBoxW + gapNow,
      y: ui0.y,
      w: uiBoxW,
      h: ui0.h,
    };

    // The exponent sits at the top right of the main slot, its baseline on the
    // main word's cap line.
    // Each state gets its own exponent origin so the gap between the main
    // word and its power is the same (EX_GAP) in both directions.
    const exLeftUx = slotCx + (BIG * uxBox.w) / 2 + EX_GAP * base;
    const exLeftUi = slotCx + (BIG * uiBox.w) / 2 + EX_GAP * base;
    const exBottom = slotCy - capH / 2 + 0.06 * capH;

    // Both words are scaled about their centre, so a target ink box becomes a
    // translate of the word's centre.
    const toVec = (box: Box, scale: number, left: number, bottom: number): Vec => ({
      dx: left - (box.x + box.w / 2 - (box.w * scale) / 2),
      dy: bottom - (scale * (box.h + capH0)) / 2 - (box.y + box.h / 2 - (box.h * scale) / 2),
    });

    // "Designer" is set at 62% of the main word's cap height, sitting on the
    // same baseline — as in the reference lockup.
    const designerF = 1.55 * base;
    const gapUnit = 0.28 * designerF;
    // Same shape as the visual word, doubled: half its size of slack on every
    // side, and never smaller than 140 px at 1080p.
    const hotW = Math.max(140, SMALL * ux0.w * 2);
    const hotH = Math.max(140, SMALL * ux0.h * 2);
    const bigTop = slotCy - capH / 2;
    const hotBottom = bigTop - 12;

    setMetrics((prev) =>
      prev
        ? {
            ...prev,
            uxEx: toVec(uxBox, SMALL, exLeftUi, exBottom),
            uiEx: toVec(uiBox, SMALL, exLeftUx, exBottom),
            uiMain: {
              dx: slotCx - (uiBox.x + uiBox.w / 2),
              dy: slotCy - (uiBox.y + uiBox.h / 2),
            },
            uxBigW: BIG * uxBox.w,
            uiBigW: BIG * uiBox.w,
            slotCx,
            // "Designer" starts just past whichever word is currently the
            // main one, while the smaller exponent floats above that join.
            dashLeft: slotCx + (BIG * uiBox.w) / 2 + gapUnit,
            dashLeftUx: slotCx + (BIG * uxBox.w) / 2 + gapUnit,
            dashTop: slotCy + capH / 2,
            dashW: 0,
            dashT: 2,
            designerF,
            gapUnit,
            buttonTop: capH / 2 + 0.095 * window.innerHeight,
            buttonH: Math.max(56, Math.round(0.09 * window.innerHeight)),
            hotSmall: {
              left: exLeftUi + (SMALL * ux0.w) / 2 - hotW / 2,
              top: hotBottom - hotH,
              w: hotW,
              h: hotH,
            },
            hotBig: { left: slotCx - (BIG * uxBox.w) / 2, top: bigTop, w: BIG * uxBox.w, h: capH },
          }
        : prev,
    );
  }, [stage]);

  // With the group laid out: how far the lockup slides, and where the
  // Designer's baseline sits inside its box. This must be allowed to re-run:
  // if the stage clock jumps, the first pass can read the Designer before its
  // measured font-size has been applied, and the whole group lands off-centre.
  useEffect(() => {
    if (stage < STAGE.measureGroup) return;
    const dash = dashRef.current;
    if (!dash) return;
    const dashRect = dash.getBoundingClientRect();
    const probeRect = probeRef.current?.getBoundingClientRect();
    setMetrics((prev) => {
      if (!prev) return prev;
      // A word at 12px cannot belong to the final 86px+ lockup: wait for the
      // next pass (the font-size dependency re-runs this effect).
      if (dashRect.width < prev.designerF * 2) return prev;
      const uiGroupRight = prev.dashLeft + dashRect.width;
      const uxGroupRight = prev.dashLeftUx + dashRect.width;
      const uiLockLeft = prev.slotCx - prev.uiBigW / 2;
      const uxLockLeft = prev.slotCx - prev.uxBigW / 2;
      const groupShiftUi = (uiLockLeft + uiGroupRight) / 2 - prev.slotCx;
      const groupShiftUx = (uxLockLeft + uxGroupRight) / 2 - prev.slotCx;
      const designerOffset = probeRect ? probeRect.bottom - dashRect.top : prev.designerOffset;
      // Avoid pointless re-renders on the later stage beats.
      if (
        prev.groupShiftUi != null &&
        Math.abs(prev.groupShiftUi - groupShiftUi) < 0.01 &&
        prev.groupShiftUx != null &&
        Math.abs(prev.groupShiftUx - groupShiftUx) < 0.01 &&
        prev.designerOffset != null &&
        designerOffset != null &&
        Math.abs(prev.designerOffset - designerOffset) < 0.01
      ) {
        return prev;
      }
      return {
        ...prev,
        groupShiftUi,
        groupShiftUx,
        designerOffset,
        dashW: dashRect.width,
      };
    });
  }, [stage, metrics?.designerF, metrics?.dashLeft, metrics?.dashLeftUx]);

  // The exchange uses the swap timing once the lockup has settled.
  useEffect(() => {
    if (stage >= STAGE.hold) setSwapPhase(true);
  }, [stage]);

  const gapWidth = metrics
    ? stage >= STAGE.centre
      ? metrics.gapClosed
      : stage >= STAGE.fold
        ? metrics.gapOpen
        : metrics.gapOpen * 0.26
    : "0.28em";

  const lineOut = stage >= STAGE.lineOut;
  const centred = stage >= STAGE.centre;
  // The guard: the line cannot start until the flip has finished and the gap
  // has been measured (both true only from the settle beat onwards).
  const lineIn = stage >= STAGE.line && stage >= STAGE.settle && !!metrics?.lineReady;
  const exponent = stage >= STAGE.exponent;
  const slid = stage >= STAGE.slide;
  const designerIn = stage >= STAGE.designer;
  // Once the slide-in is done the mask is gone for good: at rest nothing can
  // clip the word.
  const designerRest = stage >= STAGE.designerRest;
  const buttonIn = stage >= STAGE.button;
  const skipReady = stage >= STAGE.skip;
  const ready = buttonIn && !opening;

  const frameH = metrics?.frameH ?? (typeof window === "undefined" ? 900 : window.innerHeight);
  // The intro tears open along the middle of the View Portfolio bar, so the
  // reveal starts at the button instead of the middle of the viewport.
  const splitY = metrics ? frameH / 2 + metrics.buttonTop + metrics.buttonH / 2 : frameH / 2;
  const flightX = metrics ? Math.round(metrics.frameW * 0.62) : 640;

  // The dash is baseline-aligned; the middle of the x-height (~0.52em in Inter
  // Tight) is half of that above the baseline, minus its own half thickness.
  const uxTarget =
    !exponent || !metrics?.uxEx
      ? { scale: 1, x: 0, y: 0 }
      : swapped
        ? { scale: SMALL, x: metrics.uxEx.dx, y: metrics.uxEx.dy }
        : { scale: BIG, x: 0, y: 0 };

  const uiTarget =
    !exponent || !metrics?.uiEx || !metrics?.uiMain
      ? { scale: 1, x: 0, y: 0 }
      : swapped
        ? { scale: BIG, x: metrics.uiMain.dx, y: metrics.uiMain.dy }
        : { scale: SMALL, x: metrics.uiEx.dx, y: metrics.uiEx.dy };

  const wordTransition = {
    duration: 0.8,
    ease: IN_OUT_QUART,
  };
  // The word moving into the main slot leads with its slide: it clears the
  // space beside "Designer" a beat before it grows, so even mid-swap the gap
  // stays as generous as the resting lockup.
  const incomingTransition = {
    ...wordTransition,
    x: { duration: 0.65, ease: IN_OUT_QUART },
  };
  const uxTransition = swapPhase && !swapped ? incomingTransition : wordTransition;
  const uiTransition = swapPhase && swapped ? incomingTransition : wordTransition;

  // "Designer" and the whole lockup follow whichever word currently owns the
  // main slot, so the gap never closes when UX is promoted.
  const groupShift = swapped ? metrics?.groupShiftUi : metrics?.groupShiftUx;
  const designerShift = metrics ? metrics.dashLeftUx - metrics.dashLeft : 0;
  // The incoming word always arrives from the exponent corner (the right), so
  // "Designer" has to move right out of its way before it grows — but when the
  // shift is leftwards it must wait until the incoming word has passed it.
  const designerX = !swapPhase
    ? { duration: 0.8, ease: IN_OUT_QUART }
    : swapped
      ? { duration: 0.35, ease: IN_OUT_QUART, delay: 0.45 }
      : { duration: 0.45, ease: OUT_QUART };

  const scene = (withRefs: boolean, live: boolean) => (
    <>
      <motion.div
        className="relative"
        initial={false}
        animate={{ x: slid && groupShift != null ? -groupShift : 0 }}
        transition={{ x: { duration: 0.8, ease: IN_OUT_QUART } }}
      >
        <motion.div
          ref={withRefs ? rowRef : undefined}
          className="relative flex items-end whitespace-nowrap"
          style={{ ...type, fontSize: "min(6.15vw, 10.4vh)" }}
          initial={false}
          animate={{ x: centred && metrics ? metrics.shift : 0 }}
          transition={{ x: { duration: 0.95, ease: IN_OUT_QUART } }}
        >
          {/* SRUJAN → UX */}
          <motion.div
            ref={withRefs ? uxRef : undefined}
            role="button"
            tabIndex={live && exponent ? 0 : -1}
            aria-label={swapped ? "UX is the small word. Swap it into the main position" : "UX, main word"}
            className="flex items-end focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/45"
            style={{
              transformOrigin: "center",
              fontWeight: swapped ? 400 : 700,
              transition: "font-weight 800ms cubic-bezier(0.76, 0, 0.24, 1)",
              zIndex: exponent && !swapped ? 2 : 1,
              pointerEvents: live && exponent && swapped ? "auto" : "none",
              cursor: live && exponent && swapped ? "pointer" : "default",
              // Fixed slot: the bold width is the width this word will occupy
              // in the main position, so weight changes cannot reflow the row.
              ...(metrics && metrics.uxBigW > 0
                ? { width: metrics.uxBigW / BIG, justifyContent: "center" }
                : null),
            }}
            initial={false}
            animate={uxTarget}
            transition={uxTransition}
            onClick={live && exponent && swapped ? swapNow : undefined}
            onKeyDown={
              live && exponent && swapped
                ? (event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    swapNow();
                  }
                : undefined
            }
          >
            {WORD_1.map((plan) => (
              <Letter
                key={plan.key}
                armed={armed}
                plan={plan}
                state={letters[plan.key]}
                still={!withRefs}
              />
            ))}
          </motion.div>

          <motion.span
            ref={withRefs ? gapRef : undefined}
            aria-hidden="true"
            className="block shrink-0"
            initial={false}
            animate={{ width: gapWidth }}
            style={{ width: gapWidth }}
            transition={{ duration: 0.95, ease: IN_OUT_QUART }}
          />

          {/* SAI → UI, then UI becomes the exponent of UX — or the main word. */}
          <motion.div
            ref={withRefs ? uiRef : undefined}
            role="button"
            tabIndex={live && exponent ? 0 : -1}
            aria-label={!swapped ? "UI is the small word. Swap it into the main position" : "UI, main word"}
            className="flex items-end focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/45"
            style={{
              transformOrigin: "center",
              fontWeight: swapped ? 700 : 400,
              transition: "font-weight 800ms cubic-bezier(0.76, 0, 0.24, 1)",
              zIndex: exponent && swapped ? 2 : 1,
              pointerEvents: live && exponent && !swapped ? "auto" : "none",
              cursor: live && exponent && !swapped ? "pointer" : "default",
              ...(metrics && metrics.uiBigW > 0
                ? { width: metrics.uiBigW / BIG, justifyContent: "center" }
                : null),
            }}
            initial={false}
            animate={uiTarget}
            transition={uiTransition}
            onClick={live && exponent && !swapped ? swapNow : undefined}
            onKeyDown={
              live && exponent && !swapped
                ? (event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    swapNow();
                  }
                : undefined
            }
          >
            {WORD_2.map((plan) => (
              <Letter
                key={plan.key}
                armed={armed}
                plan={plan}
                state={letters[plan.key]}
                still={!withRefs}
              />
            ))}
          </motion.div>

          {/* Hidden probes: the bold widths that the swap will really use.
              They sit inside the row, so they inherit its exact type styles. */}
          <span
            ref={withRefs ? uxProbeRef : undefined}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              visibility: "hidden",
              whiteSpace: "nowrap",
              fontWeight: 700,
              pointerEvents: "none",
            }}
          >
            UX
          </span>
          <span
            ref={withRefs ? uiProbeRef : undefined}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              visibility: "hidden",
              whiteSpace: "nowrap",
              fontWeight: 700,
              pointerEvents: "none",
            }}
          >
            UI
          </span>

          {/* Designer: baseline-aligned with the main word. */}
          {metrics ? (
            <motion.div
              ref={withRefs ? dashRef : undefined}
              aria-hidden="true"
              className="absolute flex items-baseline whitespace-nowrap"
              style={{
                left: metrics.dashLeft,
                top: metrics.dashTop,
                gap: metrics.gapUnit,
                fontFamily: type.fontFamily,
              }}
              initial={false}
              animate={{
                x: swapped ? 0 : designerShift,
                y: -(metrics.designerOffset ?? 0),
              }}
              transition={{
                x: designerX,
                y: { duration: 0.15, ease: "linear" },
              }}
            >
              {/* Mask only for the slide-in. The padding gives the descender of
                  the "g" and the "D" their room; the equal negative margins
                  keep the word exactly where it was. After 9.35 s the mask is
                  removed outright (overflow visible, clip-path none). */}
              <span
                className="block"
                style={{
                  fontSize: metrics.designerF,
                  lineHeight: 1.35,
                  // The mask itself carries side/bottom room as well, so the
                  // padding box that overflow clips against never sits on a
                  // glyph; the equal negative margins keep the layout fixed.
                  padding: "0 0.12em 0.2em",
                  margin: "0 -0.12em -0.2em",
                  overflow: designerRest ? "visible" : "hidden",
                  clipPath: designerRest
                    ? "none"
                    : "inset(-0.2em -0.12em -0.45em -0.12em)",
                  willChange: designerRest ? "auto" : "transform",
                }}
              >
                <motion.span
                  className="block"
                  style={{
                    display: "block",
                    color: WHITE,
                    fontWeight: 400,
                    lineHeight: 1.35,
                    letterSpacing: 0,
                    textTransform: "none",
                    whiteSpace: "nowrap",
                    padding: "0.15em 0.12em 0.4em",
                    margin: "-0.15em -0.12em -0.4em",
                  }}
                  initial={false}
                  animate={{ x: designerIn ? 0 : 80, opacity: designerIn ? 1 : 0 }}
                  transition={{
                    x: { duration: 0.7, ease: OUT_EXPO },
                    opacity: { duration: 0.7, ease: OUT_EXPO },
                  }}
                >
                  Designer
                  <span
                    ref={withRefs ? probeRef : undefined}
                    style={{ display: "inline-block", width: 0, height: 0 }}
                  />
                </motion.span>
              </span>
            </motion.div>
          ) : null}

          {/* The words themselves are the click targets: only the small word is
              interactive, the big word stays inert. No invisible zones, so
              clicking the blue background does nothing. */}
        </motion.div>
      </motion.div>

      {metrics ? (
        <motion.button
          type="button"
          aria-label="View portfolio"
          aria-hidden={!live}
          tabIndex={live ? 0 : -1}
          disabled={!live || !ready}
          onClick={enter}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          initial={false}
          animate={{
            y: buttonIn ? 0 : 14,
            opacity: buttonIn ? 1 : 0,
          }}
          transition={{
            y: { duration: 0.7, ease: OUT_EXPO },
            opacity: { duration: 0.7, ease: OUT_EXPO },
          }}
          className="absolute left-0 right-0 flex items-center justify-center gap-2.5 border-t border-b focus-visible:-outline-offset-2 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/60"
          style={{
            top: metrics.buttonTop,
            height: metrics.buttonH,
            borderTopColor: shutters
              ? "rgba(255,255,255,0)"
              : hover
                ? "rgba(255,255,255,0.95)"
                : "rgba(255,255,255,0.65)",
            borderBottomColor: shutters
              ? "rgba(255,255,255,0)"
              : hover
                ? "rgba(255,255,255,0.95)"
                : "rgba(255,255,255,0.65)",
            backgroundColor: "transparent",
            color: WHITE,
            fontFamily: type.fontFamily,
            fontWeight: 500,
            fontSize: Math.max(10, Math.min(13, Math.round(metrics.frameW * 0.0078))),
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            lineHeight: 1,
            cursor: live && ready ? "pointer" : "default",
            pointerEvents: live ? "auto" : "none",
            transition: "border-color 320ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <motion.span
            style={{ display: "inline-block" }}
            initial={false}
            animate={{
              opacity: opening ? 0 : 1,
              y: opening ? -6 : 0,
              scale: pressed ? 0.985 : 1,
            }}
            transition={{ duration: 0.16, ease: "easeIn" }}
          >
            View Portfolio
          </motion.span>
          <span
            aria-hidden="true"
            style={{
              display: "inline-block",
              transition: "transform 320ms cubic-bezier(0.16,1,0.3,1)",
              transform: hover ? "translate(2px,-2px)" : "none",
            }}
          >
            {/* The arrow leaves first: a fast, accelerating exit to the right. */}
            <motion.span
              style={{ display: "block" }}
              initial={false}
              animate={{ x: opening ? flightX : 0, opacity: opening ? 0 : 1 }}
              transition={{
                x: { duration: 0.24, ease: [0.55, 0, 0.9, 0.4] },
                opacity: { duration: 0.18, ease: "easeIn" },
              }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ display: "block" }}>
                <path
                  d="M3 9L9 3M4.4 3H9v4.6"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="square"
                />
              </svg>
            </motion.span>
          </span>
        </motion.button>
      ) : null}
    </>
  );

  return (
    <div
      aria-label="Srujan Sai — UI and UX"
      aria-modal="true"
      className="fixed inset-0 z-[10000] w-full max-w-full overflow-hidden"
      role="dialog"
    >
      {/* The blue page tears along the middle of the View Portfolio bar. The
          two strokes of that bar become the leading white edges, and the home
          page is revealed between them — never from the centre of the frame. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 overflow-hidden"
        style={{ height: splitY, backgroundColor: BLUE }}
        initial={false}
        animate={{ y: shutters ? -(splitY + 24) : 0 }}
        transition={{ y: { duration: 0.8, ease: IN_OUT_EXPO } }}
      >
        {shutters ? (
          <div
            className="absolute inset-x-0 flex items-center justify-center"
            style={{ top: frameH / 2, height: 0, pointerEvents: "none" }}
          >
            {scene(false, false)}
          </div>
        ) : null}
        {shutters ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-white"
            style={{ height: 1 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16, ease: "linear" }}
          />
        ) : null}
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 overflow-hidden"
        style={{ top: splitY, backgroundColor: BLUE }}
        initial={false}
        animate={{ y: shutters ? frameH - splitY + 24 : 0 }}
        transition={{ y: { duration: 0.8, ease: IN_OUT_EXPO } }}
      >
        {shutters ? (
          <div
            className="absolute inset-x-0 flex items-center justify-center"
            style={{ top: frameH / 2 - splitY, height: 0, pointerEvents: "none" }}
          >
            {scene(false, false)}
          </div>
        ) : null}
        {shutters ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 bg-white"
            style={{ height: 1 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16, ease: "linear" }}
          />
        ) : null}
      </motion.div>

      {/* The slanted line: below the letters in z-order, so even if the target
          is ever mis-measured it can never sit on a glyph. Its tip rests on the
          measured point in the middle of the gap. */}
      {metrics ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{ left: metrics.lineX, top: metrics.lineY }}
        >
          <div
            style={{
              position: "absolute",
              transform: `rotate(${LINE_ANGLE}deg)`,
              transformOrigin: "top center",
            }}
          >
            <motion.div
              style={{
                position: "absolute",
                left: -metrics.thickness / 2,
                top: 0,
                width: metrics.thickness,
                height: metrics.lineLength,
                backgroundColor: WHITE,
              }}
              initial={false}
              animate={{
                y: lineIn ? (lineOut ? metrics.lineOutY : 0) : metrics.lineStartY,
                opacity: lineIn ? 1 : 0,
              }}
              transition={{
                y: { duration: 0.9, ease: IN_OUT_QUART },
                opacity: { duration: 0.01, ease: "linear" },
              }}
            />
          </div>
        </div>
      ) : null}

      {/* The whole scene sits above the halves until the strokes part. */}
      {!shutters ? (
        <div
          className="absolute inset-x-0 flex items-center justify-center"
          style={{ top: "50%", height: 0, pointerEvents: "none" }}
        >
          {scene(true, true)}
        </div>
      ) : null}

      <motion.button
        className="absolute bottom-8 right-8 font-['DM_Mono:Regular'] text-[11px] uppercase tracking-[0.22em] text-white/55 transition-colors hover:text-white"
        onClick={skip}
        initial={false}
        style={{ pointerEvents: skipReady && !opening && !designerIn ? "auto" : "none" }}
        animate={{ opacity: skipReady && !opening && !designerIn ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        type="button"
      >
        Skip intro
      </motion.button>
    </div>
  );
}

function Letter({
  plan,
  state,
  armed,
  still = false,
}: {
  plan: Plan;
  state: LetterState;
  armed: boolean;
  still?: boolean;
}) {
  if (!state || state.gone) return null;
  const folding = state.out;

  return (
    <motion.span
      layout
      className="relative inline-flex overflow-hidden"
      style={{ height: "1em" }}
      transition={{ layout: { duration: 0.25, ease: IN_OUT_CUBIC } }}
    >
      <motion.span
        className="block origin-bottom"
        style={{ lineHeight: "1em" }}
        initial={false}
        animate={still || armed ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
        transition={
          still
            ? { duration: 0 }
            : {
                y: { duration: 0.55, delay: plan.entrance / 1000, ease: OUT_EXPO },
                opacity: { duration: 0.42, delay: plan.entrance / 1000, ease: OUT_EXPO },
              }
        }
      >
        <motion.span
          className="block origin-bottom"
          style={{ transformPerspective: 800 }}
          initial={false}
          animate={{ rotateX: still ? 0 : folding ? (plan.to ? [0, -90, 0] : -90) : 0 }}
          transition={
            still
              ? { duration: 0 }
              : plan.to
                ? { duration: 0.3, times: [0, 0.5, 1], ease: IN_OUT_CUBIC }
                : { duration: 0.3, ease: IN_OUT_CUBIC }
          }
        >
          {state.char}
        </motion.span>
      </motion.span>
    </motion.span>
  );
}
