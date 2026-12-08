# Portfolio Audit — Findings

**Audited:** Home, SafeNav case study, CV — at 912×670 desktop (live browser), mobile judged from source/CSS.
**Method:** Live interaction passes, keyboard-only passes, DOM/CSS measurement, Lighthouse, link/image sweep.
**Rule:** Nothing was changed. This is a report only.

---

## Verdict

The site is in good shape structurally: no dead links, no broken images, no console errors, clean Lighthouse, correct external-link discipline, and a genuinely well-built contact modal. The problems are concentrated in **three areas**: the fixed social rail colliding with page content, the header menu's keyboard behaviour, and a set of "static things that behave like buttons."

---

## High

### 1. Fixed social rail overlaps real content on CV and in the footer
`src/components/SiteLayout.tsx:369` — `fixed bottom-24 left-3 z-[105]`, 48px icons, present on every page and breakpoint.

- **CV, scrolled to bottom:** the rail (x 16–64) sits on top of the facts row (starts x 40). The **"BASED IN / Hyderabad"** label is physically covered, and the rail overlaps the **"View resume"** button.
- **Home, landing on `#contact`:** the footer CTA (x 52, y≈439, 231×50) intersects the rail; the primary "Start a conversation" button is partially obscured at the exact moment the user is sent there to convert.

**Impact:** Obscured copy and a blocked primary CTA — the worst place to lose a click.
**Fix direction:** reserve a left gutter on pages/content that reach the rail (CV facts, footer block), or hide/reflow the rail below `lg` and on short viewports, or move it to a single bottom bar on mobile.

### 2. Header menu breaks keyboard focus on open
`src/components/SiteLayout.tsx:176-181`

Opening the menu sets `inert` on the trigger it was just activated from. Focus falls to `BODY`. The next `Tab` goes to the **fixed social links** (which come earlier in DOM than the menu panel), not the menu. `aria-expanded` flips to `true` but the label stays **"Open menu"**. Escape closes but does not restore focus to the trigger; there is no close button and clicking outside does not close.

**Impact:** A keyboard user can open the menu and then cannot reach its links without tabbing through unrelated chrome. This is the single biggest accessibility gap on the site.
**Fix direction:** move focus to the first menu link on open, restore to the trigger on close, swap the label to "Close menu", add `aria-controls`, and close on outside click.

---

## Medium

### 3. Intro overlay is a modal that doesn't contain focus
`src/components/IntroOverlay.tsx:1049-1051` — `role="dialog" aria-modal="true"` at `z-[10000]`, but the page behind is never `inert` or `aria-hidden`.

Tab from the intro reaches LinkedIn / Behance / Email and the nav behind it. A screen reader will also read the whole home page underneath. Escape does skip (good), and the primary button is 1000×63 (good), but the modal contract is broken.
**Fix:** `inert` the app root while the intro is mounted; scope Tab to the dialog.

### 4. SafeNav tabs are visually correct but semantically incomplete
`src/pages/SafeNavCase.tsx:280-305`

- No `aria-controls` on tabs, no `id` on the panel, no `aria-labelledby` on the panel.
- No label on the `tablist` itself.
- All four tabs keep `tabIndex=0` (roving tabindex missing).
- `ArrowRight` / `ArrowLeft` do nothing — keyboard users must Tab through every tab.

**Impact:** Screen-reader users don't get the tab↔panel relationship; keyboard users do more work than expected.
**Fix:** add ids/`aria-controls`, `aria-labelledby`, one roving tab stop, and arrow-key navigation.

### 5. Edge-case wheel: invisible items are still focusable
`src/pages/SafeNavCase.tsx:682-740`

Closed-state items are `opacity: 0` + `pointer-events: none` but keep `tabIndex={0}`, so Tab walks through six invisible targets before the hub (which comes **after** them in DOM). There's no `aria-controls` on the hub and no Escape-to-close. Visible item labels measure about **59×27px** — under the 44px target minimum.
**Fix:** `tabIndex={-1}` + `aria-hidden` when closed, open on first item focus, hub before items in DOM order, Escape to close, larger hit area.

### 6. Contact modal requires internal scrolling at 912×670, and the close target is small
`src/components/PortfolioModals.tsx:130-131`

Panel is capped at 760×603 with `overflow-y-auto`; the form is taller, so **"Send message" sits below the fold** and the header is not sticky. Close button measures **103×32px** (height under 44px). Scroll lock, Escape, backdrop click and the focus trap all work correctly — this is layout, not behaviour.
**Fix:** reduce vertical padding/gaps at short heights, or pin the footer action + close inside the scroll container.

### 7. Continuous motion with no pause control
- Hero flow gallery auto-advances forever.
- Marquee runs `28s linear infinite` (`src/index.css:203-209`) and `:hover` sets `animation-play-state: running` — i.e. hovering does not stop it.

Only `prefers-reduced-motion` stops them. WCAG 2.2.2 wants a pause mechanism for anything moving longer than 5s.
**Fix:** pause on hover/focus and add a visible play/pause toggle for the hero and the marquee.

### 8. Mobile has no primary navigation at all
`src/components/SiteLayout.tsx:170` — the nav pill is `hidden md:flex`, and nothing replaces it below 768px. Mobile users get Home / CV / Contact icons only; **Work, About, Approach, Contact links disappear**. Icon targets drop to **34×34** at `src/index.css:3184`. Story mobile tabs exist only ≤639px.
**Fix:** a compact mobile menu (or a bottom sheet) below `md`, and bump icon targets to 44px.

---

## Low / polish

| # | Finding | Where |
|---|---|---|
| 9 | **Ongoing practice card and phone mockups lift + brighten on hover** despite being static content — reads as clickable, isn't. Approach cards do the same. | `src/pages/Home.tsx`, `src/index.css` |
| 10 | **Native horizontal scrollbar** under the hero gallery at narrow widths. | `src/pages/Home.tsx` |
| 11 | **Duplicate `<h1>`s** (mobile + desktop variants, one hidden) on Home and SafeNav — legal but noisy for AT and SEO tooling. Use one `h1` + a styled `div` for the other. | both pages |
| 12 | **9–10.5px all-caps labels** (coordinates, eyebrows, CV fact labels) sit below comfortable reading size at 912px. Bump to 11–12px / add tracking compensation. | `src/index.css`, `CurriculumVitae.tsx` |
| 13 | **Footer is thin:** CTA + giant name only. No footer nav, email, or copyright. Email is reachable only via the fixed rail or the modal. | `src/pages/Home.tsx` |
| 14 | **Page transition veil** can flash blank white; on a cold CV load the first ~1–2s is nearly empty. Add a minimum-content/paint guard or a tinted veil. | `src/components/PageTransition.tsx` |
| 15 | **Stale hash:** "Contact" from the case study routes to `/work/safenav#contact` correctly, but the hash stays after manual scrolling — copy/paste links point at the wrong section. | routing |
| 16 | **CV is a hero card only** — no detailed HTML CV, and `document.title` stays the generic portfolio title on `/cv` and `/work/safenav`. Per-route titles would help tabs, history and sharing. | `src/routes.tsx`, `CurriculumVitae.tsx` |

---

## Verified working (no action)

- **Links:** every internal and external link resolves; all SafeNav CTAs use `target="_blank"` + `rel="noopener noreferrer"`; external destinations match their labels.
- **`/#top` returns:** from SafeNav and CV land on the home hero, scrollY 0, no intro replay, zero horizontal overflow.
- **Contact modal:** full focus loop `Close → Name → Email → Message → Send → Close`, Escape, labelled fields, backdrop click, scroll lock, Gmail prefill with correct recipient/subject/body.
- **Assets:** `/resume.pdf` returns 200 (`application/pdf`, 105 KB); no broken images; no console errors on any audited page.
- **Lighthouse:** Home and SafeNav both **100 Accessibility / 100 Best Practices / 100 SEO**.
- **Craft:** dot grid, cursor scaling (arrow 25.44px, hand 33.92px), glass cards, static Ongoing-practice card, anchor offsets and focus rings all behave as intended.

---

## Suggested fix order

1. Social rail collision (CV facts + footer CTA) — visible to every visitor.
2. Header menu keyboard model — biggest a11y gap.
3. Intro focus containment + SafeNav tab semantics.
4. Modal footer/close fit at short viewports.
5. Mobile nav gap.
6. Motion pause control.
7. Polish table (hover cues, scrollbar, duplicate h1, label sizes, footer, titles).

**Not changed:** nothing in `src/` was modified during this audit. Server restarted on `http://localhost:8443/` so the preview is live again.

---

## Fixes applied after review

UI untouched at rest; only the defects below were corrected.

1. **Social rail** — no longer overlaps content: removed on `/cv` (it was covering the facts row), icons reduced 48 → 40px and moved into the gutter, so the footer CTA now clears it with a gap at every `md+` width.
2. **Header menu** — the trigger no longer becomes `inert` on open, so focus stays put; clicking it toggles closed; `aria-label` switches to "Close menu"; Escape closes and returns focus; clicking outside closes.
3. **Intro overlay** — header, footer, social rail, page content and modals are all `inert` while the intro is mounted; Tab now cycles only through dialog controls.
4. **SafeNav tabs** — tab/panel ids, `aria-controls`, `aria-labelledby`, labelled tablist, roving `tabIndex`, and ArrowLeft/ArrowRight/Home/End navigation.
5. **Edge-case wheel** — hub moved first in DOM, `aria-controls` added, closed items removed from tab order and the accessibility tree, Escape closes and returns focus to the hub, 44px minimum item height.
6. **Contact modal** — close control is now 44px tall; a short-viewport rule compresses padding/title/textarea so **Send message is above the fold** (verified at 700px height, no internal scroll required).
7. **Motion** — marquee now pauses on hover/focus (the old rule forced it to keep running); hero flow pauses on hover/focus.
8. **False affordances** — hover lift/brightness removed from the Ongoing-practice card, its phone mockups, and the approach cards.
9. **Mobile** — header icon targets raised 34 → 44px; native scrollbar hidden under the mobile hero gallery.
10. **Document titles** — per-route titles for home, SafeNav and CV.

**Deliberately not changed:** the missing mobile nav below 768px (needs a design decision, not a code patch), the duplicate `h1` variants (they are mutually exclusive at each breakpoint, so only one is ever exposed), 9–10px labels, the footer's content model, the stale URL hash, and the route-transition veil.

Verified after the fixes: type-check clean, production build clean, Lighthouse still **100 / 100 / 100** on home and SafeNav, no console errors.
