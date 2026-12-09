import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Outlet, ScrollRestoration, useLocation, type Location } from "react-router";
import { motion } from "motion/react";
import { StrokeDrawType } from "./ui/stroke-draw-type";
import { PortfolioModals, type ModalType } from "./PortfolioModals";
import { PillButton, RollText, SectionHeader } from "./ui";
import IntroOverlay from "./IntroOverlay";
import DotGrid from "./DotGrid";
import SmoothScroll from "./SmoothScroll";
import PageTransition from "./PageTransition";
// Animated intro-to-home is handled by the intro overlay; don't wrap the
// pinned story/projects sections in an extra transform/sticky containing block.

const assetPathPrefix = "/assets";
const imgArrowWhite = `${assetPathPrefix}/8bd08.svg`; // down-right, white

export type LayoutContext = { openModal: (modal: ModalType) => void };

/** Shared chrome for every page: sticky header, contact footer, modals, and scroll restoration. */
export default function SiteLayout() {
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const { hash, pathname } = useLocation();
  // The intro walkthrough is the landing experience only: a fresh load of the
  // home route. Returning home from the case study or CV lands on the hero
  // directly instead of replaying the intro gate.
  const [introVisible, setIntroVisible] = useState(pathname === "/");
  const isSafeNavRoute = pathname === "/work/safenav";
  // The CV screen is a single self-contained page: no contact footer underneath it.
  const isCvRoute = pathname === "/cv";
  const [caseHeaderVisible, setCaseHeaderVisible] = useState(false);
  const [navOnDark, setNavOnDark] = useState(false);
  // The left capsule stays a compact hamburger until it is clicked open.
  const [navOpen, setNavOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  // On the case study, the ambient dot field only appears once the white content
  // section has scrolled up — the full-image hero stays clean.
  const [caseDotField, setCaseDotField] = useState(false);
  // On phones the pinned story fills the screen and its card grid sits where the
  // floating social rail lives, so the rail steps aside while the story is up.
  const [storyInView, setStoryInView] = useState(false);

  useLayoutEffect(() => {
    if (!isSafeNavRoute) return;
    const marker = document.querySelector<HTMLElement>("[data-dot-grid-start]");
    if (!marker) {
      setCaseDotField(false);
      return;
    }
    const sync = () => setCaseDotField(marker.getBoundingClientRect().top <= 0);
    // Runs before paint, so returning to the case study never flashes the field
    // over the hero image.
    sync();
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isSafeNavRoute, pathname]);

  // Flip the nav to light glass whenever a dark section sits behind it.
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-theme='dark']"));
    if (!targets.length) {
      setNavOnDark(false);
      return;
    }
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setNavOnDark(visible.size > 0);
      },
      { rootMargin: "0px 0px -85% 0px", threshold: 0 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname, introVisible]);

  useEffect(() => {
    const section = document.querySelector(".story-section");
    if (!section) {
      setStoryInView(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setStoryInView(entry.isIntersecting),
      { rootMargin: "-10% 0px -10% 0px", threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [pathname]);

  // Opening the menu is a deliberate state; changing screens resets it, so it
  // is opened again deliberately on the next page.
  useEffect(() => {
    setNavOpen(false);
  }, [hash, pathname]);

  // The trigger stays focusable while the menu is open, so keyboard focus never
  // falls to the page; Escape closes the menu and returns focus to the trigger.
  useEffect(() => {
    if (!navOpen) return;
    const closeMenu = (restoreFocus: boolean) => {
      setNavOpen(false);
      if (restoreFocus) menuButtonRef.current?.focus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeMenu(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) closeMenu(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [navOpen]);

  // One document title per screen so tabs, history and shared links are legible.
  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "Gundoju Srujan Sai — Product Designer",
      "/work/safenav": "SafeNav — Case Study · Gundoju Srujan Sai",
      "/cv": "Curriculum Vitae · Gundoju Srujan Sai",
    };
    document.title = titles[pathname] ?? "Gundoju Srujan Sai — Product Designer";
  }, [pathname]);

  // The case study always opens on its full-screen hero. A per-page-load key
  // keeps a refresh from restoring a mid-article position, while the home
  // page keeps its usual scroll history.
  const caseScrollBootKey = useRef(Math.random().toString(36).slice(2));
  const getScrollRestorationKey = useCallback(
    (location: Location) =>
      location.pathname === "/work/safenav"
        ? `safenav:${caseScrollBootKey.current}:${location.key}`
        : location.key,
    [],
  );

  useEffect(() => {
    if (!isSafeNavRoute) {
      setCaseHeaderVisible(true);
      return;
    }

    const updateHeader = () => setCaseHeaderVisible(window.scrollY > 72);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, [isSafeNavRoute]);

  return (
    <SmoothScroll>
      <PageTransition>
        <div className="relative isolate min-h-screen w-full bg-[#ffffff] text-[#121416]" id="top">
        {/* Base frame: the dot field sits behind every page layer. Opaque cards,
            buttons and dark sections paint over it; only open background shows
            through. Pointer events stay on the window, so the field still reacts
            even though it is behind the content. */}
        {isCvRoute || (isSafeNavRoute && !caseDotField) ? null : (
          <div aria-hidden="true" className="dot-field pointer-events-none fixed inset-0 -z-10">
            <DotGrid
              activeColor="#3954ff"
              baseColor="#8d939c"
              dotSize={2.6}
              gap={25}
              glow={0.5}
              intro
              opacity={0.32}
              proximity={150}
              shockRadius={300}
              shockStrength={4}
              strength={1}
              stretch={0.4}
              swell={0.8}
              tension={0.35}
            />
          </div>
        )}
        {isCvRoute ? null : <FloatingSocialLinks inert={introVisible} storyActive={storyInView} />}
        <header
          inert={introVisible}
          className={[
            isSafeNavRoute ? "fixed" : "sticky",
            "top-0 z-40 w-full bg-transparent transition-transform duration-500 ease-out",
            navOnDark ? "site-header--on-dark" : "",
            isSafeNavRoute && !caseHeaderVisible
              ? "-translate-y-full pointer-events-none"
              : "translate-y-0",
          ].join(" ")}
        >
          {/* Floating bar: collapsible section menu on the left, profile + arrow on the right. */}
          <div className="relative flex h-[92px] w-full items-center gap-3 px-4 sm:px-6 md:h-[108px] md:px-[52.224px] lg:px-[clamp(68px,6.77vw,104px)]">
            <nav
              aria-label="Primary navigation"
              className={[
                "site-nav-pill site-nav-pill--nav flex",
                navOpen ? "is-open" : "",
              ].join(" ")}
              ref={navRef}
            >
              <button
                aria-controls="site-nav-links"
                aria-expanded={navOpen}
                aria-label={navOpen ? "Close menu" : "Open menu"}
                className="site-nav-menu"
                onClick={() => setNavOpen((open) => !open)}
                ref={menuButtonRef}
                type="button"
              >
                <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
                  {navOpen ? (
                    <path
                      d="M3.2 3.2 12.8 12.8M12.8 3.2 3.2 12.8"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="1.7"
                    />
                  ) : (
                    <path
                      d="M2 4.5h12M2 8h12M2 11.5h12"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="1.7"
                    />
                  )}
                </svg>
              </button>

              <div className="site-nav-links" id="site-nav-links" inert={!navOpen}>
                <div className="site-nav-links-inner">
                  {[
                    { label: "Work", hash: "#work" },
                    { label: "About", hash: "#about" },
                    { label: "Approach", hash: "#approach" },
                    { label: "Contact", hash: "#contact" },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      className="group type-button site-nav-link"
                      onClick={() => setNavOpen(false)}
                      to={
                        item.hash === "#contact" && !isCvRoute
                          ? { hash: item.hash }
                          : { pathname: "/", hash: item.hash }
                      }
                    >
                      <RollText>{item.label}</RollText>
                    </Link>
                  ))}
                </div>
              </div>
            </nav>

            <div className="site-nav-pill site-nav-pill--actions ml-auto flex">
              {pathname === "/cv" ? (
                <Link
                  aria-label="Back to home"
                  className="site-nav-icon"
                  title="Home"
                  to={{ pathname: "/", hash: "#top" }}
                >
                  <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 18 18" width="18">
                    <path
                      d="M2.6 8.1 9 3.1l6.4 5V15c0 .5-.4.9-.9.9H3.5c-.5 0-.9-.4-.9-.9V8.1Z"
                      stroke="currentColor"
                      strokeLinejoin="round"
                      strokeWidth="1.6"
                    />
                    <path d="M7.1 15.9v-4.3h3.8v4.3" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </Link>
              ) : (
                <Link
                  aria-label="View curriculum vitae"
                  className="site-nav-icon"
                  title="Curriculum vitae"
                  to="/cv"
                >
                  <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 18 18" width="18">
                    <circle cx="9" cy="5.7" r="3.15" stroke="currentColor" strokeWidth="1.6" />
                    <path
                      d="M2.7 15.2c0-3.1 2.85-5.15 6.3-5.15s6.3 2.05 6.3 5.15"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="1.6"
                    />
                  </svg>
                </Link>
              )}
              <button
                aria-label="Start a conversation"
                className="site-nav-icon site-nav-icon--accent"
                onClick={() => setActiveModal("contact")}
                title="Start a conversation"
                type="button"
              >
                <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
                  <path
                    d="M4.2 12h15M13 5.4 19.6 12 13 18.6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.9"
                  />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <div inert={introVisible}>
          <Outlet context={{ openModal: setActiveModal } satisfies LayoutContext} />
        </div>

        {/* Footer / 05 Contact */}
        {isCvRoute ? null : (
          <footer
            className="home-motion-section relative w-full text-[#121416]"
            id="contact"
            inert={introVisible}
          >
            <div className="home-motion-section-frame w-full px-6 pt-20 pb-8 md:px-[52.224px] md:pt-[138.24px] lg:px-[clamp(68px,6.77vw,104px)]">
              <div className="border-b-[0.8px] border-[#dcdfda] pb-14">
                <SectionHeader
                  aside={
                    <PillButton
                      icon={imgArrowWhite}
                      iconRaw="down-right"
                      label="Start a conversation"
                      onClick={() => setActiveModal("contact")}
                      variant="dark"
                    />
                  }
                  label="Contact"
                  lines={["Have a complex", "decision to design?"]}
                  size="xl"
                  tone="light"
                />
              </div>

              <StrokeDrawType
                ariaLabel="Gundoju Srujan Sai"
                className="w-full max-w-none pt-8"
                color="#121416"
                fillColor="#121416"
                accentColor="#3954ff"
                fontFamily="Anton"
                fontWeight={400}
                fontSize={128}
                strokeWidth={1.4}
                text="G SRUJAN SAI"
                trigger="mount"
                duration={1.5}
                stagger={0.08}
                drainOnHover
                tone="light"
              />
            </div>
          </footer>
        )}

        <div inert={introVisible}>
          <PortfolioModals activeModal={activeModal} onClose={() => setActiveModal(null)} />
        </div>
        <ScrollRestoration getKey={getScrollRestorationKey} />
        </div>
        {introVisible ? <IntroOverlay onDismiss={() => setIntroVisible(false)} /> : null}
      </PageTransition>
    </SmoothScroll>
  );
}

function FloatingSocialLinks({ inert, storyActive }: { inert?: boolean; storyActive?: boolean }) {
  const items = [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/gundoju-srujan-sai-7a0765289",
      external: true,
      icon: (
        <svg aria-hidden="true" className="size-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zm-16.34-14.924a2.06 2.06 0 0 1-2.063-2.063 2.06 2.06 0 0 1 2.063 2.063zm1.782 14.924H3.326V9h3.563v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      label: "Behance",
      href: "https://www.behance.net/srujans",
      external: true,
      icon: (
        <svg aria-hidden="true" className="size-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z" />
        </svg>
      ),
    },
    {
      label: "Email",
      href: "https://mail.google.com/mail/?view=cm&fs=1&to=srujan6366gundoju%40gmail.com",
      external: true,
      icon: (
        <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      aria-label="Social links"
      className={`fixed bottom-24 left-2 z-[105] flex flex-col gap-3 ${storyActive ? "story-social-hidden" : ""}`}
      inert={inert}
    >
      {items.map((item) => (
        <motion.a
          key={item.label}
          aria-label={item.label}
          className="grid size-10 min-h-11 min-w-11 place-items-center rounded-full border border-[#d8ddd5] bg-white/90 text-[#121416] shadow-[0_8px_24px_-12px_rgba(17,19,21,.45)] backdrop-blur-sm transition hover:border-[#3954ff] hover:bg-[#3954ff] hover:text-white"
          href={item.href}
          rel={item.external ? "noreferrer" : undefined}
          target={item.external ? "_blank" : undefined}
          title={item.label}
          whileHover={{ scale: 1.16 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 420, damping: 18, mass: 0.45 }}
        >
          {item.icon}
        </motion.a>
      ))}
    </nav>
  );
}
