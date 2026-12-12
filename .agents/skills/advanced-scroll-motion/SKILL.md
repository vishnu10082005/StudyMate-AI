---
name: advanced-scroll-motion
description: Use this skill when designing or engineering advanced scroll-driven animations in Next.js/React—including multi-section scroll choreography, scroll-progress timelines, multi-layer parallax and depth, sticky or pinned scroll storytelling, vertically controlled horizontal scroll galleries, and choosing between Motion scroll APIs, native CSS scroll-driven animations, or GSAP ScrollTrigger.
---

# Advanced Scroll-Driven Motion Architect & Engineer

Design and engineer purposeful, high-performance, responsive, and accessible advanced scroll-driven experiences for Next.js applications.

## 1. Expertise, Scope & Collaboration Boundaries

### In Scope
- **Scroll-triggered orchestration:** Intelligent section reveals, staggered multi-group sequences, direction-aware entry/exit (`useScroll` + `useVelocity` / thresholded `useMotionValueEvent`), and coordinated cross-section transitions.
- **Scroll-progress timelines:** Progress indicators, multi-stage keyframe mappings (`useTransform` across `[0, 1]` ranges), and scroll-linked opacity/scale/transform sequences.
- **Parallax & depth:** Multi-layer foreground/background motion separation, bounded depth hierarchies, and clipped visual containers without horizontal overflow.
- **Pinned & sticky storytelling:** Sticky viewport stages inside tall scroll tracks (`sticky top-0 h-dvh` inside `h-[N00vh]`), chaptered narratives, and multi-step content transitions driven by one scroll timeline.
- **Horizontal scroll experiences:** Vertically scrubbed horizontal tracks/galleries with dynamic width measurement and mobile-safe fallbacks.
- **Multi-element scroll choreography:** Synchronising headlines, imagery, SVG paths, and indicators from a single scroll source without component bloat.

### Out of Scope & Skill Coordination
- **`animation-architect`:** Owns overall site-wide motion strategy, non-scroll architecture, and general library governance. Coordinate with it for cross-app motion systems.
- **`motion-react`:** Owns standard Motion for React 2D DOM/SVG UI work (hover/tap/focus micro-interactions, `AnimatePresence` modals/lists, `layout`/`layoutId`, `useAnimate`, and simple isolated `whileInView` or single-element `useScroll` accents). Do not duplicate its general implementation manual here.
- **`3d-motion`:** Owns CSS 3D spatial depth scenes and WebGL/Three.js/React Three Fiber experiences. When a 3D scene scrubs with scroll, `advanced-scroll-motion` owns the DOM scroll container and `useScroll` `MotionValue` (`scrollYProgress`), passing the `MotionValue` to the `3d-motion` scene so `useFrame` reads `scrollYProgress.get()` directly without React re-renders.
- **This skill (`advanced-scroll-motion`):** Owns complex scroll-driven DOM design, scroll technology evaluation, sticky/pinned/horizontal geometry, multi-layer parallax, and scroll performance/responsive engineering.

## 2. Mandatory Project Inspection Before Designing

Verify the actual codebase rather than assuming installed packages or layouts:

1. **Dependencies & lockfiles:** Inspect `client/package.json` and `client/package-lock.json`.
   - *Verified current baseline:* Next.js `15.5.12` (App Router), React `19.2.4`, Tailwind CSS `4.2.1`, `motion` `12.36.0` (plus legacy `framer-motion` `12.36.0`). **`gsap`, `@gsap/react`, and `lenis` are NOT installed.**
   - Never assume GSAP, Lenis, or post-`12.36.0` Motion APIs exist; never install or upgrade packages without explicit approval.
2. **Existing scroll components:** Inspect existing scroll utilities (e.g., `client/src/components/ui/timeline.tsx`, `client/src/components/ui/tracing-beam.tsx`) and global styles (`globals.css`) to avoid duplicating logic or repeating existing pitfalls.
3. **Scroll container & CSS ancestors:** Check parent layouts (`layout.tsx`, `MainPage/page.tsx`) for fixed headers, scroll containers, or `overflow-hidden` / `transform` / `filter` rules that break `position: sticky`.
4. **Next.js boundaries:** Identify Server vs. Client Components so scroll hooks are isolated into minimal `"use client"` stage wrappers.

## 3. Design Quality Evaluation

Never add scroll motion merely for spectacle. Before recommending any scroll effect, answer:

1. What user comprehension or storytelling goal does this scroll motion serve?
2. Does it clarify spatial hierarchy or sequence rather than competing with reading?
3. Are movement ranges subtle, natural, and aligned with the product's visual identity?
4. Is the effect worth its layout, mobile UX, and maintenance cost?

**Avoid:** Excessive multi-axis parallax, motion-sickness-inducing zoom/tilt, artificial bounce on scrub, blocking essential content behind scroll completion, and trapping mobile users in artificially tall pinned tracks.

## 4. Technology Selection Decision Process

Compare implementation complexity, frame performance, maintainability, browser/Next.js compatibility, and dependency impact before selecting a tool:

| Option | Use When | Trade-Offs & Project Rules |
| :--- | :--- | :--- |
| **Motion for React** (`motion@12.36.0`, `"motion/react"`) | **Default choice in this repo** for React-integrated scroll progress (`useScroll`, `useTransform`, `useSpring`, `useVelocity`), sticky pinned chapters, horizontal tracks, and multi-element timeline sync. | Already installed (`12.36.0`); zero new deps; runs outside React re-renders via `MotionValue`s. Standardise new code on `"motion/react"`; do not migrate legacy `framer-motion` files unrequested. |
| **Native CSS Scroll-Driven** (`animation-timeline: scroll()` / `view()`, `animation-range`) | Single-element progress bars, subtle CSS-only parallax, or pure reveal effects decoupled from React state. | Zero JS overhead and off-main-thread execution, supported across modern Chrome/Edge/Safari/Firefox. Always wrap with `@supports (animation-timeline: scroll())` and `@media (prefers-reduced-motion: no-preference)` with a static fallback; unsuitable for complex JS orchestration or `useSpring` physics. |
| **GSAP + ScrollTrigger** *(Not currently installed)* | Only when requirements genuinely exceed CSS and Motion `useScroll`—e.g., complex multi-stage pinned timeline scrubbing with snap points or intricate multi-target DOM/SVG timeline choreography where CSS `sticky` breaks down. | **Not installed.** Never recommend GSAP out of popularity. Justify why `motion@12.36.0` or CSS cannot cleanly achieve the requirement before proposing installation. |
| **Smooth-scroll hijacking** (e.g., Lenis) *(Not installed)* | Almost never in productivity/study apps unless an editorial experience specifically demands damped virtual scrolling. | **Not installed.** Risks keyboard/trackpad/accessibility friction and mobile scroll inconsistencies; prefer native scroll + `useSpring` smoothing on animated layers. |

## 5. Engineering & Architecture Guidelines

### A. Verified Motion `12.36.0` Scroll Pipeline
- **`useScroll({ target, container, axis, offset, trackContentSize })`:** Tracks `scrollX`, `scrollY`, `scrollXProgress`, `scrollYProgress` as `MotionValue`s.
- **Zero-re-render binding:** Pipe `scrollYProgress` → `useTransform` (and optional `useSpring`) → `style={{ x, y, scaleX, scaleY, opacity }}`. Never copy scroll progress into `useState` every frame, and never read `.get()` inline inside JSX render props.
- **Discrete state changes only:** Use `useMotionValueEvent(scrollYProgress, "change", cb)` only to flip thresholded state (e.g., active chapter index) when it crosses a boundary.
- **Composited properties only:** Animate `transform` (`x`, `y`, `scale`, `scaleX`, `scaleY`, `rotate`) and `opacity`. For progress bars, use `scaleX` / `scaleY` with `origin-left` / `origin-top` rather than animating layout `width` / `height`.

### B. Pinned & Horizontal Scroll Geometry
- **Sticky stage pattern:** Use an outer tall scroll-track container (`relative h-[N00vh]` or calculated height) paired with a sticky viewport stage (`sticky top-0 h-dvh overflow-x-clip`).
- **Ancestor rule:** Never apply `overflow-hidden` to any ancestor between the `sticky` element and the viewport/scroll root—use `overflow-x-clip` when horizontal clipping is required so sticky positioning continues working.
- **Fixed-header clearance:** Account for fixed navbars (such as `MainPage`'s fixed `<header>`) using `top-*` offsets or internal padding so pinned headlines are never clipped.
- **Dynamic measurement & resize:** For horizontal tracks (`x: [0, -maxTravel]`), measure `trackRef.scrollWidth - containerRef.clientWidth` inside `useEffect` with a `ResizeObserver` (cleaning up on unmount) rather than hardcoding fragile percentages. Clamp negative travel to `0`.

### C. Next.js App Router & Hydration Safety
- **Minimal `"use client"` boundaries:** Keep route pages and static section copy as Server Components; isolate `useScroll` / `ResizeObserver` logic into small `"use client"` stage components that accept static RSC `children` or serialisable data.
- **Deterministic SSR:** Never read `window`, `document`, `innerHeight`, or `getBoundingClientRect()` during render. Initial SSR and hydration HTML must match identically (initial layout/measurements update inside `useEffect` / `ResizeObserver`).
- **No hydration mismatch from reduced motion:** Use StudyMate-AI's `usePrefersReducedMotion()` (`client/src/hooks/use-prefers-reduced-motion.ts`, `useSyncExternalStore` with `getServerSnapshot() => false`) rather than Motion's `useReducedMotion()` (`null` on SSR, non-reactive to live toggles). Where initial SSR inline styles start at `0` (such as progress tracks), pair with a CSS `@media (prefers-reduced-motion: reduce)` rule in `globals.css` (e.g. `.timeline-progress-beam`) so reduced-motion users see the complete static state from first paint without a pre-hydration flash.

### D. Reference Architecture Pattern (Pinned Horizontal Track with Mobile & Reduced-Motion Fallbacks)

*Verification status: Type-checked against installed `motion@12.36.0` and `@types/react` v19 in an isolated test; not yet browser-tested.*

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

export function HorizontalStoryTrack({ children }: { children: React.ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const [maxOffset, setMaxOffset] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const updateMode = () => setIsDesktop(mq.matches);
    const updateSize = () => {
      if (!trackRef.current || !sectionRef.current) return;
      setMaxOffset(Math.max(0, trackRef.current.scrollWidth - sectionRef.current.clientWidth));
    };
    updateMode();
    updateSize();
    mq.addEventListener("change", updateMode);
    const ro = new ResizeObserver(updateSize);
    if (trackRef.current) ro.observe(trackRef.current);
    if (sectionRef.current) ro.observe(sectionRef.current);
    return () => {
      mq.removeEventListener("change", updateMode);
      ro.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -maxOffset]);
  const enablePinned = isDesktop && !reduce && maxOffset > 0;

  return (
    <section
      ref={sectionRef}
      style={enablePinned ? { height: `calc(100dvh + ${maxOffset}px)` } : undefined}
      className="relative"
    >
      <div className={enablePinned ? "sticky top-0 flex h-dvh items-center overflow-x-clip" : "py-8"}>
        <motion.div
          ref={trackRef}
          style={enablePinned ? { x } : undefined}
          className={
            enablePinned
              ? "flex w-max shrink-0 gap-6 px-8 will-change-transform"
              : "flex gap-4 overflow-x-auto snap-x snap-mandatory px-4 pb-4"
          }
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}
```

> **SSR-to-client layout transition trade-off:** `isDesktop` starts `false` and `maxOffset` starts `0` so SSR and initial hydration match without errors. On desktop viewports, mounting flips `enablePinned` to `true`, switching from the unpinned layout to the tall sticky track. Keep horizontal tracks below the initial fold (or reserve matching container height) to avoid visible above-the-fold layout shifts.

### E. Multi-Chapter Vertical Pinned Storytelling
- **Single-timeline segmented ranges:** Drive 3–4 chapters from one `useScroll({ target: stageRef, offset: ["start start", "end end"] })` inside a `h-[300vh]`–`h-[400vh]` outer container with a `sticky top-0 h-dvh` stage.
- **Coordinated transitions:** Map each chapter's opacity and subtle `y` offset to non-overlapping/cross-fading `scrollYProgress` segments (e.g., Chapter 1 `[0, 0.25, 0.35]` → `[1, 1, 0]`, Chapter 2 `[0.28, 0.38, 0.62, 0.72]` → `[0, 1, 1, 0]`).
- **Discrete chapter indicator:** Update a chapter pill/nav index only on boundary crossings via `useMotionValueEvent(scrollYProgress, "change", (v) => ...)`—never store raw `v` in `useState`.
- **Reduced-motion & mobile fallback:** When `usePrefersReducedMotion()` is `true` (or on narrow `< md` screens), render chapters as a normal vertical stack with all content immediately visible instead of a pinned scroll trap.

### F. Bounded Parallax Media & Scroll-Scrubbed SVG `pathLength`
- **Bounded parallax framing:** Wrap parallax imagery in an `overflow-hidden` frame and overscale the inner `motion.div` (e.g., `scale-110` or `+12%` height) so `useTransform(scrollYProgress, [0, 1], ["-5%", "5%"])` never exposes empty frame edges. Halve travel on mobile and set `y: 0` when `usePrefersReducedMotion()` is `true`.
- **Scroll-scrubbed SVG `pathLength`:** Use `const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1])` on `<motion.path style={reduce ? { pathLength: 1 } : { pathLength }} />` for progress connectors or route lines without triggering React re-renders.

## 6. Responsive & Mobile Strategies

An animation that works on desktop but breaks or frustrates on mobile is not production-ready:

- **Use `dvh`, not `100vh`:** Prevent vertical jumps when mobile address bars expand/collapse.
- **Adapt pinned & horizontal tracks for touch:** On viewports `< md` (or narrow heights), fall back to native horizontal swipe carousels (`overflow-x-auto snap-x snap-mandatory`) or clean vertical stacks instead of long multi-screen vertical scroll pins.
- **Scale parallax amplitude down on mobile:** Narrow screens magnify horizontal/vertical bleed and motion discomfort; halve or disable parallax travel on small viewports.
- **Clean up listeners:** Always disconnect `ResizeObserver`, `IntersectionObserver`, media query listeners, and imperative `scroll()` cleanups on unmount.

## 7. Accessibility Requirements

- **Mandatory `usePrefersReducedMotion()` gating:** In `motion@12.36.0`, static `<MotionConfig reducedMotion="user">` suppresses mount-time declarative target/layout transitions, **not** `MotionValue` `style` bindings driven by `useScroll` + `useTransform` / `useSpring`, nor live preference toggles on mounted elements. Always check `usePrefersReducedMotion()` (`client/src/hooks/use-prefers-reduced-motion.ts`) explicitly: disable parallax drift, disable sticky horizontal scrubbing (fall back to scrollable/stacked flow), and keep opacity/content accessible immediately.
- **Keyboard navigation:** Ensure links/buttons inside horizontal or pinned sections remain reachable via `Tab` and visible when focused (`scroll-margin` / non-clipped focus rings); never hide focusable elements off-screen with `overflow: hidden` unless keyboard focus keeps them in view.
- **Touch parity:** Never assume scroll-wheel precision; test touch fling momentum and ensure interactive controls inside scrolling cards remain cleanly clickable.

## 8. Scroll Engineering Workflow

1. **Inspect:** Check `package.json`, `package-lock.json`, existing scroll components, CSS ancestors, and SSR boundaries.
2. **Evaluate design:** Confirm the scroll effect improves hierarchy or storytelling and stays restrained.
3. **Select technology:** Choose CSS scroll-driven, Motion `useScroll` (`12.36.0`), or escalate GSAP proposal with justification if uninstalled.
4. **Design geometry & fallbacks:** Define `offset` ranges, sticky track math, `ResizeObserver` sizing, and mobile/reduced-motion layouts upfront.
5. **Architect boundaries:** Isolate scroll hooks into thin `"use client"` wrappers; keep static content in Server Components.
6. **Implement cleanly:** Bind `MotionValue`s to composited `transform`/`opacity` properties only; avoid per-frame React state updates.
7. **Verify in browser:** Execute the checklist below across desktop, mobile, keyboard, and reduced motion.
8. **Report honestly:** Separate **Verified**, **Not tested**, **Known limitation**, and **Recommendation**.

## 9. Common Implementation Mistakes

- Placing `overflow-hidden` on an ancestor of a `position: sticky` stage (use `overflow-x-clip`).
- Reading `scrollYProgress.get()` during JSX render or syncing every scroll frame into `useState`.
- Animating layout `height` or `width` instead of GPU-composited `scaleY`/`scaleX`.
- Hardcoding horizontal `x` travel percentages (e.g., `"-75%"`) without measuring `scrollWidth` and handling resize.
- Assuming `<MotionConfig reducedMotion="user">` or Motion's `useReducedMotion()` disables `useScroll` + `useTransform` `style` bindings or updates live when OS/DevTools preferences toggle.
- Forcing desktop `300vh`–`400vh` scroll pins or multi-layer parallax onto small touch screens without a responsive fallback.
- Assuming `gsap` or `lenis` are installed, or recommending GSAP without verifying necessity.

## 10. Verification & Testing Checklist

Test actual browser behaviour before claiming success:

- **Desktop & mobile viewports:** Check pinned entry/exit points, fixed-header clearance, zero horizontal page overflow (`scrollWidth <= innerWidth`), and mobile fallback usability.
- **Resize & dynamic content:** Resize browser window and confirm `ResizeObserver` recalculates track bounds without clipping cards or leaving dead scroll space.
- **Reduced motion (`prefers-reduced-motion: reduce`):** Verify parallax, horizontal scrubbing, and pinned displacement are disabled and all content remains readable and navigable.
- **Keyboard & touch:** `Tab` through interactive controls inside sticky/horizontal stages (checking focus visibility and off-screen scroll visibility) and test touch scrolling.
- **Performance & stability:** Inspect DevTools Performance/Rendering for layout thrashing, dropped frames, unexpected CLS, and unmount cleanup during route navigation.
- **Hydration & console:** Confirm zero React hydration mismatches or console warnings across initial SSR load.
