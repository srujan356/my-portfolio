import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import type { LayoutContext } from '../components/SiteLayout';
import { Arrow, PillButton, SectionHeader, stagger } from '../components/ui';
import { useReveal } from '../hooks/useReveal';

const assetPathPrefix = '/assets';
const imgSafeNavHero = `${assetPathPrefix}/safenav-hero-reference.png`;
const imgArrowDark = `${assetPathPrefix}/b790a.svg`; // up-right, dark
const imgArrowWhite = `${assetPathPrefix}/8bd08.svg`; // down-right, white
const imgArrowList = `${assetPathPrefix}/dda2c.svg`; // down-right, dark
const illustration = (n: number) => `${assetPathPrefix}/illustrations/illus-${String(n).padStart(2, '0')}.webp`;

const meta = [
  { label: 'Role', value: 'Product design / UX research' },
  { label: 'Timeline', value: 'Jul 2025 – Jan 2026' },
  { label: 'Scope', value: '40+ high-fidelity screens' },
  { label: 'Testing', value: '2 rounds / 6 edge cases resolved' },
  { label: 'Tools', value: 'Figma / FigJam' },
];

const problems = [
  {
    title: 'Scattered signals',
    body: 'Reviews, maps, news, and chats each hold part of the safety picture. Travelers piece it together by hand.',
  },
  {
    title: 'Plans break in motion',
    body: 'When one stop runs late, the rest of a multi-stop day has to be rebuilt.',
  },
  {
    title: 'Confidence drops at the edges',
    body: 'Late arrivals, unfamiliar streets, and transit gaps need guidance most—but tools say the least.',
  },
];

const methods = [
  { name: 'Competitive analysis', body: 'Mapped how navigation, review, and safety apps divide the trip—and where handoffs fail.' },
  { name: 'User interviews', body: 'Spoke with solo travelers, students, and night-shift commuters about moments of hesitation.' },
  { name: 'Scenario framing', body: 'Turned stories into scenarios: arriving after dark, a closed venue, a missed tram.' },
  { name: 'Journey mapping', body: 'Mapped decisions across a full day to find where uncertainty peaks.' },
];

const loop = [
  {
    key: 'Explore',
    question: 'What is possible?',
    focus: 'Places, time, movement',
    body: 'Show options without overwhelming the map: hours, travel time, and changing conditions.',
    image: illustration(4),
    alt: 'Traveler walking across a city map with route pins',
  },
  {
    key: 'Contextualize',
    question: 'What changes the decision?',
    focus: 'Safety signals + constraints',
    body: 'Layer lighting, crowds, transit, and reports as context travelers can weigh.',
    image: illustration(19),
    alt: 'Figure with a lantern on a forest path',
  },
  {
    key: 'Plan',
    question: 'What can fit?',
    focus: 'Stops, routes, commitments',
    body: 'Build a multi-stop day with buffers and fallbacks, so it can bend.',
    image: illustration(16),
    alt: 'Paper-cut mountains, winding road and compass',
  },
  {
    key: 'Navigate',
    question: 'What now?',
    focus: 'The next safe move',
    body: 'Show one clear next step. The loop restarts when something changes.',
    image: illustration(1),
    alt: 'Traveler at a crossroads of branching paths',
  },
];

const decisions = [
  {
    title: 'Safety as context, not a score',
    body: 'Early concepts used one score. Testers distrusted it, so signals became specific, readable context.',
  },
  {
    title: 'Plan for the plan breaking',
    body: 'Every stop carries a buffer and fallback. A delay reshapes the day instead of ending it.',
  },
  {
    title: 'One next move at a time',
    body: 'Navigation shows the next safe step, keeping attention on the street.',
  },
];

const edgeCases: { title: string; fix: string }[] = [
  { title: 'Overlapping time slots', fix: 'Flag the conflict and suggest reordering or splitting the slot.' },
  { title: 'Transport coordination gap', fix: 'Detect unreachable segments and propose an alternate route or sequence.' },
  { title: 'Tourist scam exposure', fix: 'Show segment-level scam warnings and verified providers.' },
  { title: 'Time-based safety risk', fix: 'Flag unsafe place/time windows and suggest safer alternatives.' },
  { title: 'Budget miscalculation', fix: 'Show upfront costs by segment to prevent surprises.' },
  { title: 'Itinerary complexity overload', fix: 'Cluster destinations and group stops to keep plans manageable.' },
];

// SafeNav case study: research-led product narrative and interactive artifacts.
export default function SafeNavCase() {
  const { openModal } = useOutletContext<LayoutContext>();
  const [stage, setStage] = useState(0);
  const [stageDir, setStageDir] = useState(1);
  const active = loop[stage];
  const [viewportHeight, setViewportHeight] = useState(() => (typeof window === "undefined" ? 800 : window.innerHeight));
  const [heroProgress, setHeroProgress] = useState(0);

  useReveal();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setViewportHeight(window.innerHeight);
        setHeroProgress(Math.min(1, Math.max(0, window.scrollY / Math.max(420, window.innerHeight * 0.72))));
      });
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const compactHeroHeight = Math.max(520, Math.min(571, Math.round(viewportHeight * 0.72)));
  const heroHeight = Math.round(viewportHeight - (viewportHeight - compactHeroHeight) * heroProgress);

  return (
    <main className="w-full">
      {/* ---------- Case hero ---------- */}
      <section className="relative w-full overflow-hidden bg-[#111315]" data-nav-theme="dark">
        <div
          aria-label="SafeNav case study hero: a traveler standing in a doorway above a landscape at sunset"
          className="relative hidden w-full bg-cover bg-center bg-no-repeat md:block"
          role="img"
          style={{
            backgroundImage: 'url(' + imgSafeNavHero + ')',
            backgroundPosition: 'center ' + (30 + heroProgress * 20) + '%',
            height: heroHeight + 'px',
          }}
        >
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#111315]/15 via-transparent to-[#111315]/15" />
          <Link
            aria-label="Back to home"
            className="absolute top-16 left-[clamp(24px,3.6vw,52px)] z-10 inline-flex items-center transition-opacity hover:opacity-70"
            to={{ pathname: '/', hash: '#top' }}
          >
            <Arrow className="-scale-x-100 brightness-0 invert" raw="right" size={22} src={`${assetPathPrefix}/2f239.svg`} />
          </Link>

          <div className="absolute top-[22%] left-[clamp(24px,3.6vw,52px)] z-10">
            <p className="type-eyebrow flex items-center gap-3 text-[#3954ff]">
              <span aria-hidden="true" className="h-px w-8 bg-current opacity-70" />
              <span>Product design / UX research</span>
            </p>
            <h1 className="type-display-xl mt-6 max-w-[820px] text-white">
              <span className="block">SafeNav</span>
              <span className="block text-[#3954ff]">Safe travel is a</span>
              <span className="block text-[#3954ff]">decision loop.</span>
            </h1>
          </div>

          <p className="type-lead absolute top-[22%] right-[clamp(24px,6.9vw,100px)] z-10 max-w-[420px] text-white">
            A travel planning system that brings safety context, multi-stop coordination, and real-time decisions together.
          </p>
        </div>

        <div
          className="relative isolate flex items-end overflow-hidden bg-cover bg-center px-6 pt-14 pb-20 md:hidden"
          style={{ backgroundImage: 'url(' + imgSafeNavHero + ')', height: heroHeight + 'px' }}
        >
          <div aria-hidden="true" className="absolute inset-0 z-0 bg-gradient-to-b from-[#111315]/35 via-[#111315]/35 to-[#111315]/95" />
          <div className="relative z-10 w-full text-white" data-reveal>
            <div className="type-meta mb-16 flex items-center justify-between text-white/75">
              <Link className="inline-flex min-h-11 items-center gap-3" to={{ pathname: '/', hash: '#top' }}>
                <Arrow className="-scale-x-100 brightness-0 invert" raw="right" size={15} src={`${assetPathPrefix}/2f239.svg`} />
                <span>Home</span>
              </Link>
              <span>Case study</span>
            </div>
            <p className="type-eyebrow flex items-center gap-3 text-[#9cacff]">
              <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
              <span>Product design / UX research</span>
            </p>
            <h1 className="type-display-xl mt-6 max-w-[680px] text-white">
              SafeNav
              <span className="block text-[#4d63ff]">Safe travel is a decision loop.</span>
            </h1>
            <p className="type-lead mt-8 max-w-[420px] text-white/80">
              A travel planning system that brings safety context, multi-stop coordination, and real-time decisions together.
            </p>
          </div>
        </div>

        {/* The ambient dot field may start once this white block reaches the top. */}
        <div aria-hidden="true" data-dot-grid-start />

        <dl
          className="relative z-10 -mt-px grid grid-cols-2 gap-x-6 gap-y-6 rounded-t-[24px] bg-white px-6 py-8 md:grid-cols-3 md:px-[52.224px] md:py-10 lg:grid-cols-5 lg:px-[clamp(68px,6.77vw,104px)]"
        >
          {meta.map((item) => (
            <div key={item.label}>
              <dt className="type-meta text-[#5f6761]">{item.label}</dt>
              <dd className="type-body mt-2 text-[#121416]">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- Overview ---------- */}
      <section className="w-full border-t-[0.8px] border-[#d8ddd5] px-6 py-20 md:px-[52.224px] md:py-[140px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-20" data-reveal>
          <p className="reveal-fade type-eyebrow flex items-center gap-3 self-start text-[#293ed2] lg:sticky lg:top-[110px]">
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
            <span>Overview</span>
          </p>
          <div className="max-w-[980px]">
            <p className="reveal-fade type-statement text-[#121416]">
              Travel planning coordinates <span className="text-[#3954ff]">destinations, transport, stays, activities, and safety.</span> As options
              multiply, decisions multiply too. SafeNav turns the trip into a series of smaller decisions.
            </p>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
              <p className="reveal-fade type-body max-w-[640px] flex-1 basis-[420px] text-[#5f6761]" style={stagger(2)}>
                Most platforms stop at recommendations or bookings. SafeNav keeps logistics, timing, routes, and safety in one place. Over six months,
                I led the research, information architecture, and interaction design.
              </p>
              <div className="reveal-fade shrink-0" style={stagger(3)}>
                <PillButton
                  href="https://www.behance.net/gallery/251513591/Safenav_Case-study?platform=direct"
                  icon={imgArrowWhite}
                  iconRaw="down-right"
                  label="View case study"
                  rel="noopener noreferrer"
                  target="_blank"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- The problem ---------- */}
      <section className="w-full px-6 py-20 md:px-[52.224px] md:py-[140px]">
        <SectionHeader
          intro="People had information. They lacked a way to connect it while moving."
          label="The problem"
          lines={['Safety lives in', 'too many tabs.']}
        />
        <div className="mt-14 grid grid-cols-1 gap-px bg-[#d8ddd5] md:grid-cols-3 lg:mt-[92px]" data-reveal>
          {problems.map((item, idx) => (
            <article key={item.title} className="reveal-fade group bg-white p-7 lg:p-10" style={stagger(idx)}>
              <span className="type-meta text-[#293ed2]">0{idx + 1}</span>
              <h3 className="type-h4 mt-10 text-[#121416] transition-colors duration-500 group-hover:text-[#3954ff] lg:mt-16">{item.title}</h3>
              <p className="type-body mt-4 text-[#5f6761]">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- Decision loop (interactive) ---------- */}
      <section className="w-full bg-[#e9ece6] px-6 py-14 md:px-[52.224px] md:py-[90px]">
        <SectionHeader
          intro="A framework for the product. Each stage answers one question."
          label="Framework"
          lines={['Four questions', 'every trip asks.']}
        />

        <div className="relative z-[31] mt-10 lg:mt-[56px]" data-reveal>
          <div
            aria-label="Decision loop stages"
            className="reveal-fade grid grid-cols-2 gap-px overflow-hidden rounded-t-[24px] bg-[#c6ccc4] sm:grid-cols-4"
            role="tablist"
          >
            {loop.map((item, idx) => (
              <button
                key={item.key}
                aria-controls="stage-panel"
                aria-selected={stage === idx}
                className={`group flex cursor-pointer flex-col items-start gap-4 p-4 text-left transition-[background-color,color,transform,box-shadow] duration-500 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-12px_rgba(17,19,21,0.45)] lg:p-5 ${
                  stage === idx ? 'bg-[#3954ff] text-white' : 'bg-[#e9ece6] text-[#121416] hover:bg-[#dfe3dc]'
                }`}
                id={`stage-tab-${idx}`}
                onClick={() => {
                  setStageDir(idx > stage ? 1 : -1);
                  setStage(idx);
                }}
                onKeyDown={(event) => {
                  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
                  const jump =
                    event.key === 'Home' ? 0 : event.key === 'End' ? loop.length - 1 : -1;
                  if (!step && jump < 0) return;
                  event.preventDefault();
                  const next = jump >= 0 ? jump : (idx + step + loop.length) % loop.length;
                  setStageDir(next > idx ? 1 : -1);
                  setStage(next);
                  document.getElementById(`stage-tab-${next}`)?.focus();
                }}
                role="tab"
                tabIndex={stage === idx ? 0 : -1}
                type="button"
              >
                <span className={`type-meta transition-colors duration-500 ease-out ${stage === idx ? 'text-[#dfe4ff]' : 'text-[#293ed2]'}`}>0{idx + 1}</span>
                <span className="type-h4 transition-transform duration-500 ease-out group-hover:translate-x-1">{item.key}</span>
              </button>
            ))}
          </div>

          <div
            key={active.key}
            aria-labelledby={`stage-tab-${stage}`}
            className="grid grid-cols-1 gap-6 rounded-b-[24px] bg-[#ffffff] p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.42fr)] lg:gap-10 lg:p-9"
            id="stage-panel"
            role="tabpanel"
            tabIndex={0}
          >
            <div className="stage-slide flex flex-col justify-between gap-6" style={{ '--stage-dir': stageDir } as React.CSSProperties}>
              <div>
                <p className="type-eyebrow text-[#293ed2]">{active.focus}</p>
                <h3 className="type-display mt-4 text-[#121416]">{active.question}</h3>
              </div>
              <p className="type-lead max-w-[560px] text-[#5f6761]">{active.body}</p>
            </div>
            <div className="stage-slide hero-fragment overflow-hidden rounded-[24px]" style={{ '--stage-dir': stageDir, animationDelay: '120ms' } as React.CSSProperties}>
              <img alt={active.alt} className="aspect-[4/5] w-full object-cover" src={active.image} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Interface ---------- */}
      <section className="relative w-full overflow-hidden bg-[#111315] px-6 py-20 text-white md:px-[52.224px] md:py-[140px]" data-nav-theme="dark">
        {/* Reference-inspired orbital arcs: quieter and more open than the old sound-wave treatment. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
          <svg className="wave-drift absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1440 631">
            <g stroke="#2f45b4" strokeLinecap="round">
              <path d="M-8 286 C86 124 246 94 456 72 C724 44 950 46 1098 -92" opacity="0.42" strokeWidth="2.2" />
              <path d="M-8 330 C120 126 332 150 590 124 C866 98 1030 24 1164 -112" opacity="0.24" strokeWidth="1.35" />
              <path d="M-12 400 C126 174 336 190 626 156 C928 120 1100 31 1240 -126" opacity="0.55" strokeWidth="4.1" />
              <path d="M-10 448 C82 222 278 184 548 163 C854 139 1112 72 1298 -120" opacity="0.26" strokeWidth="1.6" />
              <path d="M-7 542 C24 310 150 224 384 186 C724 130 1020 106 1276 -78" opacity="0.74" strokeWidth="4.25" />
            </g>
          </svg>
        </div>

        <div className="relative min-h-[480px] md:min-h-[351px]" data-reveal>
          <div className="max-w-[820px]">
            <p className="reveal-fade type-eyebrow flex items-center gap-3 text-[#8b9aff]">
              <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
              <span>Interface</span>
            </p>
            <h2 className="mt-6 text-balance type-display text-white">
              <span className="reveal-line">
                <span style={stagger(1)}>Calm screens for</span>
              </span>
              <span className="reveal-line">
                <span className="text-[#3954ff]" style={stagger(2)}>
                  tense moments.
                </span>
              </span>
            </h2>
          </div>

          <p className="reveal-fade type-lead relative mt-8 max-w-[360px] text-[#9aa09b] md:absolute md:top-0 md:right-0 md:mt-0" style={stagger(3)}>
            Three moments: choosing, planning, and moving.
          </p>

          <div className="reveal-fade absolute bottom-0 left-0" style={stagger(4)}>
            <PillButton
              href="https://www.figma.com/design/I1n1AZakz6vPrgoSyPwynT/Untitled?node-id=0-1&t=hJDu8lhKQI8XKnOv-1"
              icon={imgArrowWhite}
              iconRaw="down-right"
              label="View screens"
              rel="noopener noreferrer"
              target="_blank"
            />
          </div>
        </div>
      </section>

      {/* ---------- Key decisions ---------- */}
      <section className="w-full px-6 py-20 md:px-[52.224px] md:py-[140px]">
        <SectionHeader
          intro="Each came from watching a test session go sideways."
          label="Decisions"
          lines={['Choices that', 'shaped the product.']}
        />
        <ol className="mt-14 border-t-[0.8px] border-[#d8ddd5] lg:mt-[92px]" data-reveal>
          {decisions.map((d, idx) => (
            <li
              key={d.title}
              className="reveal-fade group grid grid-cols-[44px_1fr] items-start gap-4 border-b-[0.8px] border-[#d8ddd5] py-[30px] sm:grid-cols-[160px_1fr] lg:grid-cols-[294.35px_1fr]"
              style={stagger(idx)}
            >
              <span className="type-meta pt-2 text-[#293ed2]">0{idx + 1}</span>
              <div>
                <h3 className="type-h3 text-[#121416] transition-[color,transform] duration-500 ease-out group-hover:translate-x-2 group-hover:text-[#3954ff]">
                  {d.title}
                </h3>
                <p className="type-body mt-3 max-w-[600px] text-[#5f6761] transition-transform delay-75 duration-500 ease-out group-hover:translate-x-2">
                  {d.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Validation ---------- */}
      <section className="w-full px-6 py-20 md:px-[52.224px] md:py-[140px]">
        <SectionHeader
          intro="Scenario-based usability testing, built around the moments that go wrong rather than the happy path."
          label="Validation"
          lines={['Two rounds,', 'six edge cases.']}
        />
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-[92px] lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-20" data-reveal>
          <div className="reveal-fade flex flex-col gap-8">
            {[
              { round: 'Round', body: 'Mid-fidelity flows. Found that a single safety score eroded trust and that plans had no recovery path.' },
              { round: 'Round', body: 'High-fidelity prototype. Confirmed the context-first model and stress-tested six failure scenarios.' },
            ].map((r, idx) => (
              <div key={`${r.round}-${idx}`} className="border-t-[0.8px] border-[#d8ddd5] pt-5">
                <p className="type-eyebrow text-[#293ed2]">{r.round}</p>
                <p className="type-body mt-3 text-[#5f6761]">{r.body}</p>
              </div>
            ))}
            <div>
              <PillButton
                href="https://www.figma.com/proto/QEaa9XPKQSjlZ5oFycitcy/Travel-app--all-models--?node-id=2737-2448&viewport=-201%2C340%2C0.02&t=cBrhgAgAb5RFzCgJ-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=2737%3A2434&show-proto-sidebar=1&page-id=188%3A35"
                icon={imgArrowWhite}
                iconRaw="down-right"
                label="View prototype"
                rel="noopener noreferrer"
                target="_blank"
              />
            </div>
          </div>
          <div className="reveal-fade" style={stagger(1)}>
            <EdgeCaseWheel />
          </div>
        </div>
      </section>

      {/* ---------- Reflection ---------- */}
      <section className="w-full px-6 py-20 md:px-[52.224px] md:py-[140px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-20" data-reveal>
          <p className="reveal-fade type-eyebrow flex items-center gap-3 self-start text-[#293ed2]">
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
            <span>Reflection</span>
          </p>
          <div className="max-w-[980px]">
            <p className="reveal-fade type-statement text-[#121416]">
              SafeNav’s most useful feature is <span className="text-[#3954ff]">admitting plans change.</span> Designing for a trip gone wrong made
              every screen simpler.
            </p>
            <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {[
                'Frame the product around decisions; screens follow.',
                'Trust comes from showing reasons, not ratings.',
                'Test the edge first. The happy path tests itself.',
              ].map((t, idx) => (
                <li key={t} className="reveal-fade type-body border-t-[0.8px] border-[#d8ddd5] pt-4 text-[#5f6761]" style={stagger(idx + 2)}>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- iOS presentation ---------- */}
      <section className="w-full px-6 pb-20 md:px-[52.224px] md:pb-[140px]">
        <div className="reveal-fade mt-12" style={stagger(1)}>
          <PillButton
            href="https://www.behance.net/gallery/250703137/Safenav-A-context-aware-travel-itinerary-planner"
            icon={imgArrowWhite}
            iconRaw="down-right"
            label="iOS presentation"
            rel="noopener noreferrer"
            target="_blank"
          />
        </div>
      </section>
    </main>
  );
}

/* ---------------------------------------------------------------------------
   Coded phone mockups for the Interface section
   --------------------------------------------------------------------------- */

function PhoneScreen({ children, caption, index }: { children: React.ReactNode; caption: string; index: number }) {
  return (
    <figure className="reveal-fade flex w-full max-w-[300px] flex-col items-center" style={stagger(index)}>
      <div
        className="relative w-full transition-all duration-500 ease-out hover:-translate-y-5 hover:scale-[1.02]"
        style={{
          boxShadow:
            '0 1px 2px rgba(17,19,21,0.12), 0 6px 12px -2px rgba(17,19,21,0.18), 0 18px 32px -8px rgba(17,19,21,0.26), 0 36px 64px -16px rgba(17,19,21,0.32)',
        }}
      >
        <div className="relative aspect-[9/19] w-full bg-[#ffffff] text-[#121416]">
          {children}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/15" />
      </div>
      <figcaption className="type-meta mt-6 text-[#9aa09b]">{caption}</figcaption>
    </figure>
  );
}

function Chip({ children, tone = 'neutral' }: { children: string; tone?: 'neutral' | 'good' | 'warn' }) {
  const tones = {
    neutral: 'bg-[#e9ece6] text-[#5f6761]',
    good: 'bg-[#e6eaff] text-[#293ed2]',
    warn: 'bg-[#fff1e3] text-[#b25a12]',
  };
  return <span className={`rounded-full px-2 py-0.5 text-[9px] leading-[14px] tracking-[0.04em] uppercase ${tones[tone]} font-['DM_Mono:Regular']`}>{children}</span>;
}

function ExploreScreen() {
  const places = [
    { name: 'Riverside food market', time: '12 min walk', chips: [['Well lit', 'good'], ['Busy till 23:00', 'neutral']] },
    { name: 'Old town viewpoint', time: '9 min tram', chips: [['Quiet after 21:00', 'warn'], ['Transit 4 min', 'good']] },
    { name: 'Harbour jazz bar', time: '18 min walk', chips: [['Staffed entrance', 'good'], ['Open late', 'neutral']] },
  ] as const;
  return (
    <>
      <p className="type-meta text-[9px]! text-[#5f6761]">Tonight · near you</p>
      <p className="type-h4 mt-1 text-[22px]!">Where to next?</p>
      <div className="mt-3 flex gap-1.5">
        <Chip tone="good">After dark</Chip>
        <Chip>Walkable</Chip>
        <Chip>Open now</Chip>
      </div>
      <div className="mt-4 flex flex-col gap-2.5">
        {places.map((p) => (
          <div key={p.name} className="rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(17,19,21,0.06)]">
            <div className="flex items-start justify-between gap-2">
              <p className="type-small text-[13px]! leading-tight text-[#121416]">{p.name}</p>
              <span className="type-meta shrink-0 text-[8.5px]! text-[#5f6761]">{p.time}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {p.chips.map(([label, tone]) => (
                <Chip key={label} tone={tone}>
                  {label}
                </Chip>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-auto rounded-2xl bg-[#121416] px-4 py-3 text-center text-white">
        <span className="type-meta text-[9.5px]!">Add to tonight’s plan</span>
      </div>
    </>
  );
}

function PlanScreen() {
  const stops = [
    { time: '18:30', name: 'Riverside food market', note: '+15 min buffer' },
    { time: '20:15', name: 'Old town viewpoint', note: 'Fallback: Cathedral steps' },
    { time: '22:40', name: 'Harbour jazz bar', note: 'Staffed entrance' },
  ];
  return (
    <>
      <p className="type-meta text-[9px]! text-[#5f6761]">Saturday plan</p>
      <p className="type-h4 mt-1 text-[22px]!">3 stops · 4h 10m</p>
      <div className="relative mt-5 flex flex-col gap-4 pl-5">
        <span className="absolute top-2 bottom-2 left-[5px] w-px bg-[#c6ccc4]" />
        {stops.map((s, idx) => (
          <div key={s.name} className="relative">
            <span className={`absolute top-1.5 -left-5 size-[11px] rounded-full border-2 ${idx === 0 ? 'border-[#3954ff] bg-[#3954ff]' : 'border-[#3954ff] bg-[#ffffff]'}`} />
            <p className="type-meta text-[9px]! text-[#293ed2]">{s.time}</p>
            <p className="type-small text-[13px]! leading-tight">{s.name}</p>
            <p className="type-meta mt-0.5 text-[8.5px]! text-[#5f6761] normal-case!">{s.note}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-[#f3c89d] bg-[#fff6ec] p-3">
        <p className="type-meta text-[9px]! text-[#b25a12]">Heads up</p>
        <p className="type-small mt-1 text-[12px]! leading-snug text-[#5c3a14]">Last tram leaves 23:40. Leave the bar by 23:25 or take the night bus.</p>
      </div>
      <div className="mt-auto flex gap-2">
        <div className="flex-1 rounded-2xl bg-white px-3 py-3 text-center">
          <span className="type-meta text-[9px]!">Edit</span>
        </div>
        <div className="flex-[2] rounded-2xl bg-[#3954ff] px-3 py-3 text-center text-white">
          <span className="type-meta text-[9px]!">Start plan</span>
        </div>
      </div>
    </>
  );
}

function NavigateScreen() {
  return (
    <div className="-mx-4 -mt-12 -mb-4 flex h-[calc(100%+64px)] flex-col">
      <div className="relative flex-1 overflow-hidden bg-[#e3e7df]">
        <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 280 360">
          <g fill="#ffffff">
            <rect height="70" rx="6" width="110" x="-10" y="20" />
            <rect height="90" rx="6" width="120" x="120" y="10" />
            <rect height="110" rx="6" width="90" x="-10" y="120" />
            <rect height="80" rx="6" width="150" x="100" y="130" />
            <rect height="120" rx="6" width="120" x="-10" y="250" />
            <rect height="120" rx="6" width="150" x="130" y="240" />
          </g>
          <path d="M60 340 C 70 280, 110 260, 112 225 S 160 170, 205 112" fill="none" stroke="#3954ff" strokeLinecap="round" strokeWidth="6" />
          <path d="M60 340 C 70 280, 110 260, 112 225 S 160 170, 205 112" fill="none" stroke="#fff" strokeDasharray="2 10" strokeLinecap="round" strokeWidth="2" />
          <circle cx="112" cy="225" fill="#3954ff" r="9" />
          <circle cx="112" cy="225" fill="#fff" r="3.5" />
          <circle cx="205" cy="112" fill="#121416" r="6" />
        </svg>
        <div className="absolute top-12 left-4 rounded-full bg-white/90 px-3 py-1 shadow-sm">
          <Chip tone="good">Well-lit route</Chip>
        </div>
      </div>
      <div className="rounded-t-[26px] bg-white px-4 pt-4 pb-5 shadow-[0_-8px_24px_rgba(17,19,21,0.08)]">
        <p className="type-meta text-[9px]! text-[#293ed2]">Next safe move</p>
        <p className="type-h4 mt-1 text-[19px]! leading-tight">Turn right onto the main avenue</p>
        <p className="type-small mt-1 text-[12px]! text-[#5f6761]">200 m · busy and well lit · 3 min</p>
        <div className="mt-3 flex gap-2">
          <div className="flex-1 rounded-2xl bg-[#121416] px-3 py-2.5 text-center text-white">
            <span className="type-meta text-[9px]!">Share live route</span>
          </div>
          <div className="rounded-2xl bg-[#e9ece6] px-3 py-2.5 text-center">
            <span className="type-meta text-[9px]!">Options</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Edge-case wheel: a radial menu. Hovering (or tapping) the hub fans the six
   cases out around it; moving the pointer toward a direction selects the case
   that sits there, like flicking a finger toward it. The hub shows its fix.
   --------------------------------------------------------------------------- */

const WHEEL_RADIUS = 39; // % of the wheel size, from center to each case
const caseAngle = (i: number) => (i * 360) / edgeCases.length - 90; // start at 12 o'clock, clockwise

function EdgeCaseWheel() {
  const wheelRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const count = edgeCases.length;
  const current = edgeCases[active];

  // Pick the case in the direction of the pointer (ignored near the hub so the center stays calm).
  const steer = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * 0.16) return;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90; // 0 = up, clockwise
    setActive(((Math.round(deg / (360 / count)) % count) + count) % count);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        className={`edge-wheel relative aspect-square w-full max-w-[600px] select-none ${open ? 'is-open' : ''}`}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !open) return;
          event.preventDefault();
          setOpen(false);
          hubRef.current?.focus();
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => {
          // Keep the wheel open while a keyboard user is inside it.
          if (!wheelRef.current?.contains(document.activeElement)) setOpen(false);
        }}
        onPointerMove={(e) => open && e.pointerType === 'mouse' && steer(e.clientX, e.clientY)}
        ref={wheelRef}
      >
        {/* Guide ring + direction wedge */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100">
          <circle className="edge-wheel-ring" cx="50" cy="50" fill="none" r={WHEEL_RADIUS} stroke="#c6ccc4" strokeDasharray="0.6 1.6" strokeWidth="0.35" />
          <g className="edge-wheel-wedge" style={{ transform: `rotate(${(active * 360) / count}deg)` }}>
            <path
              d={sectorPath(50, 50, 19, 49, -90 - 180 / count, -90 + 180 / count)}
              fill="url(#edge-wedge-fill)"
            />
          </g>
          <defs>
            <radialGradient cx="50" cy="50" gradientUnits="userSpaceOnUse" id="edge-wedge-fill" r="49">
              <stop offset="0.35" stopColor="#3954ff" stopOpacity="0" />
              <stop offset="1" stopColor="#3954ff" stopOpacity="0.16" />
            </radialGradient>
          </defs>
        </svg>

        {/* Hub — first in the tab order so it can open the wheel */}
        <button
          aria-controls="edge-wheel-cases"
          aria-expanded={open}
          aria-label={open ? `Edge case ${active + 1}: ${current.title}` : 'Open the six edge cases'}
          className="edge-wheel-hub absolute top-1/2 left-1/2 z-20 flex aspect-square w-[36%] cursor-pointer flex-col items-center justify-center rounded-full p-[6%] text-center"
          onClick={() => (open ? setActive((active + 1) % count) : setOpen(true))}
          ref={hubRef}
          type="button"
        >
          {open ? (
            <span key={active} className="stage-in flex flex-col items-center">
              <span className="type-meta flex items-center gap-1.5 text-[10px]! text-[#8b9aff]">
                <span className="size-1.5 rounded-full bg-current" />
                Resolved
              </span>
              <span className="type-small mt-2 text-[12px]! leading-[1.35] text-white sm:text-[14px]!">{current.fix}</span>
            </span>
          ) : (
            <span className="flex flex-col items-center">
              <span className="type-h3 text-[clamp(40px,5vw,64px)]! leading-none! text-white">6</span>
              <span className="type-meta mt-2 text-[10px]! text-[#9aa09b]">Edge cases</span>
            </span>
          )}
        </button>

        {/* Cases */}
        <div aria-label="Six edge cases" id="edge-wheel-cases" role="group">
          {edgeCases.map((item, i) => {
            const a = (caseAngle(i) * Math.PI) / 180;
            const isActive = open && i === active;
            return (
              <button
                key={item.title}
                aria-hidden={!open}
                aria-pressed={isActive}
                className={`edge-wheel-item absolute z-10 flex min-h-11 w-[30%] max-w-[168px] cursor-pointer flex-col items-center gap-1 rounded-[18px] px-3 py-3 text-center ${
                  isActive ? 'is-active bg-[#3954ff] text-white' : 'bg-white text-[#121416]'
                }`}
                onClick={() => {
                  setOpen(true);
                  setActive(i);
                }}
                onFocus={() => {
                  setOpen(true);
                  setActive(i);
                }}
                style={
                  {
                    left: open ? `${50 + Math.cos(a) * WHEEL_RADIUS}%` : '50%',
                    top: open ? `${50 + Math.sin(a) * WHEEL_RADIUS}%` : '50%',
                    transitionDelay: open ? `${i * 45}ms` : `${(count - 1 - i) * 25}ms`,
                  } as React.CSSProperties
                }
                tabIndex={open ? 0 : -1}
                type="button"
              >
                <span className={`type-meta text-[10px]! ${isActive ? 'text-[#dfe4ff]' : 'text-[#293ed2]'}`}>0{i + 1}</span>
                <span className="type-small text-[13px]! leading-[1.2] sm:text-[14px]!">{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="type-meta text-[#5f6761]">{open ? 'Move toward a case to read its fix' : 'Hover or tap the wheel to open'}</p>
    </div>
  );
}

/** SVG path for a ring sector (angles in degrees, 0 = 3 o'clock, clockwise). */
function sectorPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)].map((n) => n.toFixed(3)).join(' ');
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${p(r0, a0)} L ${p(r1, a0)} A ${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`;
}
