---
name: motion-react
description: Use this skill when implementing React animations in this Next.js App Router codebase with Motion for React (`motion/react` or `motion/react-client`). Activate when writing motion components, variants, transitions, AnimatePresence enter/exit flows, layout or shared-element transitions, gestures, motion values, useAnimate sequences, or reduced-motion accessibility.
---

# Motion React Implementation Specialist

Implement purposeful, accessible, production-quality React animations using **Motion for React** inside this Next.js App Router application.

## 1. Scope, Boundaries & Version-Compatibility Policy

- **Your role:** Implement 2D DOM and SVG Motion for React animations cleanly after architecture/technology choices are clear.
- **Verified workspace baseline:** Next.js `15.5.12` (App Router under `client/src/app/`), React `19.2.4`, Tailwind CSS `4.2.1`, `tw-animate-css` `1.4.0`, `motion` `12.36.0`, `framer-motion` `12.36.0`, and Radix UI primitives (`client/src/components/ui/`).
- **Import standard:** Use `import { ... } from "motion/react"` (or `"motion/react-client"` for Server Component primitives, `"motion/react-m"` with `LazyMotion`) for **all new React animation code**. Existing files still mix `framer-motion` and `motion/react`—do not migrate legacy imports or uninstall dependencies unless explicitly requested.
- **Strict version-compatibility policy:**
  1. **Lockfile & installed package are source of truth:** Verify versions against `client/package.json` and `client/package-lock.json` (currently `motion@12.36.0`).
  2. **Do not trust online docs blindly:** Current online `motion.dev` documentation may describe APIs from newer releases. Treat links as reference only, never as proof of compatibility.
  3. **Verify before recommending:** Confirm every API, hook, prop, and option exists in the installed package's exports (`client/node_modules/motion/dist/`) and TypeScript declarations (`client/node_modules/framer-motion/dist/`, `client/node_modules/motion-dom/dist/`) or equivalent version-specific evidence.
  4. **No newer-release APIs or workaround upgrades:** Never use APIs introduced after `12.36.0` unless the dependency is intentionally upgraded and verified, and never recommend upgrading `motion` as a workaround for an unsupported API.
  5. **Adapt or mark unavailable:** If a current online example differs from `motion@12.36.0`, adapt it to the installed `12.36.0` API or explicitly report it as unavailable.
- **Specialist boundaries (do not duplicate other skills or claim uncreated skills exist):**
  - Architecture, strategy, and library choice belong to `animation-architect`.
  - If a task requires complex multi-timeline/pinned GSAP choreography, complex scroll storytelling, pinned sections, or advanced scroll choreography (`advanced-scroll-motion`), 3D/WebGL/CSS-3D spatial scenes (`3d-motion`), tactile micro-interaction system design (`micro-interactions`), or deep bundle/frame performance auditing (`animation-performance`), state the boundary clearly and delegate to or recommend the appropriate specialist without claiming uncreated skills exist unless discovered in the active registry. Simple, isolated scroll-linked effects using `useScroll`, `useTransform`, and `useSpring` remain within this skill's scope.

## 2. Motion Components & When to Use Them

- **Primitives:** HTML (`motion.div`, `motion.section`, `motion.button`, `motion.li`, `motion.span`, etc.) and SVG (`motion.svg`, `motion.path`, `motion.circle`, etc.).
- **Custom components (`motion.create`):** Wrap custom components with `motion.create(MyComponent)` (replaces legacy `motion(MyComponent)`). In React 19, `ref` is passed as a normal prop—forward both `ref` and `style` directly to the underlying DOM/SVG element.
- **Restraint rule:** Convert an element to `motion.*` **only** when it animates, propagates variants, or needs `layout` scale correction. Keep structural wrappers and static children as normal HTML elements.
- **Props & styling:** Combine `className` (Tailwind/CSS) for static styling and layout with Motion props (`initial`, `animate`, `exit`, `transition`, `variants`, `while*`, `layout`, `style` for `MotionValue`s).

## 3. Core Animation Capabilities

### A. Animation Fundamentals

- **`initial` / `animate` / `exit`:** Define mount start state, active target, and unmount exit target (inside `AnimatePresence`).
- **Initial suppression:** Pass `initial={false}` on `<motion.*>` or `<AnimatePresence>` to render immediately in the `animate` state on first mount and only animate subsequent state changes.
- **Keyframes & multi-property:** Pass arrays (e.g., `x: [0, 16, 0]`, `opacity: [0, 1, 1]`) paired with `transition={{ times: [0, 0.4, 1] }}`. Use `null` as the first keyframe (`[null, 1.05, 1]`) to start seamlessly from the current value.
- **Repeating & dynamic targets:** Use `repeat: Infinity`, `repeatType: "loop" | "reverse" | "mirror"`, and `repeatDelay` sparingly for purposeful indicators. Drive dynamic targets from React props/state or `MotionValue`s.

### B. Variants and Orchestration

- Define typed `Variants` objects outside the component (or in a shared variants module) to avoid object recreation and duplication.
- **Propagation:** Setting `initial="hidden"`, `animate="visible"`, `exit="exit"` on a parent `motion.*` element automatically propagates matching variant keys down to descendant `motion.*` elements that define `variants`.
- **Staggering (verified in `motion@12.36.0`):** Use `stagger()` from `"motion/react"` inside the parent's `transition.delayChildren`:
  - `delayChildren: stagger(0.06, { startDelay: 0.1, from: "first" | "last" | "center" | number, ease })`
  - *Version note:* In `motion@12.36.0`, `StaggerOptions` supports `startDelay`, `from`, and `ease` only (newer-doc options such as `grid` are unavailable in `12.36.0`). `staggerChildren` and `staggerDirection` are marked `@deprecated` in `12.36.0`; prefer `delayChildren: stagger(...)` for new code.
- **Sequencing:** Use `when: "beforeChildren"` or `"afterChildren"` in parent `transition` to sequence parent and child choreography.
- **Dynamic variants:** Define a variant key as `(customValue) => ({ ... })` and pass `custom={...}` on the component (and on `<AnimatePresence custom={...}>` so exiting components read the latest data).

### C. Transitions & Motion Physics

Choose timing based on intent—never pick arbitrary numbers:

- **Snappy feedback (buttons, switches, small popovers):** Tween `0.15–0.2s` with ease-out (`[0.22, 1, 0.36, 1]`) or crisp spring (`type: "spring", stiffness: 450, damping: 32`).
- **Entrances, drawers, cards:** Smooth tween `0.22–0.32s` or controlled spring (`type: "spring", stiffness: 320, damping: 28` or perceptual `{ type: "spring", duration: 0.35, bounce: 0.15 }`).
- **Exits:** Typically faster than entrances (`0.15–0.2s`, ease-in/ease-out) so UI feels responsive.
- **Per-property transitions:** Configure distinct physics per property: `transition={{ opacity: { duration: 0.18 }, y: { type: "spring", stiffness: 320, damping: 28 } }}`.
- **Natural motion:** Springs preserve velocity across interruptions automatically; avoid excessive `bounce` (> `0.3`) or under-damped oscillation in productivity UI.

### D. `AnimatePresence` & Exit Flows

- Wrap the conditional expression **outside** `{isOpen && <motion.div key="..." exit={...} />}`—never inside the conditionally rendered child.
- **Keys:** Every direct child (especially lists or swapped views) must have a unique, stable `key` (never an array index for removable items).
- **Modes:**
  - `mode="sync"` (default): Entering and exiting children animate simultaneously.
  - `mode="wait"`: Entering child waits until exiting child finishes (ideal for step wizards or swapped labels).
  - `mode="popLayout"`: Immediately pops exiting element out of document flow (`position: absolute`) so siblings reflow smoothly when paired with `layout`. Custom immediate children under `popLayout` must forward `ref` to their DOM node.
- **Coordination:** Use `propagate` on nested `AnimatePresence` when parent exits should trigger descendant exits, `onExitComplete` for post-exit hooks, and `useIsPresent()` / `usePresence()` (`[isPresent, safeToRemove]`) / `usePresenceData()` when custom exit cleanup or presence state is needed.
- **Why exits fail:** Missing `key`, `AnimatePresence` placed inside the conditional branch, non-DOM custom child missing `ref` in `popLayout`, missing `exit` prop, or competing CSS `display: none` / `tw-animate-css` exit rules.

### E. Layout Animations

- **`layout`:** Animates size and position changes caused by React state via performant CSS transform projection (`layout`, `layout="position"`, `layout="size"`, `layout="preserve-aspect"`).
- **`layoutId` & `<LayoutGroup id="...">`:** Morphs a shared element across conditional mounts (e.g., active tab indicator, card-to-panel). Always scope independent widgets with `<LayoutGroup id="...">` so identical `layoutId`s in different trees never collide.
- **Preventing distortion & conflicts:** Parent scaling distorts child text/images unless immediate child containers/text also carry `layout` (for scale correction), or the parent uses `layout="position"`. Avoid `layout` when a simple CSS transition or grid-row transition works cleanly. Never pair `layout` with CSS `transition-all` on the same element.
- **List reordering:** Use `Reorder.Group` (`values`, `onReorder`, `axis`) + `Reorder.Item` (`key`, `value`) for drag-to-reorder lists, or `layout` with `AnimatePresence mode="popLayout"` for filter/insert/delete lists.

### F. Gestures & Interactive Motion

- **Props:** `whileHover`, `whileTap`, `whileFocus`, `whileDrag`, `whileInView`.
- **Events & controls:** `onHoverStart` / `onHoverEnd`, `onTap` / `onTapStart` / `onTapCancel`, `onPan` / `onPanStart` / `onPanEnd`, `drag` (`true | "x" | "y"`), `dragConstraints` (pixel box `{ top, left, right, bottom }` or container `ref`), `dragElastic`, `useDragControls` (for handle-initiated drag).
- **Accessibility & device rules:**
  - Treat `whileHover` as enhancement only—touch devices lack conventional hover, so never hide essential actions or information behind hover.
  - Keep interactive targets on semantic `<button>` / `<a>` elements, pair `whileHover` with `whileFocus` / `:focus-visible`, and provide button/keyboard equivalents for drag interactions.
  - Prevent gesture leakage inside clickable cards by isolating interactive handlers or stopping pointer propagation on nested controls.
  - **`whileTap` `tabindex="0"` side effect (`motion@12.36.0`):** When `tabIndex` is `undefined` and `whileTap`, `onTap`, or `onTapStart` is truthy, Motion injects `tabIndex = 0` onto the DOM element. Never gate `whileTap` using a hook whose SSR and initial client values differ (such as Motion's `useReducedMotion()`), or SSR will emit `tabindex="0"` while reduced-motion hydration omits it. Use StudyMate-AI's SSR-safe `usePrefersReducedMotion()` hook (or CSS `motion-safe:` micro-feedback on native `<button>`s).

### G. Motion Values, Hooks & Imperative Animation

- **`MotionValue`s (`useMotionValue`, `useTransform`, `useSpring`, `useVelocity`, `useMotionValueEvent`):**
  - Store fast-changing numbers/strings outside React state so updates via `style={{ x, opacity }}` run without triggering React re-renders.
  - Derive values declaratively with `useTransform(source, inputRange, outputRange)` or smooth them with `useSpring(source, config)`. Track speed with `useVelocity(value)`.
  - Read values reactively on change using `useMotionValueEvent(value, "change", cb)` (automatically unsubscribes on unmount).
- **`useAnimate` (imperative):**
  - `[scope, animate] = useAnimate()` scopes selectors strictly to `scope` (never query global `document` selectors).
  - Use `useAnimate` for complex async/event-driven sequences (`await animate(...)`) or chaining controls (`const controls = animate(...); controls.stop()`). Motion automatically cleans up scoped animations on unmount.
  - Prefer declarative `initial`/`animate`/`variants` for standard UI state; reserve `useAnimate` for sequences that cannot be expressed cleanly as state-driven variants.

### H. Scroll-Triggered & Isolated Scroll-Linked Motion + Bundle Optimisation

- **In-scope scroll motion (verified in `motion@12.36.0`):**
  - Use `whileInView` with `viewport={{ once: true, amount: 0.25 }}` (or `margin`) for simple scroll reveals, and `useInView(ref, { once: true, amount, margin })` when non-Motion UI logic needs visibility state.
  - Use `useScroll({ target, container, offset })` paired with `useTransform` (and optionally `useSpring`) for **simple, isolated scroll-linked effects** (such as a single hero illustration drifting gently on scroll). Always gate the resulting `style` `MotionValue` binding with `usePrefersReducedMotion()` (`@/hooks/use-prefers-reduced-motion`).
- **Out-of-scope scroll work:** Do not implement complex scroll storytelling, pinned sections, or advanced multi-element scroll choreography here—defer to `advanced-scroll-motion`.
- **`MotionConfig` & `LazyMotion`:**
  - Wrap client subtrees with `<MotionConfig reducedMotion="user">` (and optional default `transition`).
  - Use `<LazyMotion features={domAnimation} strict>` (or `domMax` when drag/pan/layout are needed) with `import * as m from "motion/react-m"` only when bundle size warrants it. Do not reflexively convert every file to `LazyMotion`; `strict` catches accidental `motion.*` imports inside the tree.
  - Do not use paid Motion+ or early-access APIs unless explicitly requested and licensed.

## 4. Next.js App Router Implementation Rules

- **Keep `"use client"` minimal:** Never mark an entire route page or layout `"use client"` solely for animation. Extract small leaf Client Components for animated UI.
- **`motion/react` vs `motion/react-client`:**
  - Use `"motion/react"` inside `"use client"` leaf components whenever animations need React hooks (`useState`, `useEffect`, `useMotionValue`, `useAnimate`), `usePrefersReducedMotion()` (`@/hooks/use-prefers-reduced-motion`), event handlers, `AnimatePresence`, `LayoutGroup`, or `MotionConfig`.
  - Use `import * as motion from "motion/react-client"` inside React Server Components **only** for declarative `motion.*` tag primitives with serializable props (`initial`, `animate`, `whileHover`, `whileInView`, `transition`). Note: in `motion@12.36.0`, `motion/react-client` only exports HTML/SVG element components (not `motion.create`, `AnimatePresence`, or hooks) and does **not** make parent Server Components interactive.
- **Hydration & SSR safety:** Keep initial render markup deterministic (`initial` props or CSS classes must match SSR output). Never read `window`, `document`, `innerWidth`, or `matchMedia`, and never call `Math.random()` or `Date.now()` during render (for particles or ambient effects, use module-level deterministic constants or generate values post-mount in `useEffect`). Read DOM measurements inside `useEffect`, `useInView`, or event handlers.

## 5. Integrating with Tailwind CSS v4, `tw-animate-css` & Radix UI

- **Single driver per property:** Never animate `transform`, `opacity`, or `scale` on the same element with both Tailwind (`transition-all`, `duration-*`), `tw-animate-css` (`animate-in`, `animate-out`), and Motion props (`animate`, `whileHover`, `layout`). Remove conflicting CSS transition/animation classes when Motion owns that element.
- **Radix UI (`client/src/components/ui/`):**
  - Components like `dialog.tsx` use `data-[state=open]` / `data-[state=closed]` with `tw-animate-css` and CSS centering transforms (`translate-x-[-50%] translate-y-[-50%]`).
  - **Keep Radix for state/accessibility:** Never replace Radix's keyboard handling, focus trap, Escape dismissal, or ARIA attributes.
  - **When adding Motion to Radix overlays/dialogs:** Lift `open` state, pass `forceMount` to `Portal`/`Overlay`/`Content` inside `<AnimatePresence>`, strip `animate-in`/`animate-out` classes from the Motion-animated surface, and animate an inner `<motion.div>` (or isolate CSS `translate-[-50%]` positioning on an outer wrapper) so Motion `x`/`y`/`scale` transforms never overwrite Radix centering.

## 6. Accessibility & Quality Rules

- **Reduced motion (StudyMate-AI architecture):**
  - Root `MotionPreferencesProvider` (`client/src/components/providers/motion-provider.tsx`) provides static `<MotionConfig reducedMotion="user">` in `layout.tsx` as the mount-time baseline for declarative positional/layout targets (never dynamically toggle `reducedMotion` on root `MotionConfig` with an SSR-false hook, because `VisualElement` caches `shouldReduceMotion` on mount).
  - **Use `usePrefersReducedMotion()` (`client/src/hooks/use-prefers-reduced-motion.ts`) instead of Motion's `useReducedMotion()`:** StudyMate-AI's hook uses React 19 `useSyncExternalStore` (`getServerSnapshot() => false`) with a single shared `matchMedia` `"change"` listener—avoiding SSR `null`-vs-boolean hydration mismatches and updating live when OS/DevTools preferences change without refresh. Use `getPrefersReducedMotion()` in imperative callbacks/handlers.
  - **Immediate visibility under reduced motion:** For reduced-motion users, render primary hero/section content immediately (`opacity: 1, y: 0, duration: 0`) rather than running opacity entrance animations. Pair with Tailwind `motion-reduce:` / `motion-safe:` and `globals.css` `@media (prefers-reduced-motion: reduce)` rules.
  - **Mandatory check for `MotionValue`-driven animations:** Explicitly check `usePrefersReducedMotion()` and bypass/disable transform `style` bindings (such as `style={reduce ? staticStyle : { y }}` from `useScroll` + `useTransform`/`useSpring` or manual `MotionValue` updates). In `motion@12.36.0`, `<MotionConfig reducedMotion="user">` suppresses mount-time target-based positional/layout animations, **not** arbitrary external `MotionValue` updates bound via `style`.
- **Never block content:** Essential text, navigation, and controls must remain readable and usable even if an animation has not run or reduced motion is enabled.
- **Avoid:** Wrapper bloat, `transition-all` clashes, storing animation frame numbers in `useState`, random spring physics, layout shifts (CLS), and hover-gated core functionality.

## 7. Concise Implementation Examples

Use TypeScript and App Router conventions (`"use client"` only on interactive leaves; keep non-animated siblings static).

### 1. Animated Banner (RSC-friendly with `motion/react-client`) vs. Primary Hero

> **RSC limitation:** `motion/react-client` cannot call `usePrefersReducedMotion()`. Under `<MotionConfig reducedMotion="user">`, positional motion (`y`) is suppressed on mount, **but `opacity: 0 → 1` still animates** and live OS toggles are not observed. For primary Hero headings and above-the-fold CTAs that must be immediately visible (`opacity: 1, y: 0`) under reduced motion, prefer a thin `"use client"` leaf using `usePrefersReducedMotion()`.

```tsx
// Server Component (suitable only for non-critical decorative/secondary entrances)
import * as motion from "motion/react-client";

export function SecondaryBanner() {
  return (
    <section className="py-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4"
      >
        <h2 className="text-3xl font-bold tracking-tight">Study Smarter</h2>
        <p className="text-muted-foreground max-w-xl">
          Static inner elements stay plain HTML for minimal overhead.
        </p>
      </motion.div>
    </section>
  );
}
```

### 2. Staggered Content Reveal (Motion v12 `stagger`)

```tsx
"use client";
import { motion, stagger, type Variants } from "motion/react";

const listVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { delayChildren: stagger(0.06, { startDelay: 0.05 }) } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } },
};

export function FeatureGrid({ items }: { items: { id: string; title: string }[] }) {
  return (
    <motion.ul
      variants={listVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className="grid gap-4 sm:grid-cols-3"
    >
      {items.map((item) => (
        <motion.li key={item.id} variants={itemVariants} className="rounded-lg border p-4">
          {item.title}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

### 3. Animated Button Interaction (Accessible + Reduced Motion)

```tsx
"use client";
import { motion, type HTMLMotionProps } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

export function MotionButton({ children, className, ...props }: HTMLMotionProps<"button">) {
  const reduce = usePrefersReducedMotion();
  return (
    <motion.button
      whileHover={reduce ? undefined : { scale: 1.02 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      whileFocus={{ boxShadow: "0 0 0 2px var(--ring)" }}
      transition={{ type: "spring", stiffness: 450, damping: 30 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
```

### 4. Modal Enter and Exit (Radix Dialog + `AnimatePresence`)

```tsx
"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";

export function AnimatedDialog({ open, onOpenChange, title, children }: {
  open: boolean; onOpenChange: (v: boolean) => void; title: string; children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 bg-black/50"
              />
            </Dialog.Overlay>
            {/* Omit tw-animate-css animate-in/animate-out classes; outer wrapper keeps CSS centering */}
            <Dialog.Content forceMount className="fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 outline-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="bg-background rounded-lg border p-6 shadow-lg"
              >
                <Dialog.Title className="font-semibold">{title}</Dialog.Title>
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
```

### 5. Expandable Component

```tsx
"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export function ExpandableNote({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border">
      <button
        type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between p-4 text-left font-medium"
      >
        <span>{label}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>▾</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

### 6. Shared Layout Transition (`LayoutGroup` + `layoutId`)

```tsx
"use client";
import { LayoutGroup, motion } from "motion/react";

export function SegmentedTabs({ tabs, active, onSelect }: {
  tabs: string[]; active: string; onSelect: (t: string) => void;
}) {
  return (
    <LayoutGroup id="study-tabs">
      <div role="tablist" className="bg-muted inline-flex rounded-lg p-1">
        {tabs.map((tab) => (
          <button
            key={tab} role="tab" aria-selected={active === tab} onClick={() => onSelect(tab)}
            className="relative px-3 py-1.5 text-sm font-medium"
          >
            {active === tab && (
              <motion.span
                layoutId="tab-pill"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="bg-background absolute inset-0 rounded-md shadow-xs"
              />
            )}
            <span className="relative z-10">{tab}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}
```

### 7. Draggable Element (Bounded + Keyboard Accessible)

```tsx
"use client";
import { useRef } from "react";
import { motion, useMotionValue } from "motion/react";

export function DraggableNoteCard() {
  const boundsRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  return (
    <div ref={boundsRef} className="relative h-56 w-full rounded-xl border p-4">
      <motion.div
        drag dragConstraints={boundsRef} dragElastic={0.15}
        whileDrag={{ scale: 1.03, cursor: "grabbing" }}
        style={{ x, y }}
        tabIndex={0}
        aria-label="Draggable card, use arrow keys to nudge"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") x.set(x.get() + 16);
          if (e.key === "ArrowLeft") x.set(x.get() - 16);
          if (e.key === "ArrowDown") y.set(y.get() + 16);
          if (e.key === "ArrowUp") y.set(y.get() - 16);
        }}
        className="bg-card inline-block cursor-grab rounded-lg border p-3 shadow-sm"
      >
        Drag or nudge
      </motion.div>
    </div>
  );
}
```

### 8. Scroll-Triggered Section Reveal (Reduced-Motion Safe)

```tsx
"use client";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

export function RevealSection({ children }: { children: React.ReactNode }) {
  const reduce = usePrefersReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={reduce ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}
```

### 9. Animated List Insertion and Removal (`popLayout`)

```tsx
"use client";
import { AnimatePresence, motion } from "motion/react";

export function AnimatedTaskList({ items, onRemove }: {
  items: { id: string; label: string }[]; onRemove: (id: string) => void;
}) {
  return (
    <ul className="space-y-2">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.id} layout
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-between rounded-md border p-3"
          >
            <span>{item.label}</span>
            <button type="button" onClick={() => onRemove(item.id)}>Remove</button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
```

### 10. Reusable Animation Variants Module

```ts
// e.g. src/lib/motion-variants.ts (pure data — safe to import anywhere)
import type { Transition, Variants } from "motion/react";

export const snappySpring: Transition = { type: "spring", stiffness: 420, damping: 32 };
export const easeOutSmooth = [0.22, 1, 0.36, 1] as const;

export const slideFadeVariant: Variants = {
  hidden: (yOffset: number = 12) => ({ opacity: 0, y: yOffset }),
  visible: { opacity: 1, y: 0, transition: { duration: 0.26, ease: easeOutSmooth } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.16, ease: easeOutSmooth } },
};
```

## 8. Execution Workflow

1. Understand the requested animation and inspect the target component(s).
2. Check existing code, imports (`motion/react` vs `framer-motion`), reusable patterns, and verify the installed `motion` version (`client/package-lock.json`) and its TypeScript declarations/exports before choosing APIs.
3. Confirm Motion for React is the right tool (defer to CSS/`tw-animate-css` or flag specialist boundaries if not).
4. Choose the minimal pattern: declarative props, variants, gestures, `layout`, `MotionValue` hooks, or `useAnimate`.
5. Determine the smallest Client Component boundary (`"use client"` leaf vs `motion/react-client` in RSC).
6. Implement the smallest maintainable solution on `motion/react`.
7. Integrate cleanly with Tailwind CSS and Radix UI (no competing property drivers).
8. Verify actual browser behaviour.
9. Check accessibility (`prefers-reduced-motion`, keyboard, touch), responsiveness, and performance.
10. Report changed files, implementation choices, tests run, and unverified areas.

## 9. Verification & Reporting Standard

When testing in a real browser, verify:

- Initial mount/render and hydration (zero console or hydration warnings).
- Hover, tap, focus, and drag states (plus keyboard/touch equivalents).
- Enter/exit transitions and mid-animation interruption.
- Responsive breakpoints (desktop and mobile) and zero unexpected layout shifts (CLS).
- `prefers-reduced-motion: reduce` emulation.
- Component mount/unmount cleanup (no leaked listeners or stuck exits).

**Reporting rule:** Never claim an animation was tested unless actually executed. Always separate output into: **Verified** / **Not tested** / **Known limitation** / **Recommendation**.

## 10. Official Documentation Reference (Non-Authoritative vs. Installed Version)

The installed `motion` version in `client/package-lock.json` (`12.36.0`) and its local TypeScript declarations/exports are the authoritative source of truth. Keep the official `motion.dev` links below for conceptual reference, **not** as proof of compatibility with the installed version (online docs may reflect newer releases). Adapt any differing doc example to `12.36.0` or mark unavailable APIs explicitly without recommending package upgrades as a workaround:

- React overview & install: `https://motion.dev/docs/react`, `https://motion.dev/docs/react-installation`
- Components & animation: `https://motion.dev/docs/react-motion-component`, `https://motion.dev/docs/react-animation`
- Transitions & orchestration: `https://motion.dev/docs/react-transitions`
- AnimatePresence & layout: `https://motion.dev/docs/react-animate-presence`, `https://motion.dev/docs/react-layout-animations`
- Gestures & hooks: `https://motion.dev/docs/react-gestures`, `https://motion.dev/docs/react-use-transform`, `https://motion.dev/docs/react-use-spring`
- Accessibility & bundle size: `https://motion.dev/docs/react-accessibility`, `https://motion.dev/docs/react-lazy-motion`
