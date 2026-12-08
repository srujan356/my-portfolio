import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import DotGrid from "../DotGrid";
import ParticleField, { StoryStaticIcon, type StoryIconName } from "./ParticleField";

gsap.registerPlugin(ScrollTrigger);

export const STORY_BG = "#111315";
export const STORY_RAISED = "#17191c";
export const STORY_BLUE = "#3954ff";
const BLUE_LABEL = "#8b9aff";

export type StoryMeta = { label: string; value: string[] };

/** Line icons drawn on the approach cards. */
export type CardIconName = "signal" | "structure" | "screens" | "shield";

export type StoryBeat = {
  id: string;
  title?: string;
  subtitle?: string;
  cardIcon?: CardIconName;
  body?: string;
  meta?: StoryMeta[];
  pills?: string[];
  tint?: string;
};

export type StoryScene = {
  id: string;
  index: string;
  label: string;
  titleLines: [string, string];
  descriptor: string;
  layout?: "stack" | "grid";
  icon?: StoryIconName;
  tint?: string;
  beats: StoryBeat[];
};

type DarkStoryProps = {
  scenes: StoryScene[];
  skipTo: string;
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function nearest(value: number, points: number[]) {
  return points.reduce((best, point) => (Math.abs(point - value) < Math.abs(best - value) ? point : best), points[0]);
}

function RollingDigit({ value }: { value: number }) {
  return (
    <span className="story-digit" aria-hidden="true">
      <span className="story-digit-strip" style={{ transform: `translateY(-${value}em)` }}>
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index}>{index}</span>
        ))}
      </span>
    </span>
  );
}

function RollingNumber({ value }: { value: number }) {
  const digits = String(value).padStart(2, "0");
  return (
    <span className="story-roll">
      <RollingDigit value={Number(digits[0])} />
      <RollingDigit value={Number(digits[1])} />
    </span>
  );
}

function StoryTitle({ lines }: { lines: [string, string] }) {
  return (
    <h2 className="story-heading type-display">
      <span className="story-heading-line">{lines[0]}</span>
      <span className="story-heading-line story-heading-line--blue">{lines[1]}</span>
    </h2>
  );
}

function MetaRows({ meta }: { meta: StoryMeta[] }) {
  return (
    <dl className="story-meta">
      {meta.map((row) => (
        <div className="story-meta-row story-beat-child" key={row.label}>
          <dt className="type-meta">{row.label}</dt>
          <dd>
            {row.value.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function BeatContent({ beat }: { beat: StoryBeat }) {
  return (
    <>
      {beat.title ? <h3 className="story-beat-title story-beat-child">{beat.title}</h3> : null}
      {beat.body && <p className="story-beat-body story-beat-child">{beat.body}</p>}
      {beat.meta && <MetaRows meta={beat.meta} />}
      {beat.pills && (
        <div className="story-pills">
          {beat.pills.map((pill, pillIndex) => (
            <span
              className="story-pill story-beat-child type-meta"
              key={pill}
              style={{ ["--pill" as string]: pillIndex }}
            >
              {pill}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

function ApproachIcon({ name }: { name: CardIconName }) {
  return (
    <svg
      aria-hidden="true"
      className="story-approach-icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      viewBox="0 0 40 40"
    >
      {name === "signal" && (
        <>
          <circle cx="17.5" cy="17.5" r="9.6" />
          <path d="M24.6 24.6 33 33" />
          <circle cx="17.5" cy="17.5" fill="currentColor" r="1.7" stroke="none" />
        </>
      )}
      {name === "structure" && (
        <>
          <rect height="6.4" rx="1.5" width="8.4" x="15.8" y="4" />
          <rect height="6.4" rx="1.5" width="8.4" x="3.6" y="29.6" />
          <rect height="6.4" rx="1.5" width="8.4" x="28" y="29.6" />
          <path d="M20 10.4v9.6M7.8 20h24.4M7.8 20v9.6M32.2 20v9.6" />
        </>
      )}
      {name === "screens" && (
        <>
          <rect height="16" rx="2" width="23" x="2.4" y="6.8" />
          <path d="M13.9 22.8v8M8.4 30.8h11" />
          <rect height="15" rx="2.6" width="10" x="27.6" y="19" />
        </>
      )}
      {name === "shield" && (
        <>
          <path d="M20 4.5 32 9.6v9.1c0 7.6-5.6 12.7-12 15.3-6.4-2.6-12-7.7-12-15.3V9.6Z" />
          <path d="m14.6 19.8 4.2 4.2 7-7.4" />
        </>
      )}
    </svg>
  );
}

function ApproachCardContent({ beat, index }: { beat: StoryBeat; index: number }) {
  return (
    <>
      <div className="story-approach-top story-beat-child" />
      <h3 className="story-approach-title story-beat-child">
        {beat.title}
        {beat.subtitle && <span className="story-approach-sub">{beat.subtitle}</span>}
      </h3>
      {beat.body && <p className="story-approach-body story-beat-child">{beat.body}</p>}
      {beat.cardIcon && (
        <span className="story-approach-icon-wrap story-beat-child">
          <ApproachIcon name={beat.cardIcon} />
        </span>
      )}
    </>
  );
}

function ApproachCard({
  beat,
  index,
  current,
  past,
  elementRef,
}: {
  beat: StoryBeat;
  index: number;
  current: boolean;
  past: boolean;
  elementRef?: (element: HTMLElement | null) => void;
}) {
  return (
    <article
      className={`story-approach-card ${current ? "is-current" : ""} ${past ? "is-past" : ""}`}
      ref={elementRef}
    >
      <ApproachCardContent beat={beat} index={index} />
    </article>
  );
}

function StoryIndicator({ scenes, active }: { scenes: StoryScene[]; active: number }) {
  return (
    <div className="story-indicator" aria-hidden="true">
      <span className="story-indicator-rail" />
      <div className="story-indicator-list" style={{ minHeight: scenes.length * 29 }}>
        <span
          className="story-indicator-dot"
          style={{ ["--scene" as string]: active } as CSSProperties}
        />
      </div>
    </div>
  );
}

export default function DarkStory({ scenes, skipTo }: DarkStoryProps) {
  const reducedMotion = usePrefersReducedMotion();
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const beatRefs = useRef<(HTMLElement | null)[][]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const navRef = useRef({ target: 0, at: 0 });
  const activeRef = useRef({ scene: 0, beat: 0 });
  const [active, setActive] = useState({ scene: 0, beat: 0 });

  const sceneStarts = useMemo(() => {
    const starts: number[] = [];
    let cursor = 0;
    scenes.forEach((scene, sceneIndex) => {
      starts.push(cursor);
      cursor += scene.beats.length + (sceneIndex < scenes.length - 1 ? 1 : 0);
    });
    return starts;
  }, [scenes]);

  const units = useMemo(() => {
    const last = scenes.length - 1;
    return sceneStarts[last] + scenes[last].beats.length;
  }, [sceneStarts, scenes]);

  const snapPoints = useMemo(() => {
    const points = new Set<number>([0, units]);
    scenes.forEach((scene, sceneIndex) => {
      scene.beats.forEach((_, beatIndex) => {
        if (sceneIndex === 0 && beatIndex === 0) return;
        points.add(sceneStarts[sceneIndex] + beatIndex + 0.7);
      });
    });
    return Array.from(points)
      .map((point) => Math.max(0, Math.min(units, point)))
      .sort((a, b) => a - b);
  }, [sceneStarts, scenes, units]);

  const icons = useMemo(
    () => scenes.map((scene, index) => scene.icon ?? (index === 1 ? "flow" : "thought-cursor")),
    [scenes],
  );
  const tints = useMemo(() => scenes.map((scene) => scene.tint ?? STORY_BLUE), [scenes]);

  const publish = useCallback((scene: number, beat: number) => {
    if (activeRef.current.scene === scene && activeRef.current.beat === beat) return;
    activeRef.current = { scene, beat };
    setActive({ scene, beat });
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!section || !track || !stage) return;

    const context = gsap.context(() => {
      const layers = sceneLayerRefs.current.filter((element): element is HTMLDivElement => Boolean(element));
      const titles = titleRefs.current.filter((element): element is HTMLDivElement => Boolean(element));
      const beatGroups = scenes.map((_, sceneIndex) =>
        (beatRefs.current[sceneIndex] ?? []).filter((element): element is HTMLElement => Boolean(element)),
      );
      const allBeats = beatGroups.flat();
      const allChildren = allBeats.flatMap((element) =>
        Array.from(element.querySelectorAll<HTMLElement>(".story-beat-child")),
      );

      gsap.set(layers, { autoAlpha: 0 });
      gsap.set(titles, { autoAlpha: 0, y: 90, filter: "blur(14px)" });
      gsap.set(allBeats, { autoAlpha: 0, y: 70, filter: "blur(14px)" });
      gsap.set(allChildren, { opacity: 0, y: 18 });

      gsap.set(layers[0], { autoAlpha: 1 });
      gsap.set(titles[0], { autoAlpha: 1, y: 0, filter: "blur(0px)" });
      if (beatGroups[0]?.[0]) {
        const firstBeat = beatGroups[0][0];
        gsap.set(firstBeat, { autoAlpha: 1, y: 0, filter: "blur(0px)" });
        gsap.set(firstBeat.querySelectorAll<HTMLElement>(".story-beat-child"), { opacity: 1, y: 0 });
      }

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          pin: stage,
          pinSpacing: true,
          scrub: 0.25,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          snap: {
            snapTo: (value: number) => nearest(value * units, snapPoints) / units,
            duration: { min: 0.2, max: 0.4 },
            delay: 0,
            ease: "power2.inOut",
          },
          onUpdate: (self) => {
            const position = self.progress * units;
            let sceneIndex = 0;
            for (let index = scenes.length - 1; index > 0; index -= 1) {
              if (position >= sceneStarts[index] - 0.5) {
                sceneIndex = index;
                break;
              }
            }
            const beatCount = scenes[sceneIndex].beats.length;
            const beatIndex = Math.max(
              0,
              Math.min(beatCount - 1, Math.floor(position - sceneStarts[sceneIndex])),
            );
            publish(sceneIndex, beatIndex);
          },
        },
      });

      triggerRef.current = timeline.scrollTrigger ?? null;

      scenes.forEach((scene, sceneIndex) => {
        const start = sceneStarts[sceneIndex];
        const isGrid = scene.layout === "grid";
        const layer = layers[sceneIndex];
        const title = titles[sceneIndex];
        const beats = beatGroups[sceneIndex] ?? [];
        const children = beats.map((element) =>
          Array.from(element.querySelectorAll<HTMLElement>(".story-beat-child")),
        );

        if (sceneIndex > 0) {
          timeline.set(layer, { autoAlpha: 1 }, start - 0.75);
          timeline.fromTo(
            title,
            { autoAlpha: 0, y: 90, filter: "blur(14px)" },
            {
              autoAlpha: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.7,
              ease: "power3.out",
              willChange: "transform, filter, opacity",
            },
            start - 0.65,
          );
          timeline.set(title, { willChange: "auto" }, start + 0.05);
        }

        beats.forEach((beat, beatIndex) => {
          if (sceneIndex === 0 && beatIndex === 0) return;
          const at = start + beatIndex + (sceneIndex === 0 ? 0.02 : isGrid ? 0.1 : 0.05);
          timeline.fromTo(
            beat,
            { autoAlpha: 0, y: 70, filter: "blur(14px)" },
            {
              autoAlpha: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.52,
              ease: "power3.out",
              willChange: "transform, filter, opacity",
            },
            at,
          );
          timeline.to(
            children[beatIndex],
            { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power2.out" },
            at + 0.1,
          );
          timeline.set(beat, { willChange: "auto" }, at + 0.52);
        });

        if (!isGrid) {
          for (let beatIndex = 0; beatIndex < beats.length - 1; beatIndex += 1) {
            timeline.to(
              beats[beatIndex],
              {
                autoAlpha: 0,
                y: -70,
                filter: "blur(14px)",
                duration: 0.5,
                ease: "power3.in",
                willChange: "transform, filter, opacity",
              },
              start + beatIndex + 0.85,
            );
            timeline.set(beats[beatIndex], { willChange: "auto" }, start + beatIndex + 1.35);
          }
        }
      });

      for (let sceneIndex = 0; sceneIndex < scenes.length - 1; sceneIndex += 1) {
        const transition = sceneStarts[sceneIndex + 1] - 1;
        timeline.to(
          titles[sceneIndex],
          { autoAlpha: 0, y: -90, filter: "blur(14px)", duration: 0.7, ease: "power3.in" },
          transition,
        );
        timeline.to(
          layers[sceneIndex],
          {
            autoAlpha: 0,
            y: -70,
            filter: "blur(14px)",
            duration: 0.7,
            ease: "power3.in",
            willChange: "transform, filter, opacity",
          },
          transition + 0.05,
        );
        timeline.set(layers[sceneIndex], { autoAlpha: 0 }, transition + 0.78);
        timeline.set(layers[sceneIndex], { willChange: "auto" }, transition + 0.78);
      }

      timeline.to({}, { duration: 0.001 }, units);
      ScrollTrigger.refresh();
    }, section);

    return () => {
      triggerRef.current = null;
      context.revert();
    };
  }, [publish, reducedMotion, sceneStarts, scenes, snapPoints, units]);

  useEffect(() => {
    if (reducedMotion) return;
    const refresh = () => ScrollTrigger.refresh();
    const timeout = window.setTimeout(refresh, 140);
    const onLoad = () => refresh();
    window.addEventListener("load", onLoad);
    document.fonts?.ready.then(refresh).catch(() => undefined);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("load", onLoad);
    };
  }, [reducedMotion]);

  const scrollToPosition = useCallback(
    (position: number) => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const top = trigger.start + (trigger.end - trigger.start) * (position / units);
      if (lenis) lenis.scrollTo(top, { duration: 1.1, force: true });
      else window.scrollTo({ top, behavior: "smooth" });
    },
    [lenis, units],
  );

  useEffect(() => {
    if (reducedMotion) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const trigger = triggerRef.current;
      const section = sectionRef.current;
      if (!trigger || !section) return;

      const rect = section.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.4;
      if (!trigger.isActive && !inView) return;
      if (!["ArrowDown", "ArrowRight", "PageDown", "ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) {
        return;
      }
      const element = event.target instanceof Element ? event.target : null;
      if (element?.closest("input, textarea, select, [contenteditable='true'], a, button")) return;

      const forward = ["ArrowDown", "ArrowRight", "PageDown"].includes(event.key);
      const span = Math.max(1, trigger.end - trigger.start);
      const rawProgress = lenis
        ? (lenis.targetScroll - trigger.start) / span
        : trigger.progress;
      const current = Math.max(0, Math.min(1, rawProgress)) * units;
      const now = performance.now();
      const recent = now - navRef.current.at < 1800;
      const base =
        recent && Math.abs(current - navRef.current.target) < 2.5
          ? navRef.current.target
          : current;
      const target = forward
        ? snapPoints.find((point) => point > base + 0.01)
        : [...snapPoints].reverse().find((point) => point < base - 0.01);

      if (target == null) return;
      event.preventDefault();
      navRef.current = { target, at: now };
      scrollToPosition(target);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lenis, reducedMotion, scrollToPosition, snapPoints, units]);

  if (reducedMotion) {
    return (
      <section className="story-section story-section--reduced" data-nav-theme="dark" id={scenes[0].id} ref={sectionRef}>
        <a className="story-skip" href={skipTo}>
          Skip to footer
        </a>
        <div className="story-reduced-wrap">
          {scenes.map((scene, sceneIndex) => (
            <div className="story-reduced-block" id={sceneIndex > 0 ? scene.id : undefined} key={scene.id}>
              <div className={`story-reduced-scene ${scene.layout === "grid" ? "story-reduced-scene--grid" : ""}`}>
                <StoryTitle lines={scene.titleLines} />
                <p className="story-descriptor">{scene.descriptor}</p>
                <div className="story-reduced-beats">
                  {scene.layout === "grid"
                    ? scene.beats.map((beat, beatIndex) => (
                        <article
                          className="story-approach-card story-approach-card--static"
                          key={beat.id}
                        >
                          <ApproachCardContent beat={beat} index={beatIndex} />
                        </article>
                      ))
                    : scene.beats.map((beat) => (
                        <article className="story-reduced-beat" key={beat.id}>
                          <BeatContent beat={beat} />
                        </article>
                      ))}
                </div>
                <StoryStaticIcon
                  className="story-reduced-icon"
                  name={scene.icon ?? "thought-cursor"}
                  tint={scene.tint ?? STORY_BLUE}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const currentScene = scenes[Math.max(0, Math.min(scenes.length - 1, active.scene))];

  return (
    <section
      className="story-section"
      data-nav-theme="dark"
      id={scenes[0].id}
      ref={sectionRef}
      style={{ ["--story-units" as string]: units }}
    >
      <div className="story-track" ref={trackRef}>
        <div className="story-stage" ref={stageRef}>
          {/* The dark stage paints over the site-wide field, so it carries its
              own copy tuned for a black backdrop. */}
          <div aria-hidden="true" className="story-dot-field">
            <DotGrid
              activeColor="#8b9aff"
              baseColor="#8d939c"
              dotSize={2.6}
              gap={25}
              glow={0.55}
              intro={false}
              opacity={0.36}
              proximity={150}
              shockRadius={300}
              shockStrength={4}
              strength={1}
              stretch={0.4}
            />
          </div>

          <a className="story-skip" href={skipTo}>
            Skip to footer
          </a>

          <div className="story-stage-inner">
            <div className="story-ambient" aria-hidden="true">
              <ParticleField active={active.scene} icons={icons} tints={tints} />
            </div>

            <StoryIndicator scenes={scenes} active={active.scene} />

            <div className="story-title-stack">
              {scenes.map((scene, sceneIndex) => (
                <div
                  className="story-title-card"
                  key={scene.id}
                  ref={(element) => {
                    titleRefs.current[sceneIndex] = element;
                  }}
                >
                  <StoryTitle lines={scene.titleLines} />
                  <p className="story-descriptor">{scene.descriptor}</p>
                </div>
              ))}
            </div>

            <div className="story-content">
              {scenes.map((scene, sceneIndex) => (
                <div
                  className={`story-scene ${scene.layout === "grid" ? "story-scene--grid" : ""}`}
                  key={scene.id}
                  ref={(element) => {
                    sceneLayerRefs.current[sceneIndex] = element;
                  }}
                >
                  {scene.layout === "grid" ? (
                    <div className="story-approach-grid">
                      {scene.beats.map((beat, beatIndex) => (
                        <ApproachCard
                          beat={beat}
                          current={active.scene === sceneIndex && active.beat === beatIndex}
                          elementRef={(element) => {
                            if (!beatRefs.current[sceneIndex]) beatRefs.current[sceneIndex] = [];
                            beatRefs.current[sceneIndex][beatIndex] = element;
                          }}
                          index={beatIndex}
                          key={beat.id}
                          past={active.scene === sceneIndex && active.beat > beatIndex}
                        />
                      ))}
                    </div>
                  ) : (
                    scene.beats.map((beat, beatIndex) => (
                      <article
                        className="story-beat"
                        key={beat.id}
                        ref={(element) => {
                          if (!beatRefs.current[sceneIndex]) beatRefs.current[sceneIndex] = [];
                          beatRefs.current[sceneIndex][beatIndex] = element;
                        }}
                      >
                        <BeatContent beat={beat} />
                      </article>
                    ))
                  )}
                </div>
              ))}
            </div>

            <div className="story-beat-counter type-meta" aria-hidden="true">
              <RollingNumber value={active.beat + 1} />
              <span className="story-counter-slash">/</span>
              <span>{String(currentScene.beats.length).padStart(2, "0")}</span>
            </div>

            <div className="story-mobile-tabs" role="group" aria-label="Story sections">
              {scenes.map((scene, sceneIndex) => (
                <button
                  aria-pressed={active.scene === sceneIndex}
                  className={active.scene === sceneIndex ? "is-active" : ""}
                  key={scene.id}
                  onClick={() => scrollToPosition(sceneStarts[sceneIndex] + (sceneIndex > 0 ? 0.7 : 0))}
                  type="button"
                >
                  <span>{scene.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {scenes.slice(1).map((scene) => (
          <span
            aria-hidden="true"
            className="story-anchor"
            id={scene.id}
            key={scene.id}
            style={{ ["--anchor" as string]: sceneStarts[scenes.indexOf(scene)] + 0.7 } as CSSProperties}
          />
        ))}
      </div>
    </section>
  );
}