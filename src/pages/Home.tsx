import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PillButton, SectionHeader, stagger } from "../components/ui";
import { usePageTransition } from "../components/PageTransition";
import { useReveal } from "../hooks/useReveal";
import DarkStory, { type StoryScene } from "../components/story/DarkStory";
import DitheredJoin from "../components/story/Dither";
import MarqueeTrack from "../components/story/MarqueeTrack";

const assetPathPrefix = "/assets";
const imgIcon = `${assetPathPrefix}/2f239.svg`;
const imgIcon2 = `${assetPathPrefix}/8bd08.svg`;
const imgSafeNavMap = `${assetPathPrefix}/36878.svg`;
const imgVector = `${assetPathPrefix}/6c01a.svg`;
const imgVector1 = `${assetPathPrefix}/92380.svg`;
const imgGroup = `${assetPathPrefix}/3aabc.svg`;
const imgGroup1 = `${assetPathPrefix}/31cb5.svg`;
const imgGroup2 = `${assetPathPrefix}/2fdbb.svg`;
const imgGroup3 = `${assetPathPrefix}/57e5a.svg`;
const imgVector2 = `${assetPathPrefix}/ec746.svg`;
const imgVector3 = `${assetPathPrefix}/d9de3.svg`;
const imgVector4 = `${assetPathPrefix}/ffbed.svg`;
const imgVector5 = `${assetPathPrefix}/512fa.svg`;
const imgVector6 = `${assetPathPrefix}/5e3f2.svg`;
const imgIcon3 = `${assetPathPrefix}/bc7f4.svg`;
const imgIcon4 = `${assetPathPrefix}/b790a.svg`;
const imgIcon5 = `${assetPathPrefix}/dda2c.svg`;
const imgIcon6 = `${assetPathPrefix}/cb95d.svg`;

const disciplines = [
  "UX research",
  "Information architecture",
  "Interaction design",
  "AI product experiences",
];

const heroGalleryCards = [
  {
    src: `${assetPathPrefix}/illustrations/illus-01.webp`,
    alt: "Traveler at a crossroads of branching paths",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-02.webp`,
    alt: "Hand arranging wireframe cards on a grid",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-03.webp`,
    alt: "Friendly AI guide leading a person through a maze",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-04.webp`,
    alt: "Traveler walking across a city map with route pins",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-05.webp`,
    alt: "Tangled threads untangling into straight lines",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-06.webp`,
    alt: "Designer sketching on a tablet among plants",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-07.webp`,
    alt: "Isometric UX research lab with an affinity wall",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-08.webp`,
    alt: "Bauhaus-style geometric thinking face",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-09.webp`,
    alt: "Person climbing interface panels toward an open door",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-10.webp`,
    alt: "Human and digital hands assembling a lightbulb",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-11.webp`,
    alt: "Person examining a flowchart with a magnifying glass",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-12.webp`,
    alt: "Person on a crescent moon among interface constellations",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-13.webp`,
    alt: "Mid-century landscape with a walker over hills",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-14.webp`,
    alt: "Team building a tower of interface blocks",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-15.webp`,
    alt: "Head with organized shelves and drawers inside",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-16.webp`,
    alt: "Paper-cut mountains, winding road and compass",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-17.webp`,
    alt: "Person juggling shapes on a unicycle",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-18.webp`,
    alt: "Desk with a wireframe sketchbook and coffee",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-19.webp`,
    alt: "Figure with a lantern on a forest path",
  },
  {
    src: `${assetPathPrefix}/illustrations/illus-20.webp`,
    alt: "Swiss-style geometric system diagram flowing upward",
  },
];

// Continuous arc flow along the `hero-flow` path in index.css, which moves at constant speed.
// Cards are spaced evenly at 1/N of the loop; card 0 starts on the top Figma slot
// (HERO_FLOW_START = that slot's position as a fraction of the loop length).
const HERO_FLOW_DURATION = 50.91; // must match the animation duration in index.css
const HERO_FLOW_START = 0.4922;
const heroFlowCards = heroGalleryCards.map((card, index) => {
  const progress = (((HERO_FLOW_START - index / heroGalleryCards.length) % 1) + 1) % 1;
  return { src: card.src, delay: -progress * HERO_FLOW_DURATION };
});

const storyScenes: StoryScene[] = [
  {
    id: "about",
    index: "02",
    label: "About",
    titleLines: ["Good design reduces", "the cost of thinking."],
    descriptor: "Product designer building clear systems and useful interactions.",
    icon: "thought-cursor",
    tint: "#3954ff",
    beats: [
      {
        id: "about-statement",
        body: "I like turning messy problems into structures people can use. With a background in computer science and data science, I move between research, information architecture, interaction design, and calm interface details. I'm interested in AI products that help people decide without hiding how the system works.",
      },
    ],
  },
  {
    id: "approach",
    index: "03",
    label: "Approach",
    titleLines: ["From signal", "to system."],
    descriptor: "A four-part loop that keeps the work grounded and precise.",
    layout: "grid",
    icon: "flow",
    tint: "#3954ff",
    beats: [
      {
        id: "approach-signal",
        title: "Find the signal",
        subtitle: "Research before the screen.",
        cardIcon: "signal",
        body: "Research and scenario framing reveal what is getting in the way.",
      },
      {
        id: "approach-structure",
        title: "Structure the decision",
        subtitle: "Flows over guesswork.",
        cardIcon: "structure",
        body: "Flows and information architecture turn scattered needs into a clear sequence.",
      },
      {
        id: "approach-tangible",
        title: "Make it tangible",
        subtitle: "Visible early, not late.",
        cardIcon: "screens",
        body: "Wireframes and prototypes make the direction visible early.",
      },
      {
        id: "approach-edge",
        title: "Test the edge",
        subtitle: "Break it before users do.",
        cardIcon: "shield",
        body: "Scenario-based testing finds failures the happy path misses.",
      },
    ],
  },
  {
    id: "background",
    index: "04",
    label: "Background",
    titleLines: ["A short record", "of the work so far."],
    descriptor: "The work is small. The questions are not.",
    icon: "briefcase",
    tint: "#3954ff",
    beats: [
      {
        id: "background-work",
        title: "Work",
        meta: [
          { label: "Role", value: ["UI/UX Designer, Intern"] },
          { label: "Place", value: ["Sure Trust, Remote"] },
          { label: "When", value: ["Jun 2025 – Jan 2026"] },
        ],
      },
      {
        id: "background-education",
        title: "Education",
        meta: [
          { label: "Role", value: ["B.Tech, Computer Science and Engineering, Data Science"] },
          { label: "Place", value: ["SRM Institute of Science and Technology, Kattankulathur, India"] },
          { label: "When", value: ["Aug 2023 – May 2027"] },
        ],
      },
      {
        id: "background-certificates",
        title: "Certificates",
        pills: [
          "Google UX Design Professional Certificate",
          "IBM SkillsBuild UX Fundamentals",
          "Accenture Digital Skills: User Experience",
        ],
      },
    ],
  },
];

export default function Home() {
  const { go } = usePageTransition();
  const [heroScale, setHeroScale] = useState(1);

  // The desktop hero is a fixed 1335.575px-wide Figma composition; scale it to fill the container width.
  const heroRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const update = () => setHeroScale(el.getBoundingClientRect().width / 1335.575);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useReveal();

  // The embedded WebChat renderer can expose view-timeline but occasionally
  // skips transforms on absolutely positioned hero layers. Keep the hero
  // depth visible there with a tiny rAF-based fallback.
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.home-hero-section');
    const layers = hero
      ? Array.from(hero.querySelectorAll<HTMLElement>('.home-parallax-depth'))
      : [];
    if (!hero || layers.length === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    hero.classList.add('home-hero-js-motion');
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / 720));
      layers.forEach((layer) => {
        const depth = layer.classList.contains('home-parallax-depth--3') ? 2.5 : 1.25;
        const offset = (1 - progress * 2) * 32 * depth;
        layer.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      hero.classList.remove('home-hero-js-motion');
      layers.forEach((layer) => layer.style.removeProperty('transform'));
    };
  }, []);

  return (
    <main className="w-full">
      {/* Hero Section */}
      <section className="home-motion-section home-hero-section relative w-full overflow-x-clip">
        <div className="w-full px-6 py-12 md:px-[52.224px] md:py-[61.44px] lg:py-0">
          {/* Mobile / tablet: stacked layout */}
          <div className="flex flex-col gap-10 lg:hidden">
            <div>
              <p className="type-eyebrow text-[#293ed2]">
                Where complexity becomes a product decision.
              </p>
              <h1 className="type-display mt-6 max-w-[560px] text-balance text-[#121416]">
                I turn tangled workflows{" "}
                <span className="text-[#3954ff]">into clear decisions.</span>
              </h1>
            </div>
            <div className="home-mobile-hero-gallery -mx-6 overflow-x-auto px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="home-mobile-hero-track flex w-max">
                {[0, 1].map((copy) => (
                  <div
                    aria-hidden={copy === 1 ? true : undefined}
                    className="flex shrink-0 gap-4 pr-4"
                    key={copy}
                  >
                    {heroGalleryCards.map((card, index) => (
                      <div
                        key={index}
                        className="h-[180px] w-[164px] shrink-0 overflow-hidden rounded-[16px] bg-[#d9d9d9]"
                      >
                        <img alt={copy === 1 ? "" : card.alt} className="size-full object-cover" src={card.src} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <HeroBio />
          </div>

          {/* Desktop: the Figma 1335.575 x 662 composition, scaled to the container width */}
          <div
            className="relative hidden lg:block"
            ref={heroRef}
            style={{ height: 662.016 * heroScale, marginBlock: 61.44 * heroScale }}
          >
            <div
              className="absolute top-0 left-0 h-[662.016px] w-[1335.575px] origin-top-left"
              style={{ transform: `scale(${heroScale})` }}
            >
              <div className="absolute top-[62.016px] left-0 h-[600px] w-[1335.575px]">
                {/* Background curve */}
                <div
                  aria-hidden="true"
                  className="home-parallax-depth home-parallax-depth--1 pointer-events-none absolute top-0 left-[-133.55px] h-[600px] w-[1495.825px] overflow-clip opacity-[0.78]"
                >
                  <div className="absolute inset-[0_-5.1%]">
                    <HeroWaves />
                  </div>
                </div>

                {/* Headline — lifted slightly so the flowing card animation below keeps clear of it. */}
                <div className="absolute top-0 left-0 z-[2] w-[487.825px] pt-[12px]">
                  <p className="font-['DM_Mono:Regular'] text-[10.4px] leading-[15.6px] tracking-[1.04px] whitespace-nowrap text-[#293ed2] uppercase">
                    Where complexity becomes a product decision.
                  </p>
                  <h1
                    className="w-[488px] pt-[24px] font-['Instrument_Sans:Regular'] text-[79.872px] font-[450] leading-[70.287px] tracking-[-6.7891px] text-balance text-[#121416]"
                    style={{ fontVariationSettings: '"wdth" 100' }}
                  >
                    I turn tangled workflows{" "}
                    <span className="text-[#3954ff]">into clear decisions.</span>
                  </h1>
                </div>

                {/* Bio + CTA */}
                <div className="absolute top-[92.14px] left-[1019.375px] z-[2] w-[316.2px]">
                  <HeroBio />
                </div>
              </div>

              {/* Project gallery: above the background curve (z-1), behind the headline and bio (z-2).
                    The mask layer spans well beyond the composition so cards are never cut off at the sides or top;
                    its bottom edge softly fades the cards out around the bottom of the hero. */}
              <div
                aria-hidden="true"
                className="hero-gallery-mask home-parallax-depth home-parallax-depth--3 pointer-events-none absolute top-[-800px] right-[-600px] left-[-600px] z-[1] h-[1540px]"
              >
                <div
                  className="absolute top-[638.56px] left-[669.776px] h-[1008px] w-[859px]"
                  // Remount all cards together when the flow setup changes so their animations share one start time.
                  key={`flow-${heroFlowCards.length}-${HERO_FLOW_DURATION}-${HERO_FLOW_START}`}
                >
                  {heroFlowCards.map((card, index) => (
                    <div
                      key={index}
                      className="hero-flow-card absolute top-0 left-0 flex h-[280.463px] w-[228.739px] items-center justify-center"
                      style={{ animationDelay: `${card.delay}s` }}
                    >
                      <div className="flex-none rotate-[15deg] scale-y-[0.93] skew-x-[22deg]">
                        <div className="hero-fragment relative h-[228.331px] w-[208px] rounded-[20.4px] bg-[#d9d9d9]">
                          <img
                            alt=""
                            className="size-full rounded-[20.4px] object-cover"
                            src={card.src}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Design Disciplines Marquee Strip immediately under the hero (content/order/flow unchanged; poster-size dark band) */}
      <div aria-label="Design disciplines" className="home-motion-strip home-marquee">
        <div aria-hidden="true" className="home-marquee-fx">
          <span className="marq-dots" />
          <span className="marq-smear" />
        </div>
        <p className="sr-only">UX research, information architecture, interaction design, AI product experiences</p>
        <MarqueeTrack>
          {[...disciplines, ...disciplines].map((item, idx) => (
            <span className="home-marquee-phrase" key={idx}>
              <span className="home-marquee-word">{item}</span>
              <span className="home-marquee-plus" aria-hidden="true">+</span>
            </span>
          ))}
        </MarqueeTrack>
      </div>

      {/* Space after the band, matched to the space above it, then the black area. */}
      <div aria-hidden="true" className="home-marquee-gap" />

      {/* Pixelated dithered edge into the black area (original, no smooth glass blur). */}
      <DitheredJoin from="#ffffff" to="#111315" />

      {/* 01 / Selected Work */}
      <section className="home-motion-section w-full bg-[#111315] text-[#e8e8ea]" data-nav-theme="dark" id="work">
        <div className="home-motion-section-frame mx-auto w-full max-w-[1536px] px-6 pt-20 pb-12 md:px-[52.224px] lg:px-[clamp(68px,6.77vw,104px)] lg:pt-[clamp(112px,10.16vw,156px)] lg:pb-[clamp(56px,5vw,80px)] lg:[&_h2]:text-[clamp(64px,5.47vw,84px)] lg:[&_h2]:leading-[0.9] [&_.type-eyebrow]:text-[10px]">
          <SectionHeader
            intro="Projects where research changed the product."
            label="Selected work"
            lines={["Designing the route", "before the screen."]}
            tone="dark"
          />

          <div
            className="mt-14 grid grid-cols-1 gap-10 lg:mt-[82px] lg:grid-cols-[minmax(0,1.796fr)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(48px,11.46vw,176px)] 2xl:grid-cols-[minmax(0,740px)_minmax(0,1fr)]"
            data-reveal
          >
            {/* Ongoing Practice — featured card */}
            <article
              className="home-parallax-surface home-parallax-depth home-parallax-depth--2 reveal-fade group relative flex min-h-[500px] flex-col overflow-hidden rounded-[24px] bg-[linear-gradient(100deg,#478bfb_0%,#3b82f2_52%,#2477e0_100%)] p-7 text-white sm:min-h-[540px] sm:p-9 lg:h-[520px] lg:min-h-[520px] lg:px-16 lg:pt-14 lg:pb-10"
              style={stagger(0)}
            >
              <div className="relative z-20 mt-10 max-w-[460px] lg:mt-[22px] lg:max-w-[540px]">
                <h3 className="type-h3 max-w-[460px] text-white lg:max-w-[540px] lg:text-[clamp(44px,3.65vw,56px)]! lg:leading-[1.04]! lg:tracking-[-0.031em]">
                  Designing travel plans that keep safety, timing, and routes in one place.
                </h3>
                <p className="type-body mt-6 max-w-[390px] text-white/85 lg:mt-8 xl:max-w-[350px] 2xl:max-w-[390px]">
                  An AI planning system that helps travelers build structured multi-day itineraries,
                  coordinate logistics, and stay informed about risks instead of juggling multiple
                  tools.
                </p>
              </div>

              <p className="type-meta relative z-20 mt-auto pt-10 text-white/70 lg:pt-8">2026</p>

              <PracticePhoneCluster />
            </article>

            {/* SafeNav Details */}
            <div className="home-parallax-depth home-parallax-depth--1 reveal-fade flex flex-col lg:max-w-[378px]" style={stagger(2)}>
              <div className="type-meta flex items-center gap-3">
                <span className="text-[#3954ff]">01</span>
                <span className="text-[#a8aab0]">Product design / UX research</span>
              </div>
              <h3 className="type-h3 mt-5 text-[#e8e8ea] lg:mt-1.5">SafeNav</h3>
              <p className="type-body mt-4 max-w-[374px] text-[#a8aab0]">
                A travel planning system combining safety context, multi-stop planning, and
                real-time decisions.
              </p>

              <dl className="type-meta mt-8 border-y-[0.8px] border-[rgba(255,255,255,0.13)] py-4 lg:mt-7 lg:py-5">
                <div className="flex items-start justify-between gap-6">
                  <dt className="text-[#8a8d94]">Scope</dt>
                  <dd className="text-right text-[#d4d6da]">40+ high-fidelity screens</dd>
                </div>
                <div className="mt-3 flex items-start justify-between gap-6 lg:mt-[17px]">
                  <dt className="text-[#8a8d94]">Testing</dt>
                  <dd className="text-right text-[#d4d6da]">2 rounds / 6 edge cases resolved</dd>
                </div>
              </dl>

              <PillButton
                className="mt-6 self-start lg:mt-8"
                icon={imgIcon4}
                iconRaw="up-right"
                label="Read the case study"
                onClick={() => go("/work/safenav")}
                variant="light"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Both Projects and the stage are dark; no section-to-section edge. ~160-200px spacing. */}
      <div aria-hidden="true" style={{ height: 60, background: "#111315" }} />

      {/* 02–04 / About, Approach, Background — one pinned story */}
      <DarkStory scenes={storyScenes} skipTo="#contact" />

      {/* The dark run ends as pixels and hands over to the white contact screen. */}
      <DitheredJoin from="#111315" height={280} to="#ffffff" />
    </main>
  );
}

/** Decorative experiment screens layered into the Ongoing practice card. */
function PracticePhoneCluster() {
  return (
    <div
      className="absolute top-[48%] right-[-90px] z-20 h-[400px] w-[330px] origin-top-right scale-[0.55] sm:scale-[0.65] md:top-[44%] md:right-[-110px] md:scale-[0.75] lg:top-[180px] lg:right-[-140px] lg:scale-100 xl:right-[-140px] 2xl:right-[-92px]"
    >
      {/* Back screen — saved destinations */}
      <div
        className="absolute top-[52px] -left-1 h-[286px] w-[142px] -rotate-[6deg] rounded-[26px] bg-white p-[7px] shadow-[0_28px_60px_-24px_rgba(10,36,84,0.5)] ring-1 ring-black/5"
      >
        <div className="flex h-full flex-col overflow-hidden rounded-[20px] bg-[#f7f8f4] p-2">
          <div className="flex items-center gap-1.5">
            <span className="size-[17px] shrink-0 overflow-hidden rounded-full bg-[#dfe5d7]">
              <img
                alt=""
                className="size-full object-cover"
                loading="lazy"
                src={`${assetPathPrefix}/illustrations/illus-06.webp`}
              />
            </span>
            <div>
              <p className="font-['Inter:Regular'] text-[4.5px] leading-[1.2] text-[#8a918b]">
                Good morning
              </p>
              <p className="font-['Inter:Regular'] text-[7px] font-semibold tracking-[-0.02em] text-[#121416]">
                Hello, Vinay
              </p>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1 rounded-full bg-white px-1.5 py-1 ring-1 ring-[#e7eae3]">
            <svg fill="none" height="5" viewBox="0 0 8 8" width="5">
              <circle cx="3.5" cy="3.5" r="2.5" stroke="#8a918b" strokeWidth="0.8" />
              <path d="M5.5 5.5 7 7" stroke="#8a918b" strokeLinecap="round" strokeWidth="0.8" />
            </svg>
            <span className="font-['Inter:Regular'] text-[5px] text-[#8a918b]">Where to?</span>
          </div>

          <div className="mt-2 overflow-hidden rounded-[10px] bg-white ring-1 ring-[#e7eae3]">
            <img
              alt=""
              className="h-[62px] w-full object-cover"
              loading="lazy"
              src={`${assetPathPrefix}/illustrations/illus-13.webp`}
            />
            <div className="p-1.5">
              <p className="font-['Inter:Regular'] text-[5.5px] font-semibold text-[#121416]">
                Kaza, Spiti
              </p>
              <p className="font-['Inter:Regular'] text-[4.5px] text-[#8a918b]">4h 20m · 1 stop</p>
            </div>
          </div>

          <div className="mt-2 space-y-1">
            {[
              ["Trending", "8 places"],
              ["Weekend", "12 places"],
            ].map(([label, count]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-[7px] bg-white px-1.5 py-1 ring-1 ring-[#edf0e9]"
              >
                <span className="flex items-center gap-1 font-['Inter:Regular'] text-[4.8px] text-[#5f6761]">
                  <span className="size-1 rounded-full bg-[#3954ff]" />
                  {label}
                </span>
                <span className="font-['Inter:Regular'] text-[4.2px] text-[#a0a7a0]">{count}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto rounded-[8px] bg-[#eef2ff] p-1.5">
            <p className="font-['Inter:Regular'] text-[4.2px] tracking-[0.12em] text-[#3954ff] uppercase">
              AI itinerary
            </p>
            <p className="mt-0.5 font-['Inter:Regular'] text-[4.8px] text-[#5c6680]">
              Draft ready to refine
            </p>
          </div>
        </div>
      </div>

      {/* Middle screen — destination search */}
      <div
        className="absolute top-[24px] left-[42px] h-[326px] w-[154px] rotate-[1.5deg] rounded-[30px] bg-white p-[7px] shadow-[0_30px_66px_-24px_rgba(10,36,84,0.5)] ring-1 ring-black/5"
      >
        <div className="flex h-full flex-col overflow-hidden rounded-[24px] bg-[#f8f9f5]">
          <div className="flex items-center gap-1.5 px-2.5 pt-2.5">
            <span className="size-[18px] shrink-0 overflow-hidden rounded-full bg-[#e8dcc8]">
              <img
                alt=""
                className="size-full object-cover"
                loading="lazy"
                src={`${assetPathPrefix}/illustrations/illus-12.webp`}
              />
            </span>
            <div>
              <p className="font-['Inter:Regular'] text-[4.5px] leading-[1.2] text-[#8a918b]">
                Good to see you
              </p>
              <p className="font-['Inter:Regular'] text-[7px] font-semibold tracking-[-0.02em] text-[#121416]">
                Hello, Vinay
              </p>
            </div>
            <span className="ml-auto size-1.5 rounded-full bg-[#3954ff]" />
          </div>

          <div className="mx-2.5 mt-2 flex items-center gap-1 rounded-full bg-white px-2 py-1.5 ring-1 ring-[#e7eae3]">
            <svg fill="none" height="5" viewBox="0 0 8 8" width="5">
              <circle cx="3.5" cy="3.5" r="2.5" stroke="#8a918b" strokeWidth="0.8" />
              <path d="M5.5 5.5 7 7" stroke="#8a918b" strokeLinecap="round" strokeWidth="0.8" />
            </svg>
            <span className="font-['Inter:Regular'] text-[5px] text-[#8a918b]">Destination</span>
            <span className="ml-auto grid size-[11px] place-items-center rounded-full bg-[#3954ff]">
              <span className="font-['Inter:Regular'] text-[5px] text-white">→</span>
            </span>
          </div>

          <p className="mt-2.5 px-2.5 font-['Inter:Regular'] text-[8px] tracking-[-0.03em] text-[#121416]">
            Continue planning
          </p>

          <div className="mx-2.5 mt-1.5 overflow-hidden rounded-[10px] bg-white ring-1 ring-[#e7eae3]">
            <img
              alt=""
              className="h-[62px] w-full object-cover"
              loading="lazy"
              src={`${assetPathPrefix}/illustrations/illus-04.webp`}
            />
            <div className="p-1.5">
              <div className="flex items-center justify-between">
                <p className="font-['Inter:Regular'] text-[5.5px] font-semibold text-[#121416]">
                  Manali
                </p>
                <span className="rounded-full bg-[#eef2ff] px-1 py-0.5 font-['Inter:Regular'] text-[3.8px] text-[#3954ff]">
                  SAFE
                </span>
              </div>
              <p className="mt-0.5 font-['Inter:Regular'] text-[4.5px] text-[#8a918b]">
                2h 10m · mountain corridor
              </p>
            </div>
          </div>

          <div className="mx-2.5 mt-1.5 flex gap-1">
            {["Stay", "Food", "Route"].map((tag) => (
              <span
                key={tag}
                className="flex-1 rounded-[6px] bg-white py-1 text-center font-['Inter:Regular'] text-[4.2px] text-[#5f6761] ring-1 ring-[#e7eae3]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-auto rounded-t-[14px] bg-white px-2.5 py-2 ring-1 ring-[#e7eae3]">
            <div className="flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-[#3954ff]" />
              <p className="font-['Inter:Regular'] text-[5px] font-semibold text-[#121416]">
                AI has 3 new ideas
              </p>
            </div>
            <p className="mt-0.5 font-['Inter:Regular'] text-[4.2px] text-[#8a918b]">
              Based on your travel pace
            </p>
          </div>
        </div>
      </div>

      {/* Front screen — explore + itinerary image */}
      <div
        className="absolute top-0 left-[100px] h-[380px] w-[210px] rounded-[34px] bg-white p-[7px] shadow-[0_34px_74px_-24px_rgba(10,36,84,0.55)] ring-1 ring-black/5"
      >
        <div className="flex h-full flex-col overflow-hidden rounded-[28px] bg-[#f5f6f1]">
          <div className="flex items-center gap-2 px-3 pt-8">
            <span className="size-[19px] shrink-0 overflow-hidden rounded-full bg-[#e8dcc8]">
              <img
                alt=""
                className="size-full object-cover"
                loading="lazy"
                src={`${assetPathPrefix}/illustrations/illus-06.webp`}
              />
            </span>
            <div>
              <p className="font-['Inter:Regular'] text-[4.5px] leading-[1.2] tracking-[0.1em] text-[#8a918b] uppercase">
                Good to see you
              </p>
              <p className="font-['Inter:Regular'] text-[8px] font-semibold tracking-[-0.02em] text-[#121416]">
                Hello, Vinay
              </p>
            </div>
            <span className="ml-auto size-2 rounded-full bg-[#3954ff] ring-2 ring-white/60" />
          </div>

          <div className="mx-3 mt-5 flex items-center gap-1.5 rounded-full bg-white px-2 py-1.5 ring-1 ring-[#e7eae3]">
            <svg fill="none" height="6" viewBox="0 0 8 8" width="6">
              <circle cx="3.5" cy="3.5" r="2.5" stroke="#8a918b" strokeWidth="0.8" />
              <path d="M5.5 5.5 7 7" stroke="#8a918b" strokeLinecap="round" strokeWidth="0.8" />
            </svg>
            <span className="font-['Inter:Regular'] text-[5.5px] text-[#8a918b]">Destination</span>
            <span className="ml-auto size-[13px] rounded-full bg-[#3954ff]" />
          </div>

          <p className="mt-8 px-3 font-['Instrument_Sans:Regular'] text-[20px] leading-[0.94] tracking-[-0.05em] text-[#d4d8d0]">
            Explore
            <br />
            Amsterdam
          </p>

          <div className="relative mx-2.5 mt-0.5 h-[90px] overflow-hidden rounded-[16px] bg-[#dfe3db]">
            <img
              alt=""
              className="absolute inset-0 size-full object-cover"
              loading="lazy"
              src={`${assetPathPrefix}/illustrations/illus-01.webp`}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#101d2c]/35" />
            <span className="absolute top-2 left-2 rounded-full bg-white/95 px-1.5 py-0.5 font-['Inter:Regular'] text-[4.5px] tracking-[0.1em] text-[#4d5660] uppercase">
              3 day route
            </span>
          </div>

          <div className="mx-2.5 mt-0.5 flex items-center justify-between rounded-[10px] bg-[#3954ff] px-2.5 py-2 text-white">
            <span className="font-['Inter:Regular'] text-[5.5px] tracking-[0.04em]">
              Build my itinerary
            </span>
            <span className="font-['Inter:Regular'] text-[6px]">→</span>
          </div>

          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#121416]/15" />
        </div>
      </div>
    </div>
  );
}

function HeroBio() {
  return (
    <div className="flex flex-col">
      <p className="font-['DM_Mono:Regular'] text-[9.92px] leading-[14.88px] tracking-[0.7936px] whitespace-nowrap text-[#293ed2] uppercase">
        Research / IA / Interaction / AI
      </p>
      <p
        className="max-w-[400px] pt-[24px] font-['Instrument_Sans:Regular'] text-[18.432px] leading-[26.726px] text-[#5f6761]"
        style={{ fontVariationSettings: '"wdth" 100' }}
      >
        I’m an early-career product designer with a computer science background. I turn research
        into clear systems and interactions.
      </p>
      <div className="pt-[61.44px]">
        <PillButton href="#work" icon={imgIcon2} iconRaw="down-right" label="See selected work" />
      </div>
      <div className="mt-[107.52px] flex items-center justify-between border-t-[0.8px] border-[#d8ddd5] pt-[12.8px] font-['DM_Mono:Regular'] text-[9.92px] leading-[14.88px] tracking-[0.7936px] uppercase">
        <span className="text-[#5f6761]">Based in</span>
        <span className="text-[#121416]">Hyderabad, India</span>
      </div>
    </div>
  );
}

// Hero background waves (the four Figma curves from the original 19b43.svg asset).
// Each curve ripples by morphing linearly through 8 phase-shifted copies of itself; frame 0 and the last
// frame are the exact Figma shape, so the loop is seamless and the static frame matches the design.
const heroWaves = [
  {
    stroke: "#3954FF",
    opacity: 0.44,
    strokeWidth: 3.10097,
    duration: 11,
    frames: [
      "M1.55 330.00C238.39 222.86 350.58 222.86 531.32 308.57C712.07 394.29 855.41 480.00 1061.09 334.29C1266.77 188.57 1372.72 141.43 1646.95 252.86",
      "M1.55 341.28C238.39 224.48 350.58 218.56 531.32 297.39C712.07 382.88 855.41 473.39 1061.09 338.27C1266.77 200.12 1372.72 153.58 1646.95 255.80",
      "M1.55 345.89C238.39 217.05 350.58 207.41 531.32 285.95C712.07 377.96 855.41 476.00 1061.09 349.27C1266.77 211.16 1372.72 161.08 1646.95 249.47",
      "M1.55 341.13C238.39 204.91 350.58 195.95 531.32 280.96C712.07 382.42 855.41 486.31 1061.09 360.85C1266.77 215.23 1372.72 159.53 1646.95 237.58",
      "M1.55 329.78C238.39 195.18 350.58 190.88 531.32 285.33C712.07 393.63 855.41 498.28 1061.09 366.23C1266.77 209.93 1372.72 149.85 1646.95 227.10",
      "M1.55 318.50C238.39 193.55 350.58 195.17 531.32 296.52C712.07 405.04 855.41 504.89 1061.09 362.24C1266.77 198.37 1372.72 137.70 1646.95 224.16",
      "M1.55 313.89C238.39 200.99 350.58 206.32 531.32 307.95C712.07 409.95 855.41 502.27 1061.09 351.24C1266.77 187.33 1372.72 130.20 1646.95 230.48",
      "M1.55 318.65C238.39 213.12 350.58 217.79 531.32 312.95C712.07 405.50 855.41 491.96 1061.09 339.66C1266.77 183.27 1372.72 131.75 1646.95 242.37",
      "M1.55 330.00C238.39 222.86 350.58 222.86 531.32 308.57C712.07 394.29 855.41 480.00 1061.09 334.29C1266.77 188.57 1372.72 141.43 1646.95 252.86",
    ],
  },
  {
    stroke: "#3954FF",
    opacity: 0.26,
    strokeWidth: 1.86058,
    duration: 13,
    frames: [
      "M1.55 368.57C238.39 261.43 369.27 265.71 550.02 351.43C730.76 437.14 855.41 522.86 1098.49 368.57C1341.56 214.29 1372.72 175.71 1646.95 291.43",
      "M1.55 367.00C238.39 250.17 369.27 253.64 550.02 344.43C730.76 439.38 855.41 531.02 1098.49 380.51C1341.56 217.68 1372.72 177.48 1646.95 280.76",
      "M1.55 357.30C238.39 238.80 369.27 246.57 550.02 346.58C730.76 449.47 855.41 543.25 1098.49 387.03C1341.56 211.76 1372.72 170.15 1646.95 268.97",
      "M1.55 345.16C238.39 233.99 369.27 248.64 550.02 356.62C730.76 461.51 855.41 552.38 1098.49 384.30C1341.56 200.00 1372.72 158.04 1646.95 262.95",
      "M1.55 337.68C238.39 238.55 369.27 258.64 550.02 368.68C730.76 468.44 855.41 553.06 1098.49 373.93C1341.56 189.28 1372.72 148.22 1646.95 266.25",
      "M1.55 339.25C238.39 249.81 369.27 270.71 550.02 375.68C730.76 466.21 855.41 544.89 1098.49 361.99C1341.56 185.88 1372.72 146.46 1646.95 276.91",
      "M1.55 348.95C238.39 261.17 369.27 277.78 550.02 373.53C730.76 456.12 855.41 532.67 1098.49 355.48C1341.56 191.80 1372.72 153.78 1646.95 288.71",
      "M1.55 361.09C238.39 265.99 369.27 275.71 550.02 363.48C730.76 444.08 855.41 523.54 1098.49 358.20C1341.56 203.57 1372.72 165.90 1646.95 294.72",
      "M1.55 368.57C238.39 261.43 369.27 265.71 550.02 351.43C730.76 437.14 855.41 522.86 1098.49 368.57C1341.56 214.29 1372.72 175.71 1646.95 291.43",
    ],
  },
  {
    stroke: "#3954FF",
    opacity: 0.18,
    strokeWidth: 1.86058,
    duration: 15,
    frames: [
      "M1.55 407.14C232.16 300.00 387.97 304.29 568.72 390.00C749.46 475.71 874.11 561.43 1135.88 402.86C1397.65 244.29 1385.18 210.00 1646.95 330.00",
      "M1.55 395.02C232.16 292.09 387.97 304.05 568.72 398.55C749.46 487.96 874.11 571.93 1135.88 401.42C1397.65 232.61 1385.18 198.54 1646.95 321.35",
      "M1.55 385.22C232.16 293.11 387.97 312.54 568.72 410.80C749.46 496.67 874.11 574.89 1135.88 391.81C1397.65 221.74 1385.18 187.38 1646.95 321.37",
      "M1.55 383.49C232.16 302.46 387.97 324.79 568.72 419.56C749.46 496.73 874.11 568.59 1135.88 379.65C1397.65 218.06 1385.18 183.06 1646.95 330.04",
      "M1.55 390.83C232.16 314.66 387.97 333.61 568.72 419.71C749.46 488.12 874.11 556.70 1135.88 372.06C1397.65 223.70 1385.18 188.11 1646.95 342.29",
      "M1.55 402.96C232.16 322.57 387.97 333.84 568.72 411.16C749.46 475.88 874.11 546.21 1135.88 373.50C1397.65 235.38 1385.18 199.57 1646.95 350.93",
      "M1.55 412.75C232.16 321.55 387.97 325.35 568.72 398.92C749.46 467.17 874.11 543.24 1135.88 383.11C1397.65 246.25 1385.18 210.73 1646.95 350.92",
      "M1.55 414.49C232.16 312.20 387.97 313.11 568.72 390.15C749.46 467.10 874.11 549.55 1135.88 395.27C1397.65 249.94 1385.18 215.05 1646.95 342.25",
      "M1.55 407.14C232.16 300.00 387.97 304.29 568.72 390.00C749.46 475.71 874.11 561.43 1135.88 402.86C1397.65 244.29 1385.18 210.00 1646.95 330.00",
    ],
  },
  {
    stroke: "#121416",
    opacity: 0.24,
    strokeWidth: 1.86058,
    duration: 9.5,
    frames: [
      "M1.55 282.86C232.16 175.71 338.11 175.71 512.62 261.43C687.13 347.14 836.72 437.14 1023.69 291.43C1210.67 145.71 1360.25 107.14 1646.95 214.29",
      "M1.55 288.42C232.16 169.42 338.11 165.38 512.62 249.42C687.13 340.15 836.72 437.73 1023.69 300.77C1210.67 157.88 1360.25 115.92 1646.95 208.88",
      "M1.55 284.63C232.16 157.55 338.11 153.43 512.62 242.64C687.13 342.31 836.72 446.79 1023.69 312.97C1210.67 165.48 1360.25 116.09 1646.95 197.28",
      "M1.55 273.72C232.16 147.04 338.11 146.85 512.62 245.05C687.13 352.36 836.72 459.02 1023.69 320.89C1210.67 164.06 1360.25 107.55 1646.95 186.30",
      "M1.55 262.08C232.16 144.06 338.11 149.51 512.62 255.24C687.13 364.42 836.72 467.26 1023.69 319.89C1210.67 154.45 1360.25 95.30 1646.95 182.35",
      "M1.55 256.52C232.16 150.35 338.11 159.84 512.62 267.25C687.13 371.41 836.72 466.67 1023.69 310.55C1210.67 142.29 1360.25 86.53 1646.95 187.76",
      "M1.55 260.30C232.16 162.23 338.11 171.79 512.62 274.03C687.13 369.25 836.72 457.61 1023.69 298.35C1210.67 134.69 1360.25 86.36 1646.95 199.36",
      "M1.55 271.21C232.16 172.73 338.11 178.37 512.62 271.62C687.13 359.20 836.72 445.38 1023.69 290.43C1210.67 136.11 1360.25 94.90 1646.95 210.34",
      "M1.55 282.86C232.16 175.71 338.11 175.71 512.62 261.43C687.13 347.14 836.72 437.14 1023.69 291.43C1210.67 145.71 1360.25 107.14 1646.95 214.29",
    ],
  },
];

function HeroWaves() {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(query.matches);
    const onChange = () => setReduceMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <svg
      className="block size-full overflow-visible"
      fill="none"
      preserveAspectRatio="none"
      viewBox="0 0 1648.5 600"
    >
      {heroWaves.map((wave, index) => (
        <path
          key={index}
          d={wave.frames[0]}
          opacity={wave.opacity}
          stroke={wave.stroke}
          strokeLinecap="round"
          strokeWidth={wave.strokeWidth}
        >
          {!reduceMotion && (
            <animate
              attributeName="d"
              dur={`${wave.duration}s`}
              repeatCount="indefinite"
              values={wave.frames.join("; ")}
            />
          )}
        </path>
      ))}
    </svg>
  );
}
