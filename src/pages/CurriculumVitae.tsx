import DotGrid from "../components/DotGrid";

/** Tiny blueprint cross used to mark points on the background. */
function Cross({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`absolute ${className}`}
      fill="none"
      height="13"
      viewBox="0 0 13 13"
      width="13"
    >
      <path d="M6.5 0v13M0 6.5h13" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

const facts = [
  { label: "Based in", value: "Hyderabad, India" },
  { label: "Education", value: "B.Tech · CS & Data Science" },
  { label: "Status", value: "Open to product design roles" },
];

/**
 * Curriculum vitae: one black screen — heavy display name and the short
 * positioning line on the left, the portrait as a tilted print on the right,
 * then the facts row and the two resume actions (view in a tab, or download).
 */
export default function CurriculumVitae() {
  return (
    <main className="relative isolate -mt-[92px] min-h-[100svh] overflow-hidden bg-black pt-[92px] text-white md:-mt-[108px] md:pt-[108px]" data-nav-theme="dark">
      {/* Background art: interactive dot field, two colour blooms and blueprint marks. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0">
          <DotGrid
            activeColor="#ffffff"
            baseColor="#343844"
            bounce={0.6}
            clickShock
            dotSize={3.4}
            fade={0.3}
            gap={24 * (1 / Math.sqrt(0.76))}
            glow={0.55}
            intro
            opacity={0.85}
            proximity={180}
            returnDuration={0.85}
            shape="circle"
            shockRadius={330}
            shockStrength={4.5}
            strength={1}
            stretch={0.5}
            swell={0.9}
            tension={0.4}
          />
        </div>
        <div className="absolute -bottom-[34%] -left-[16%] size-[620px] rounded-full bg-[#0f6b63] opacity-30 blur-[150px]" />
        <div className="absolute -top-[26%] right-[-10%] size-[560px] rounded-full bg-[#3954ff] opacity-25 blur-[150px]" />
        <div className="absolute top-[18%] left-[44%] hidden size-[380px] rounded-full border border-white/[0.05] lg:block" />
        <div className="absolute top-[18%] left-[44%] hidden size-[380px] rounded-full border border-white/[0.04] lg:block lg:scale-[1.55]" />

        <Cross className="top-[21%] left-[7.6%] text-white/20" />
        <Cross className="top-[13%] right-[27%] text-white/15" />
        <Cross className="bottom-[19%] left-[35%] text-white/15" />
        <Cross className="right-[5%] bottom-[27%] text-[#6d80ff]/70" />

        <p className="absolute bottom-7 left-6 font-['DM_Mono:Regular'] text-[9px] tracking-[1.8px] text-white/25 uppercase md:left-10 lg:left-[clamp(96px,11.2vw,172px)]">
          17.3850° N / 78.4867° E — Hyderabad
        </p>
      </div>
      <div className="mx-auto flex min-h-[calc(100svh-92px)] w-full max-w-[1536px] flex-col px-6 pt-9 pb-14 md:min-h-[calc(100svh-108px)] md:px-10 lg:px-[clamp(96px,11.2vw,172px)] lg:pt-11 lg:pb-16">
        <div className="grid flex-1 grid-cols-1 items-center gap-12 pt-6 pb-2 sm:gap-16 lg:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)] lg:grid-rows-[auto_auto] lg:gap-x-14 lg:gap-y-10 lg:pt-4">
          <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="font-['DM_Mono:Regular'] text-[10.5px] tracking-[1.4px] text-white/45 uppercase">
              Curriculum vitae / 2026
            </p>

            <h1 className="mt-6 font-['Anton'] text-[clamp(42px,6vw,96px)] leading-[0.92] tracking-[-0.015em] text-white">
              Gundoju Srujan
              <br />
              Sai.
            </h1>

            <p
              className="mt-6 max-w-[16ch] font-['Instrument_Sans:Regular'] text-[clamp(21px,2.35vw,36px)] leading-[1.15] tracking-[-0.03em] text-[#9aa0a3] sm:max-w-none"
              style={{ fontVariationSettings: '"wdth" 100' }}
            >
              Product designer who builds systems.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[232px] sm:max-w-[288px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[376px] lg:justify-self-end">
            {/* Halo rings drawn around the portrait. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 hidden aspect-square w-[168%] -translate-x-1/2 -translate-y-1/2 lg:block"
            >
              <div className="absolute inset-0 rounded-full border border-white/[0.07]" />
              <div className="absolute inset-[11%] rounded-full border border-dashed border-[#7f93ff]/25" />
              <div className="absolute inset-[26%] rounded-full border border-white/[0.05]" />
            </div>
            <figure className="relative rounded-[24px] [perspective:1200px] [transform-style:preserve-3d] transition-transform duration-500 hover:rotate-[1.8deg]">
              <img
                alt="Portrait of Gundoju Srujan Sai"
                className="aspect-[4/5] w-full rounded-[18px] object-cover shadow-[0_35px_70px_-25px_rgba(0,0,0,.85),0_12px_24px_-18px_rgba(0,0,0,.65)] [filter:contrast(1.03)_saturate(1.04)]"
                src="/profile-photo.png"
              />
            </figure>
          </div>

          <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/14 pt-6 sm:grid-cols-[max-content_max-content_max-content] sm:gap-x-10 lg:gap-x-[clamp(40px,4vw,72px)]">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-['DM_Mono:Regular'] text-[9.5px] tracking-[1.2px] text-white/40 uppercase">
                    {fact.label}
                  </dt>
                  <dd className="mt-2 font-['Instrument_Sans:Regular'] text-[15px] leading-[1.35] text-[#e8e9ea]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                className="group inline-flex h-[56px] items-center gap-4 rounded-full bg-[#3954ff] pr-2 pl-8 text-white transition-colors hover:bg-[#2b41e8]"
                href="/resume.pdf"
                rel="noreferrer"
                target="_blank"
              >
                <span className="font-['DM_Mono:Regular'] text-[11px] tracking-[1.1px] uppercase">
                  View resume
                </span>
                <span className="grid size-10 place-items-center rounded-full bg-white/20 transition-transform group-hover:translate-x-0.5">
                  <svg aria-hidden="true" fill="none" height="15" viewBox="0 0 24 24" width="15">
                    <path
                      d="M4 12h15M13 5.5 19.5 12 13 18.5"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </span>
              </a>

              <a
                className="inline-flex h-[56px] items-center gap-3 rounded-full border border-white/25 px-7 text-white transition-colors hover:border-white/60 hover:bg-white/8"
                download="Gundoju-Srujan-Sai-Resume.pdf"
                href="/resume.pdf"
              >
                <svg aria-hidden="true" fill="none" height="15" viewBox="0 0 24 24" width="15">
                  <path
                    d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
                <span className="font-['DM_Mono:Regular'] text-[11px] tracking-[1.1px] uppercase">
                  Download my resume
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
