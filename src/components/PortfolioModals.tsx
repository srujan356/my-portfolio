import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { RollText } from "./ui";

const CONTACT_EMAIL = "srujan6366gundoju@gmail.com";

/** Gmail compose in a new tab with the enquiry pre-filled. */
function gmailComposeHref(form: { name: string; email: string; message: string }) {
  const subject = `Portfolio enquiry from ${form.name || "your website"}`;
  const body = `${form.message}\n\nFrom: ${form.name} <${form.email}>`;
  return (
    "https://mail.google.com/mail/?view=cm&fs=1" +
    `&to=${encodeURIComponent(CONTACT_EMAIL)}` +
    `&su=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`
  );
}

export type ModalType = "safenav" | "suretrust" | "experiments" | "resume" | "contact" | null;

interface PortfolioModalsProps {
  activeModal: ModalType;
  onClose: () => void;
}

export function PortfolioModals({ activeModal: activeModalProp, onClose }: PortfolioModalsProps) {
  const [contactSent, setContactSent] = useState(false);
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const gmailHref = gmailComposeHref(formState);
  const [renderedModal, setRenderedModal] = useState<ModalType>(activeModalProp);
  const [isClosing, setIsClosing] = useState(false);
  const lenis = useLenis();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let closeTimer: number | undefined;

    if (activeModalProp) {
      setRenderedModal(activeModalProp);
      setIsClosing(false);
    } else if (renderedModal) {
      setIsClosing(true);
      closeTimer = window.setTimeout(() => {
        setRenderedModal(null);
        setIsClosing(false);
      }, 300);
    }

    return () => {
      if (closeTimer) window.clearTimeout(closeTimer);
    };
  }, [activeModalProp]);

  const activeModal = renderedModal ?? activeModalProp;

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal, onClose]);

  // Modal focus management: move focus in, keep Tab inside, restore on close.
  useEffect(() => {
    if (!activeModal) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lenis?.stop();
    const frame = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = getFocusable(panel)[0];
      (first ?? panel).focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      lenis?.start();
      const restore = restoreFocusRef.current;
      restoreFocusRef.current = null;
      restore?.focus();
    };
  }, [activeModal, lenis]);

  useEffect(() => {
    if (activeModal === "contact") {
      setContactSent(false);
    }
  }, [activeModal]);

  if (!activeModal) return null;

  return (
    <div
      aria-labelledby="portfolio-modal-title"
      aria-modal="true"
      className={[
        "portfolio-modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/70 p-4 backdrop-blur-sm sm:p-6",
        isClosing ? "is-closing" : "",
      ].join(" ")}
      data-lenis-prevent
      onClick={onClose}
      role="dialog"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const items = getFocusable(event.currentTarget);
          if (!items.length) {
            event.preventDefault();
            event.currentTarget.focus();
            return;
          }
          const first = items[0];
          const last = items[items.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
        className={[
          "portfolio-modal-panel relative w-full border border-[#d8ddd5] bg-[#ffffff] text-[#121416] shadow-2xl",
          activeModal === "resume"
            ? "max-h-[calc(100vh-48px)] max-w-[900px] overflow-hidden rounded-[30px] p-5 sm:p-7 lg:pt-8 lg:pr-16 lg:pb-8 lg:pl-8"
            : "max-h-[90vh] max-w-[760px] overflow-y-auto rounded-[28px] p-6 sm:p-10",
          activeModal === "contact" ? "portfolio-modal--contact" : "",
        ].join(" ")}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={[
            "contact-modal-head flex gap-5",
            activeModal === "resume"
              ? "flex-col sm:flex-row sm:items-center sm:justify-between"
              : "mb-8 items-center justify-between border-b border-[#d8ddd5] pb-5",
          ].join(" ")}
        >
          <p className="font-['DM_Mono:Regular'] text-[10.4px] tracking-[1.04px] text-[#293ed2] uppercase">
            {activeModal === "safenav" && "Case Study 01 / Jul 2025 – Jan 2026"}
            {activeModal === "suretrust" && "Case Study 02 / Jun 2025 – Jan 2026"}
            {activeModal === "experiments" && "Ongoing Practice / 2026"}
            {activeModal === "resume" && "Curriculum Vitae / Gundoju Srujan Sai"}
            {activeModal === "contact" && "Start a conversation"}
          </p>
          {activeModal === "resume" && (
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                className="btn-pill btn-pill--dark type-button rounded-full px-5 py-3"
                href="/resume.pdf"
                rel="noreferrer"
                target="_blank"
              >
                View full resume
              </a>
              <a
                className="btn-pill btn-pill--outline type-button rounded-full border border-[#121416] bg-white px-5 py-3 text-[#121416] transition-colors hover:text-white focus-visible:text-white active:text-white"
                download="Gundoju-Srujan-Sai-Resume.pdf"
                href="/resume.pdf"
              >
                Download PDF
              </a>
            </div>
          )}
          {activeModal !== "resume" && (
            <button
              aria-label="Close modal"
              className="min-h-11 cursor-pointer rounded-full border border-[#d8ddd5] bg-white px-4 py-2 font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#121416] uppercase transition-colors hover:border-[#121416] hover:bg-gradient-to-br hover:from-[#1e2126] hover:to-[#121416] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3954ff]"
              onClick={onClose}
              type="button"
            >
              Close [ESC]
            </button>
          )}
        </div>

        {activeModal === "safenav" && (
          <div className="space-y-6">
            <div>
              <h3 id="portfolio-modal-title"
                className="font-['Instrument_Sans:Regular'] text-[40px] leading-[1.05] tracking-[-2.4px] text-[#121416] sm:text-[52px]"
                style={{ fontVariationSettings: '"wdth" 100' }}
              >
                SafeNav
              </h3>
              <p
                className="mt-3 font-['Instrument_Sans:Regular'] text-[17px] leading-[1.5] text-[#5f6761]"
                style={{ fontVariationSettings: '"wdth" 100' }}
              >
                A travel planning system combining safety context, multi-stop planning, and
                real-time decisions.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 border-y border-[#d8ddd5] py-5 sm:grid-cols-3">
              <div>
                <p className="font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#5f6761] uppercase">
                  Scope
                </p>
                <p className="mt-1 font-['DM_Mono:Regular'] text-[11px] text-[#121416] uppercase">
                  40+ High-Fidelity Screens
                </p>
              </div>
              <div>
                <p className="font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#5f6761] uppercase">
                  Validation
                </p>
                <p className="mt-1 font-['DM_Mono:Regular'] text-[11px] text-[#121416] uppercase">
                  2 Rounds / 6 Edge Cases
                </p>
              </div>
              <div>
                <p className="font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#5f6761] uppercase">
                  Role
                </p>
                <p className="mt-1 font-['DM_Mono:Regular'] text-[11px] text-[#121416] uppercase">
                  Product Design & UX Research
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-['DM_Mono:Regular'] text-[10.4px] tracking-[0.8px] text-[#293ed2] uppercase">
                The 4-Stage Decision Loop
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    step: "01 / EXPLORE",
                    title: "What is possible?",
                    desc: "Show places, time windows, and movement options without crowding the map.",
                  },
                  {
                    step: "02 / CONTEXTUALIZE",
                    title: "What changes the decision?",
                    desc: "Layer safety signals, lighting, crowds, and route constraints.",
                  },
                  {
                    step: "03 / PLAN",
                    title: "What can fit?",
                    desc: "Build multi-stop plans with time buffers and fallbacks.",
                  },
                  {
                    step: "04 / NAVIGATE",
                    title: "What now?",
                    desc: "Keep guidance calm and focused on the next safe move.",
                  },
                ].map((item) => (
                  <div key={item.step} className="border border-[#d8ddd5] bg-white p-4">
                    <p className="font-['DM_Mono:Regular'] text-[9.5px] text-[#293ed2] uppercase">
                      {item.step}
                    </p>
                    <p className="mt-1.5 font-['Instrument_Sans:SemiBold'] text-[16px] font-semibold text-[#121416]">
                      {item.title}
                    </p>
                    <p className="mt-1 font-['Instrument_Sans:Regular'] text-[14px] leading-[1.45] text-[#5f6761]">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeModal === "suretrust" && (
          <div className="space-y-6">
            <div>
              <h3 id="portfolio-modal-title"
                className="font-['Instrument_Sans:Regular'] text-[40px] leading-[1.05] tracking-[-2.4px] text-[#121416] sm:text-[52px]"
                style={{ fontVariationSettings: '"wdth" 100' }}
              >
                Sure Trust
              </h3>
              <p
                className="mt-3 font-['Instrument_Sans:Regular'] text-[17px] leading-[1.5] text-[#5f6761]"
                style={{ fontVariationSettings: '"wdth" 100' }}
              >
                End-to-end product design across three sprint cycles, from research and IA to
                testing, PRDs, and engineering handoff.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {["RESEARCH", "STRUCTURE", "TEST", "HANDOFF"].map((stage, idx) => (
                <div
                  key={stage}
                  className={`border px-3 py-3 text-center font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] ${
                    idx === 2
                      ? "border-[#3954ff] bg-[#3954ff] text-white"
                      : "border-[#d8ddd5] bg-white text-[#5f6761]"
                  }`}
                >
                  {stage}
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-[#d8ddd5] pt-5">
              <p className="font-['Instrument_Sans:Regular'] text-[15px] leading-[1.6] text-[#121416]">
                Collaborated remotely with cross-functional engineering squads across three
                consecutive sprint cycles. Established reusable UI tokens, documented edge-case
                states in PRDs, and ran structured usability tests before each engineering handoff.
              </p>
            </div>
          </div>
        )}

        {activeModal === "experiments" && (
          <div className="space-y-6">
            <div>
              <h3 id="portfolio-modal-title"
                className="font-['Instrument_Sans:Regular'] text-[36px] leading-[1.08] tracking-[-2px] text-[#121416] sm:text-[46px]"
                style={{ fontVariationSettings: '"wdth" 100' }}
              >
                Human-AI Interaction Studies
              </h3>
              <p
                className="mt-3 font-['Instrument_Sans:Regular'] text-[17px] leading-[1.5] text-[#5f6761]"
                style={{ fontVariationSettings: '"wdth" 100' }}
              >
                An ongoing lab for transparent AI interfaces—exploring confidence indicators,
                inspectable reasoning chains, and controllable workflows that keep the human in the
                driver&apos;s seat.
              </p>
            </div>
            <div className="border border-[#d8ddd5] bg-white p-5">
              <p className="font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#293ed2] uppercase">
                Current Focus
              </p>
              <ul className="mt-3 space-y-2 font-['Instrument_Sans:Regular'] text-[15px] text-[#5f6761]">
                <li>01. Progressive disclosure for multi-step AI decision support</li>
                <li>02. Inline provenance and uncertainty cues in planning tools</li>
                <li>03. Rapid interactive prototypes built with code and AI-assisted workflows</li>
              </ul>
            </div>
          </div>
        )}

        {activeModal === "resume" && (
          <div>
            <div className="grid items-center gap-7 py-6 sm:gap-9 sm:py-8 lg:grid-cols-[minmax(200px,0.68fr)_minmax(0,1.32fr)] lg:gap-10 lg:py-10">
              <div className="mx-auto aspect-square w-full max-w-[230px] overflow-hidden rounded-full bg-[#dce6ff] shadow-[0_24px_60px_-32px_rgba(57,84,255,0.55)] lg:mx-0">
                <img
                  alt="Portrait of Gundoju Srujan Sai"
                  className="size-full object-cover"
                  src="/profile-photo.png"
                />
              </div>
              <div>
                <p className="font-['DM_Mono:Regular'] text-[11px] tracking-[1.1px] text-[#293ed2] uppercase">
                  Product designer
                </p>
                <h3 id="portfolio-modal-title"
                  className="mt-3 max-w-[660px] font-['Instrument_Sans:SemiBold'] text-[clamp(40px,5vw,68px)] leading-[0.9] font-semibold tracking-[-0.075em] text-[#121416]"
                  style={{ fontVariationSettings: '"wdth" 100' }}
                >
                  Gundoju Srujan Sai
                </h3>
                <p className="mt-4 font-['DM_Mono:Regular'] text-[11px] tracking-[1px] text-[#5f6761] uppercase">
                  Hyderabad, India
                </p>
                <p className="mt-5 max-w-[650px] font-['Instrument_Sans:Regular'] text-[clamp(17px,1.7vw,23px)] leading-[1.4] tracking-[-0.03em] text-[#69716c]">
                  Early-career product designer with a B.Tech background in Computer Science and
                  Data Science. Focused on turning complex, data-heavy workflows into calm,
                  structured product decisions.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeModal === "contact" && (
          <div className="contact-modal-body space-y-6">
            <div>
              <h3
                id="portfolio-modal-title"
                className="contact-modal-title font-['Instrument_Sans:Regular'] text-[36px] leading-[1.05] tracking-[-2px] text-[#121416] sm:text-[44px]"
                style={{ fontVariationSettings: '"wdth" 100' }}
              >
                Start a conversation
              </h3>
              <p className="contact-modal-lede mt-3 max-w-[54ch] font-['Instrument_Sans:Regular'] text-[15.5px] leading-[1.55] text-[#5f6761]">
                Open to product design roles, internships, and collaborative human-AI experiments.
              </p>
            </div>

            {contactSent ? (
              <div className="border border-[#3954ff] bg-white p-6">
                <p className="font-['DM_Mono:Regular'] text-[10.5px] tracking-[0.8px] text-[#3954ff] uppercase">
                  Gmail draft ready
                </p>
                <p className="mt-2 font-['Instrument_Sans:Regular'] text-[16px] leading-[1.5] text-[#121416]">
                  Your message is pre-filled in a new Gmail tab. Press{" "}
                  <span className="font-semibold">Send</span> there to deliver it to Srujan.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    className="font-['DM_Mono:Regular'] text-[10.5px] tracking-[0.8px] text-[#3954ff] uppercase underline underline-offset-4 transition-colors hover:text-[#121416]"
                    href={gmailHref}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Open Gmail draft
                  </a>
                  <button
                    className="font-['DM_Mono:Regular'] text-[10.5px] tracking-[0.8px] text-[#5f6761] uppercase underline underline-offset-4 transition-colors hover:text-[#121416]"
                    onClick={() => setContactSent(false)}
                    type="button"
                  >
                    Back to form
                  </button>
                </div>
              </div>
            ) : (
              <form
                className="contact-modal-form space-y-4 sm:space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  // No backend is wired here: open a pre-filled Gmail draft in
                  // a new tab. The visitor still presses Send in Gmail, and the
                  // confirmation below offers the same link if the popup was
                  // blocked.
                  window.open(gmailComposeHref(formState), "_blank", "noopener,noreferrer");
                  setContactSent(true);
                }}
              >
                <div>
                  <label
                    className="block font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#5f6761] uppercase"
                    htmlFor="portfolio-contact-name"
                  >
                    Name
                  </label>
                  <input
                    autoComplete="name"
                    className="mt-2 w-full rounded-[16px] border-[1.5px] border-[#cfd5ce] bg-white px-4 py-3 font-['Instrument_Sans:Regular'] text-[15px] text-[#121416] outline-none transition-colors focus:border-[#3954ff] focus-visible:ring-2 focus-visible:ring-[#3954ff]/30"
                    id="portfolio-contact-name"
                    name="name"
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    placeholder="Your name"
                    required
                    type="text"
                    value={formState.name}
                  />
                </div>
                <div>
                  <label
                    className="block font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#5f6761] uppercase"
                    htmlFor="portfolio-contact-email"
                  >
                    Email
                  </label>
                  <input
                    autoComplete="email"
                    className="mt-2 w-full rounded-[16px] border-[1.5px] border-[#cfd5ce] bg-white px-4 py-3 font-['Instrument_Sans:Regular'] text-[15px] text-[#121416] outline-none transition-colors focus:border-[#3954ff] focus-visible:ring-2 focus-visible:ring-[#3954ff]/30"
                    id="portfolio-contact-email"
                    name="email"
                    onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                    placeholder="you@company.com"
                    required
                    type="email"
                    value={formState.email}
                  />
                </div>
                <div>
                  <label
                    className="block font-['DM_Mono:Regular'] text-[10px] tracking-[0.6px] text-[#5f6761] uppercase"
                    htmlFor="portfolio-contact-message"
                  >
                    Project or role details
                  </label>
                  <textarea
                    className="mt-2 min-h-[130px] w-full rounded-[16px] border-[1.5px] border-[#cfd5ce] bg-white px-4 py-3 font-['Instrument_Sans:Regular'] text-[15px] text-[#121416] outline-none transition-colors focus:border-[#3954ff] focus-visible:ring-2 focus-visible:ring-[#3954ff]/30"
                    id="portfolio-contact-message"
                    name="message"
                    onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                    placeholder="Tell me about the decision or workflow you are designing..."
                    required
                    value={formState.message}
                  />
                </div>
                <button
                  className="group btn-pill btn-pill--dark type-button cursor-pointer rounded-full px-6 py-3.5"
                  type="submit"
                >
                  <RollText>Send message</RollText>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "textarea:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.getAttribute("aria-hidden") !== "true" && !el.hasAttribute("inert") && el.getClientRects().length > 0,
  );
}
