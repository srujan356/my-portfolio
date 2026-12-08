import { ReactLenis, useLenis } from "lenis/react";
import { useEffect, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Keeps ScrollTrigger's pin/scrub maths in step with Lenis' virtual scroll. */
function LenisScrollTrigger() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const update = () => ScrollTrigger.update();
    const raf = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      lenis.off("scroll", update);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, [lenis]);

  return null;
}

/**
 * In-page section links (`/#about`, `#work`, …) glide through Lenis.
 *
 * React Router and ScrollRestoration scroll instantly when the hash changes,
 * which would fight Lenis. Capturing the click first lets Lenis own the
 * animation, then the URL hash is updated without a second scroll.
 */
function SectionLinkScroll() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute("href");
      if (!href || !href.includes("#")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }

      // Only intercepted when the section is on this page; cross-page hash
      // links (e.g. from a case study back to /#work) stay with React Router.
      if (url.pathname !== window.location.pathname || url.search) return;

      const id = decodeURIComponent(url.hash.slice(1));
      if (!id) return;

      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      // Sections carry `scroll-margin-top: 76px`, so Lenis already clears the header.
      lenis.scrollTo(target, {
        duration: 1.4,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
      // Keep React Router's history state; only the hash in the URL changes.
      window.history.replaceState(window.history.state, "", `#${id}`);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [lenis]);

  return null;
}

/**
 * Site-wide Lenis smooth scrolling.
 *
 * The original demo snippet (sticky showcase sections) is intentionally not
 * copied: only the scroll behaviour is integrated, so every real section of
 * the site keeps its own design. `root` makes Lenis drive the window scroll,
 * which keeps the sticky header, fixed modals, cursor, and scroll listeners
 * working unchanged.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Reduced motion: hand scrolling back to the browser untouched.
  if (reducedMotion) return <>{children}</>;

  return (
    <ReactLenis
      autoRaf={false}
      options={{
        anchors: false, // SectionLinkScroll handles section links so React Router cannot jump
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 1,
      }}
      root
    >
      <LenisScrollTrigger />
      <SectionLinkScroll />
      {children}
    </ReactLenis>
  );
}
