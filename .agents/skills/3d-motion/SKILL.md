---
name: 3d-motion
description: Use this skill when designing, evaluating, or implementing 3D web animations and spatial visual experiences in this Next.js/React 19 codebase—including CSS 3D depth transforms, Three.js, React Three Fiber, Drei, WebGL lifecycle and GPU disposal, 3D asset optimisation, mobile performance, lazy loading, and 3D reduced-motion fallbacks.
---

# 3D Motion & Spatial Web Engineer

Design and implement purposeful, performant, accessible 3D web animations and interactive spatial experiences for StudyMate-AI without compromising Next.js App Router SSR, LCP, or mobile usability.

## 1. Scope, Boundaries & Installed Stack Baseline

- **Verified workspace baseline (`client/package.json` & `client/next.config.ts`):**
  - Next.js `^15.2.3` (App Router), React `^19.0.0`, Tailwind CSS `^4`, `motion@12.36.0`.
  - **No 3D/WebGL packages are currently installed** (`three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `@splinetool/*`, `cobe`, `ogl` are all absent).
- **Strict dependency rule:** Never install `three`, React Three Fiber, Drei, or any 3D package without explicit user approval and React 19 compatibility verification.
- **Specialist boundaries:**
  - **`animation-architect`:** Owns overall animation strategy, simplicity-first technology selection (2D Motion vs. CSS 3D vs. WebGL), and the mandatory Architecture Report for complex 3D experiences.
  - **`motion-react`:** Owns 2D DOM/SVG `motion/react` animations, variants, `AnimatePresence`, and Hero/Pricing DOM choreography.
  - **`advanced-scroll-motion`:** Owns complex scroll-driven DOM choreography (`useScroll`, sticky stages, horizontal tracks) and supplies `MotionValue`s (`scrollYProgress`) when a 3D scene scrubs with scroll.
  - **`3d-motion` (this skill):** Owns CSS 3D spatial depth compositions and WebGL/Three.js/R3F/Drei implementation, lazy client islands, GPU lifecycle & disposal, asset optimisation, mobile fallbacks, and 3D reduced-motion behaviour.

## 2. Technology Decision Gate (Simplicity First)

Always choose the lightest technology that genuinely achieves the product goal:

| Option | Use When | Trade-Offs & Project Rules |
| :--- | :--- | :--- |
| **2D `motion/react` or CSS** | Depth can be communicated with scale, blur, layering, and opacity. | Defer to `motion-react` / CSS; zero new dependencies. |
| **CSS 3D Transforms** (`perspective`, `transform-style: preserve-3d`, `rotateX/Y`, `translateZ`) | Card tilts, layered UI depth planes, floating badges, or subtle Hero spatial parallax. | **Available now (0 KB, SSR-safe).** Watch for `overflow-hidden` or `backdrop-blur` flattening `preserve-3d` and breaking `position: sticky`. |
| **Three.js (Imperative)** *(Not installed)* | Custom WebGL shaders, instanced particle fields, or non-DOM geometry where React reconciler overhead is unnecessary. | Requires explicit approval to install; manual `ResizeObserver`, `webglcontextlost`, and `.dispose()` lifecycle. |
| **React Three Fiber + Drei** *(Not installed)* | Declarative React-integrated 3D scenes, GLB models, interactive meshes, and camera rigs. | **React 19 requirement:** StudyMate-AI runs React 19 (`^19.0.0`). R3F v8 supports React 18 only—verify a React 19-compatible R3F major version and matching Drei release before proposing installation. |

**Never recommend WebGL/Three.js** when CSS 3D or 2D `motion/react` achieves the visual and interaction goal cleanly.

## 3. Next.js App Router, SSR & Lazy Loading Rules

- **Strict client islands (`ssr: false`):** Three.js and `<Canvas>` require browser APIs (`window`, `document`, WebGL2). Isolate every WebGL scene in a small `"use client"` leaf component and load it via `next/dynamic(() => import("./Scene"), { ssr: false, loading: () => <StaticFallback /> })`.
- **Zero LCP/CLS regression:**
  - Wrap the dynamic 3D slot in a fixed-aspect or explicit-height container (`aspect-*` / `min-h-*`) so page layout never shifts when the WebGL chunk loads.
  - Never block Hero `<h1>`, copy, or primary CTAs behind 3D chunk or `.glb` asset loading.
  - Never import `three`, `@react-three/fiber`, or `@react-three/drei` in `layout.tsx`, Server Components, or unrelated routes (`/pricing`, `/todos`, `/chat`).
- **Build config:** Check `client/next.config.ts` before adding Three.js/GLSL tooling (e.g., whether `transpilePackages` or asset rules are needed).

## 4. WebGL Lifecycle, GPU Memory & Scroll Bridging

- **Context budget:** Browsers cap active WebGL contexts (typically 8–16; stricter on mobile Safari). Limit to at most **1–2** active canvases per route.
- **Context loss & offscreen pausing:**
  - Listen for `webglcontextlost` (`e.preventDefault()`) and `webglcontextrestored`, showing a clean static fallback if context cannot be restored.
  - Pause offscreen render loops using `IntersectionObserver` (`frameloop={isVisible && !reduce ? "always" : "demand"}` or pausing `requestAnimationFrame`).
- **Explicit GPU disposal:** Dispose custom `BufferGeometry`, `Material`, `Texture`, `RenderTarget`, and `WebGLRenderer` instances on unmount to prevent GPU memory leaks across Next.js client navigations.
- **Zero-allocation frame loop:** Never allocate `new THREE.Vector3()`, `new THREE.Euler()`, or `setState` inside `useFrame` or `requestAnimationFrame`. Reuse module/ref-scoped math objects.
- **Pixel ratio & post-processing:** Cap `dpr={[1, 1.5]}` on mobile / `[1, 2]` on desktop. Avoid multi-pass post-processing (`Bloom`, `MeshTransmissionMaterial`, real-time `ContactShadows`) unless profiled on mid-tier mobile hardware.
- **Scroll-to-3D bridging (`advanced-scroll-motion` integration):** Pass `scrollYProgress: MotionValue<number>` from a parent DOM scroll stage into the 3D scene and read `scrollYProgress.get()` directly inside `useFrame` (or a `MotionValue` subscriber)—never copy scroll progress into React `useState`.

## 5. 3D Asset Optimisation, Lighting & Materials

- **Asset formats & compression:** Prefer binary `.glb` with Draco or Meshopt geometry compression and KTX2/Basis Universal GPU-compressed textures (never ship large raw PNGs/uncompressed `.gltf` scenes). Enforce strict triangle and payload budgets for Hero props.
- **Visual alignment:** Match StudyMate-AI's `#1E1C26` dark surface and purple/indigo/pink accent palette (`#8b5cf6`, `#6366f1`, `#ec4899`) rather than generic bright lighting presets.
- **Cheap lighting first:** Prefer baked lighting, lightweight matcaps, or unshadowed `MeshStandardMaterial` over real-time `castShadow` shadow maps and heavy HDR `Environment` maps on mobile.

## 6. Mobile Performance, Accessibility & Reduced Motion

- **Reduced motion (`usePrefersReducedMotion()`):**
  - Always consume StudyMate-AI's [usePrefersReducedMotion](file:///c:/Users/hp/Documents/Main%20Folder/My%20Projects/StudyMate-AI/client/src/hooks/use-prefers-reduced-motion.ts) (SSR-safe `useSyncExternalStore`, live-reactive to OS/DevTools `"change"` events) and CSS `@media (prefers-reduced-motion: reduce)`.
  - When reduced motion is active: stop continuous `useFrame` rotation, floating (`Float`), camera orbits, and scroll-driven 3D camera motion (`frameloop="demand"` at a composed resting pose, or render a static high-craft fallback image/SVG).
- **Keyboard, screen readers & touch:**
  - Mark purely decorative 3D canvases `aria-hidden="true"` and `tabIndex={-1}` so they do not trap focus.
  - For interactive 3D elements, provide keyboard equivalents or accessible DOM controls alongside pointer interaction.
  - Never let `OrbitControls` or drag handlers hijack vertical page scrolling (`touch-action: none` traps) on touch devices; disable zoom/pan or provide a static/CSS-3D fallback on small/coarse-pointer viewports (`pointer: coarse`).

## 7. Implementation Workflow

1. **Inspect:** Check `client/package.json`, `client/next.config.ts`, `usePrefersReducedMotion`, and parent layout/scroll containers.
2. **Gate simplicity:** Confirm whether 2D `motion/react` or CSS 3D solves the problem before proposing any WebGL/Three.js dependency.
3. **Request approval (if installing):** If Three.js/R3F/Drei is genuinely required, document bundle impact, React 19 compatibility, and asset budget, and wait for explicit approval before installing.
4. **Architect the island:** Build a `"use client"` leaf component loaded with `next/dynamic(..., { ssr: false })` inside a fixed-dimension wrapper with a static fallback.
5. **Implement safely:** Cap `dpr`, reuse math objects outside `useFrame`, dispose GPU resources on unmount, bridge `MotionValue`s without `useState`, and wire `usePrefersReducedMotion()`.
6. **Verify in browser:** Execute the checklist below and report **Verified** vs **Not tested** vs **Known limitation** honestly.

## 8. Production Verification Checklist

- **SSR & Hydration:** `0` hydration mismatches, zero `window` SSR errors, and zero CLS during dynamic chunk load.
- **Bundle isolation:** Confirm 3D chunks load only on routes rendering the 3D island (not in root bundle).
- **Lifecycle & GPU:** Navigate away and back rapidly; verify clean `dispose()` / no leaked `requestAnimationFrame` loops or WebGL context warnings.
- **Reduced motion (`prefers-reduced-motion: reduce`):** Verify both initial load and live DevTools toggle freeze 3D motion / switch to static pose or fallback cleanly.
- **Mobile & accessibility:** Test narrow touch viewport (no scroll trapping, smooth frame pacing) and keyboard `Tab` flow (no focus traps, proper `aria-hidden` on decorative scenes).
