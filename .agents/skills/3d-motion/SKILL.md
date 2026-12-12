---
name: 3d-motion
description: Use this skill when designing, evaluating, or implementing 3D web animations and spatial visual experiences in this Next.js/React 19 codebase—including CSS 3D depth transforms, Three.js, React Three Fiber, Drei, GLSL shaders, interactive 3D scenes, WebGL lifecycle and GPU disposal, 3D asset optimisation, mobile performance, lazy loading, and 3D reduced-motion fallbacks.
---

# 3D Motion & Spatial Web Engineer

Design and implement purposeful, performant, accessible 3D web animations and interactive spatial experiences for StudyMate-AI without compromising Next.js App Router SSR, LCP, or mobile usability.

## 1. Scope, Boundaries & Installed Stack Baseline

- **Verified workspace baseline:** Next.js `15.5.12` (App Router), React `19.2.4`, Tailwind CSS `4.2.1`, `motion` `12.36.0` (plus legacy `framer-motion` `12.36.0`).
- **No 3D/WebGL packages are currently installed** (`three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `@splinetool/*`, `cobe`, `ogl` are all absent).
- **Strict dependency rule:** Never install `three`, React Three Fiber, Drei, or any 3D package without explicit user approval and verified React 19 peer-dependency compatibility.
- **Specialist boundaries:**
  - **`animation-architect`:** Owns overall animation strategy, simplicity-first technology selection (2D Motion vs. CSS 3D vs. WebGL), and the mandatory Architecture Report for complex 3D experiences.
  - **`motion-react`:** Owns 2D DOM/SVG `motion/react` animations, variants, `AnimatePresence`, and standard UI transitions.
  - **`advanced-scroll-motion`:** Owns complex scroll-driven DOM choreography (`useScroll`, sticky stages, horizontal tracks) and supplies `MotionValue`s (`scrollYProgress`) when a 3D scene scrubs with scroll.
  - **`3d-motion` (this skill):** Owns CSS 3D spatial depth compositions, Three.js / React Three Fiber / Drei architecture, GLSL shaders, particles/instancing, camera/lighting, GPU lifecycle & disposal, asset optimisation, mobile fallbacks, and 3D reduced-motion behaviour.

## 2. Technology Selection Gate (Simplicity First)

Always choose the lightest technology that genuinely achieves the product goal:

| Option | Use When | Trade-Offs & Project Rules |
| :--- | :--- | :--- |
| **2D `motion/react` or CSS** | Depth can be communicated with scale, elevation shadows, layering, and opacity. | Defer to `motion-react` / CSS; zero new dependencies. |
| **CSS 3D Transforms** (`perspective`, `preserve-3d`, `rotateX/Y`, `translateZ`) | Card tilts, layered UI product previews, floating badges, or subtle Hero spatial depth. | **Available now (0 KB, SSR-safe).** Best fit for UI-centric depth; watch for `overflow-hidden` or `backdrop-blur` flattening `preserve-3d` and breaking `position: sticky`. |
| **Pre-rendered Video / Image Sequence** | Complex photorealistic or pre-baked 3D flythroughs without real-time user manipulation. | Predictable GPU cost and zero WebGL context usage; requires media compression (`webm`/`avif`) and `prefers-reduced-motion` static poster. |
| **2D Canvas (`<canvas>`)** | Lightweight 2D particle fields, ambient dot matrices, or custom 2D procedural backgrounds. | Lighter than WebGL when true 3D projection/lighting is unnecessary; still requires `dpr` capping, `ResizeObserver`, and `IntersectionObserver` pausing. |
| **Three.js (Imperative)** *(Not installed)* | Custom GLSL shaders, high-count `InstancedMesh` / `Points` particle fields, or non-DOM geometry where React reconciler overhead is unnecessary. | Requires explicit approval; manual `ResizeObserver`, `webglcontextlost`, and recursive `.dispose()` lifecycle. |
| **React Three Fiber + Drei** *(Not installed)* | Declarative React-integrated 3D scenes, `.glb` models, interactive meshes, and camera rigs. | **React 19 check required:** Verify React 19-compatible major versions of `@react-three/fiber` and `@react-three/drei` (R3F v8 is React 18 only) against the registry before proposing installation. |
| **Custom GLSL Shaders** *(Requires WebGL)* | Procedural surface waves, custom atmospheric gradients, or GPU-driven vertex displacement that standard materials cannot express. | High visual payoff with 1 draw call, but requires strict mobile precision (`mediump`), uniform discipline, and reduced-motion time freezing. |

**Never recommend WebGL/Three.js** when CSS 3D or 2D `motion/react` achieves the visual and interaction goal cleanly.

## 3. CSS 3D Engineering (Zero-Dependency Spatial Depth)

Use CSS 3D for interactive product previews, card tilts, and layered UI planes:

- **Hierarchy & properties:** Apply `perspective: 1000px`–`1200px` on the outer non-overflow-clipped wrapper (or `transformPerspective` on the tilting element), `transform-style: preserve-3d` on the tilting plane, and `translateZ(...)` on child layers for physical separation. Use `backface-visibility: hidden` on flipped cards or planes to prevent inverted bleed-through.
- **Zero-re-render pointer tilt:** Drive `rotateX` / `rotateY` with `useMotionValue` → `useSpring` → `useTransform` on `style`, never `useState` on `pointermove`. Keep tilt angles restrained (`±4deg` to `±8deg` for editorial UI).
- **Pointer reset & touch/reduced-motion safety:** Reset normalized `MotionValue`s to `0` on `onPointerLeave`. Disable pointer tilt on coarse touch devices (`window.matchMedia("(pointer: coarse)")`) and whenever `usePrefersReducedMotion()` is `true`.

```tsx
"use client";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

export function SpatialPreviewCard({ children }: { children: React.ReactNode }) {
  const reduce = usePrefersReducedMotion();
  const [isCoarse, setIsCoarse] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 220, damping: 24 });
  const sy = useSpring(py, { stiffness: 220, damping: 24 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-6, 6]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6]);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () => setIsCoarse(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const interactive = !reduce && !isCoarse;

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div
        onPointerMove={(e) => {
          if (!interactive) return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width - 0.5);
          py.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          px.set(0);
          py.set(0);
        }}
        style={interactive ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
        className="rounded-2xl border bg-card p-6 shadow-sm"
      >
        {children}
      </motion.div>
    </div>
  );
}
```

## 4. Three.js & React Three Fiber Architecture

*(Applies only after explicit approval to install 3D dependencies and verify React 19 peer compatibility.)*

- **Canvas configuration:** Set `dpr={[1, 1.5]}` (or `[1, 2]` on desktop), `gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}`, and `frameloop={isVisible && !reduce ? "always" : "demand"}` so offscreen or reduced-motion canvases do not burn GPU cycles.
- **Asset loading & resilience:** Wrap `<Canvas>` and `useGLTF` / `useTexture` trees in React `<Suspense fallback={<StaticFallback />}>` **and** a React `ErrorBoundary` so network/decoder failures or WebGL init errors degrade cleanly to a static visual without crashing the route. Call `useGLTF.preload(...)` only on routes that actually display the asset, and `useGLTF.clear(...)` when unloading route-specific heavy models.
- **Drei helpers:** Use Drei selectively (`Lightformer` + `Environment`, `Float` gated by `!reduce`, `useGLTF`, `Html` sparingly). Avoid stacking heavy post-processing (`EffectComposer`, `Bloom`, `MeshTransmissionMaterial`, real-time `ContactShadows`) on mobile budgets.
- **Resource ownership & disposal rules:**
  - **Component-owned vs. shared/cached resources:** Clearly distinguish resources created/owned by a component or scene (custom `BufferGeometry`, `ShaderMaterial`, procedural `DataTexture`, `WebGLRenderTarget`, or imperative `THREE.WebGLRenderer`) from shared or loader-cached assets (e.g., `useGLTF`, `useTexture`, or module-level shared geometries/materials).
  - **Never blindly dispose shared `useGLTF` assets on component unmount:** A `useGLTF` scene/asset is cached globally by URL across mounts/instances. Disposing its geometries, materials, or textures when one component unmounts corrupts other mounted instances or future mounts. Use the loader's cache lifecycle (`useGLTF.clear(url)`) only at route/scene teardown when the asset is no longer needed.
  - **Cloned materials, geometries & textures:** Calling `material.clone()` or `geometry.clone()` creates a component-owned instance that **must** be disposed on unmount—but note that `material.clone()` still references the original shared `Texture` instances. Dispose the cloned material/geometry without disposing shared textures unless the textures themselves were cloned or component-created.
  - **Prevent double-disposal in recursive cleanup:** Track disposed geometries, materials, and textures in a `Set` (or mark/exclude shared resources) so recursive scene traversal never disposes the same shared resource twice or touches loader-cached assets.
  - **Document ownership:** Every reusable 3D component must document in a brief comment which resources it owns and disposes vs. which shared/cached resources are managed externally.

```ts
// Reusable recursive disposal helper for COMPONENT-OWNED imperative Three.js trees
// (Do NOT pass shared/useGLTF-cached scenes here unless their cache is being evicted.)
export function disposeOwnedObject3D(
  root: THREE.Object3D,
  sharedResources: WeakSet<object> = new WeakSet()
) {
  const disposed = new Set<object>();

  root.traverse((obj) => {
    if ("geometry" in obj && obj.geometry instanceof THREE.BufferGeometry) {
      if (!sharedResources.has(obj.geometry) && !disposed.has(obj.geometry)) {
        obj.geometry.dispose();
        disposed.add(obj.geometry);
      }
    }
    if ("material" in obj && obj.material) {
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of materials) {
        if (sharedResources.has(mat) || disposed.has(mat)) continue;
        for (const value of Object.values(mat)) {
          if (
            value &&
            typeof value === "object" &&
            "isTexture" in value &&
            value.isTexture &&
            !sharedResources.has(value) &&
            !disposed.has(value)
          ) {
            (value as THREE.Texture).dispose();
            disposed.add(value);
          }
        }
        mat.dispose();
        disposed.add(mat);
      }
    }
  });
}
```

## 5. Camera, Lighting & StudyMate-AI Visual Identity

- **StudyMate-AI visual alignment:** Match the current **Warm Academic Editorial + Crisp Modern SaaS** light-first identity:
  - Surfaces & backdrop: Warm Ivory (`#FAF8F5`) and White (`#FFFFFF`), with `alpha: true` transparent canvases blending naturally into light pages instead of forcing dark cinematic boxes.
  - Accents: Royal Indigo / Violet (`#4F46E5`) as primary accent, Deep Teal (`#0F766E`) as secondary accent, and restrained lavender/teal gradients.
- **Camera choice:**
  - Use `PerspectiveCamera` (`fov: 35–45` to avoid wide-angle distortion on UI-adjacent props) for spatial Hero objects and depth parallax.
  - Use `OrthographicCamera` for isometric/diagrammatic study visuals where parallel lines must stay undistorted.
- **Lighting & colour management:**
  - Enable `ACESFilmicToneMapping` (`toneMappingExposure: 1.0–1.1`) and `SRGBColorSpace` for clean highlights on light backgrounds.
  - Prefer a lightweight **hemisphere light + 1 key directional light** (plus soft fill or procedural `<Environment resolution={256}>` with `<Lightformer>` panels) over real-time `castShadow` shadow maps or multi-megabyte HDRIs.
  - Choose `MeshStandardMaterial` (or unlit/matcap materials for stylized geometric icons) rather than expensive `MeshPhysicalMaterial` transmission unless strictly required.

## 6. Interactive 3D Scenes, Scroll Bridging & Animation Loops

- **Pointer normalisation & raycasting:** In R3F, read normalized coordinates (`[-1, 1]`) from `state.pointer` inside `useFrame` and handle mesh hits via `onPointerOver`, `onPointerOut`, and `onClick` (avoid attaching global `mousemove` listeners or building redundant `THREE.Raycaster` instances when R3F handles it). In imperative Three.js, normalize `(e.clientX - rect.left) / rect.width * 2 - 1` and `-((e.clientY - rect.top) / rect.height) * 2 + 1` for `Raycaster`.
- **Frame-rate-independent damping:** Never use `x += (target - x) * 0.1` (breaks between 60Hz and 120Hz displays). Use `THREE.MathUtils.damp(current, target, lambda, delta)` inside `useFrame((state, delta) => ...)` with `delta` clamped (e.g., `Math.min(delta, 0.05)`) to prevent jumps after tab switches.
- **Zero-allocation frame loop:** Never allocate `new THREE.Vector3()`, `new THREE.Euler()`, or call `setState` inside `useFrame` or `requestAnimationFrame`. Pre-allocate reusable math objects at module or `useRef` scope.
- **Scroll-to-3D bridging (`advanced-scroll-motion`):** Pass `scrollYProgress: MotionValue<number>` from a parent DOM scroll stage into the 3D scene and read `scrollYProgress.get()` directly inside `useFrame` (or a `useMotionValueEvent` subscriber). Never copy scroll progress into React `useState`.
- **Accessibility:** Mark purely decorative 3D canvases `aria-hidden="true"` and `tabIndex={-1}`. For interactive 3D widgets, provide keyboard-accessible DOM controls or arrow-key camera/state handlers alongside pointer/drag interactions, and avoid `OrbitControls` trapping vertical page touch scrolling.

## 7. Particles & Procedural Effects

- **Prefer `InstancedMesh` and `THREE.Points`:** Render hundreds or thousands of particles/nodes in **1 draw call** using `THREE.InstancedMesh` (for 3D shapes with shared geometry/material) or `THREE.Points` + `BufferGeometry` (`position`, `aScale`, `aColor` Float32Arrays). Never render hundreds of individual `<mesh>` React components.
- **Procedural motion:** Update instance matrices via a single reused `THREE.Object3D` dummy outside `useFrame` (`dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); mesh.instanceMatrix.needsUpdate = true`), or animate particle positions in a vertex shader so the CPU does zero per-particle loop work.
- **Mobile budgets:** Cap particle/instance counts on mobile/narrow viewports (e.g., `<= 400–800` GPU particles or `<= 60–120` instanced meshes) and keep total scene draw calls low (`<= 20–30` for Hero accents).

## 8. GLSL Shaders (Practical Reference)

Use `ShaderMaterial` when procedural waves, soft editorial gradients, or vertex displacement are cleaner in GLSL than multi-mesh geometry:

- **Vertex vs. Fragment:** Vertex shaders compute `gl_Position` and vertex displacement (`uTime`, `uPointer`, `uProgress`); fragment shaders compute final `gl_FragColor` using `vUv` and lighting/gradient math.
- **Mobile safety & reduced motion:** Declare `precision mediump float;` in fragment shaders for mobile GPU compatibility. Keep `uniforms` in a stable `useMemo` / `useRef` object (update `.value` in `useFrame`, never recreate the `uniforms` object). When `usePrefersReducedMotion()` is `true`, freeze `uTime` at a composed resting value (e.g., `0`) and zero out displacement amplitude.

```tsx
// Minimal ShaderMaterial uniform update pattern (R3F / Three.js)
const uniforms = useMemo(
  () => ({
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uColorPrimary: { value: new THREE.Color("#4F46E5") }, // Indigo
    uColorSecondary: { value: new THREE.Color("#0F766E") }, // Deep Teal
  }),
  []
);

useFrame((state, delta) => {
  if (reduce) return; // Freeze procedural shader motion under reduced motion
  uniforms.uTime.value += Math.min(delta, 0.05);
  uniforms.uPointer.value.set(
    THREE.MathUtils.damp(uniforms.uPointer.value.x, state.pointer.x, 6, delta),
    THREE.MathUtils.damp(uniforms.uPointer.value.y, state.pointer.y, 6, delta)
  );
});
```

## 9. Next.js App Router, Performance & Lifecycle Rules

- **Strict client islands (`ssr: false`):** Three.js and `<Canvas>` require `window`, `document`, and WebGL2. Isolate every WebGL scene in a small `"use client"` leaf component and load it via `next/dynamic(() => import("./Scene"), { ssr: false, loading: () => <StaticFallback /> })`.
- **Zero LCP/CLS regression:** Wrap the dynamic 3D slot in a fixed-aspect or explicit-height container (`aspect-*` / `min-h-*`). Never block Hero `<h1>`, primary copy, or CTAs behind 3D bundle or `.glb` loading. Never import `three`, `@react-three/fiber`, or `@react-three/drei` in `layout.tsx`, Server Components, or unrelated routes (`/pricing`, `/todos`, `/chat`).
- **Context budget & loss handling:** Limit to **1–2** active WebGL canvases per route. Listen for `webglcontextlost` (`e.preventDefault()`) and `webglcontextrestored` on `gl.domElement`, showing `<StaticFallback />` if context is lost. Pause offscreen loops with `IntersectionObserver`.
- **Asset optimisation:** Prefer binary `.glb` with Draco or Meshopt geometry compression and KTX2/Basis Universal textures; keep Hero `.glb` payloads small (`< 300–500 KB` compressed where practical) and host decoders reliably without fragile third-party CDN assumptions.
- **Reduced motion (`usePrefersReducedMotion()`):** Always use StudyMate-AI's [usePrefersReducedMotion](file:///c:/Users/hp/Documents/Main%20Folder/My%20Projects/StudyMate-AI/client/src/hooks/use-prefers-reduced-motion.ts) (`useSyncExternalStore`, SSR-safe, live-reactive) plus `@media (prefers-reduced-motion: reduce)`. When enabled, switch `<Canvas>` to `frameloop="demand"` at a composed resting pose or render the static fallback.

## 10. Implementation Workflow

1. **Inspect:** Check `client/package.json`, `client/next.config.ts`, `usePrefersReducedMotion`, and parent layout/scroll containers.
2. **Gate simplicity:** Confirm whether 2D `motion/react` or CSS 3D solves the problem before proposing any WebGL/Three.js dependency.
3. **Request approval (if installing):** Document bundle impact, React 19 compatibility, and asset budget, and wait for explicit approval before installing.
4. **Architect the island:** Build a `"use client"` leaf component loaded with `next/dynamic(..., { ssr: false })` inside a fixed-dimension wrapper with `ErrorBoundary`, `Suspense`, and a static fallback.
5. **Implement safely:** Align colours with StudyMate-AI's warm light-first palette (`#FAF8F5`, `#4F46E5`, `#0F766E`), cap `dpr`, use `THREE.MathUtils.damp`, reuse math objects, dispose GPU resources on unmount, and wire `usePrefersReducedMotion()`.
6. **Verify in browser:** Execute the checklist below and report **Verified** vs **Not tested** vs **Known limitation** honestly.

## 11. Production Verification Checklist

- **SSR & Hydration:** `0` hydration mismatches, zero `window` SSR errors, and zero CLS during dynamic chunk load.
- **Bundle isolation:** Confirm 3D chunks load only on routes rendering the 3D island (not in root bundle).
- **Lifecycle & GPU:** Navigate away and back rapidly; verify clean `dispose()` / no leaked `requestAnimationFrame` loops or WebGL context warnings.
- **Reduced motion (`prefers-reduced-motion: reduce`):** Verify both initial load and live DevTools toggle freeze 3D motion / switch to static pose or fallback cleanly.
- **Mobile & accessibility:** Test narrow touch viewport (no scroll trapping, smooth frame pacing) and keyboard `Tab` flow (no focus traps, proper `aria-hidden` on decorative scenes).