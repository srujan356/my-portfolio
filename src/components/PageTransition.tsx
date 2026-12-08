import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLenis } from "lenis/react";
import { useLocation, useNavigate, type To } from "react-router";

const COVER_MS = 340;
const REVEAL_MS = 460;
const HOLD_COVER_MS = 70;

type Phase = "idle" | "cover" | "reveal";

type PageTransitionContextValue = {
  go: (to: To) => void;
  isTransitioning: boolean;
};

const PageTransitionContext = createContext<PageTransitionContextValue | null>(null);

/** Navigate through the fade veil instead of jumping between pages. */
export function usePageTransition() {
  const value = useContext(PageTransitionContext);
  if (!value) throw new Error("usePageTransition must be used inside <PageTransition>");
  return value;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Fade veil over route changes.
 *
 * A click is captured before React Router sees it: the current page fades
 * under a plain white veil (no blur), the new route renders covered, its
 * scroll position is pinned, and only then does the veil lift. Browser
 * back/forward gets the same fade, snapped in before the destination paints.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const lenis = useLenis();
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [instant, setInstant] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const managedRef = useRef(false);
  const previousKey = useRef(location.key);
  const timeouts = useRef<number[]>([]);
  const frames = useRef<number[]>([]);

  const setPhaseNow = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    timeouts.current.push(window.setTimeout(fn, ms));
  }, []);

  const clearScheduled = useCallback(() => {
    timeouts.current.forEach((id) => window.clearTimeout(id));
    frames.current.forEach((id) => cancelAnimationFrame(id));
    timeouts.current = [];
    frames.current = [];
  }, []);

  const go = useCallback(
    (to: To) => {
      if (phaseRef.current !== "idle") return;

      if (reducedMotion) {
        navigate(to);
        return;
      }

      managedRef.current = true;
      setPhaseNow("cover");
      schedule(() => navigate(to), COVER_MS);
    },
    [navigate, reducedMotion, schedule, setPhaseNow],
  );

  // Any in-site link to another route goes through the veil (header, footer,
  // case-study back links). Same-page hash links stay with Lenis.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      event.preventDefault();
      go(url.pathname + url.search + url.hash);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [go]);

  // Route changes always happen under the veil.
  useLayoutEffect(() => {
    if (previousKey.current === location.key) return;
    previousKey.current = location.key;
    clearScheduled();

    if (reducedMotion) {
      managedRef.current = false;
      setPhaseNow("idle");
    } else if (!managedRef.current) {
      // Browser back/forward (or a link that skipped `go`): cover the new
      // page before its first paint, then dissolve from the same veil.
      setInstant(true);
      setPhaseNow("cover");
      schedule(() => setInstant(false), HOLD_COVER_MS);
    }

    const pinScroll = () => {
      const hash = location.hash;
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;

      if (lenis) {
        if (location.pathname === "/work/safenav") lenis.scrollTo(0, { immediate: true, force: true });
        else if (target) lenis.scrollTo(target, { immediate: true, force: true });
        else lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      } else if (location.pathname === "/work/safenav") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      } else if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
      }
    };

    frames.current.push(
      requestAnimationFrame(() => {
        pinScroll();
        if (reducedMotion) return;
        // Two frames so the pinned + covered destination paints first.
        frames.current.push(
          requestAnimationFrame(() => {
            schedule(() => {
              setPhaseNow("reveal");
              schedule(() => {
                setPhaseNow("idle");
                managedRef.current = false;
              }, REVEAL_MS + 40);
            }, HOLD_COVER_MS);
          }),
        );
      }),
    );
  }, [clearScheduled, lenis, location.hash, location.key, location.pathname, reducedMotion, schedule, setPhaseNow]);

  // Native hash scrolls must not glide underneath the veil.
  useEffect(() => {
    const root = document.documentElement;
    if (phase === "idle") root.classList.remove("page-transitioning");
    else root.classList.add("page-transitioning");
    return () => root.classList.remove("page-transitioning");
  }, [phase]);

  // Browser back/forward: disable smooth scrolling before React Router
  // restores the position, so the veil covers a clean cut, not a glide.
  useEffect(() => {
    if (reducedMotion) return;
    const onPopState = () => document.documentElement.classList.add("page-transitioning");
    window.addEventListener("popstate", onPopState, true);
    return () => window.removeEventListener("popstate", onPopState, true);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      timeouts.current.forEach((id) => window.clearTimeout(id));
      frames.current.forEach((id) => cancelAnimationFrame(id));
    };
  }, []);

  return (
    <PageTransitionContext.Provider value={{ go, isTransitioning: phase !== "idle" }}>
      {children}
      <div
        aria-hidden="true"
        className="page-transition fixed inset-0 z-[100]"
        data-instant={instant ? "true" : undefined}
        data-lenis-prevent
        data-phase={phase}
      />
    </PageTransitionContext.Provider>
  );
}
