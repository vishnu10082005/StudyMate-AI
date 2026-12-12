"use client";

/**
 * WebGL Resilience & Lifecycle Ownership:
 * - React ErrorBoundary catches synchronous renderer initialization or tree errors.
 * - R3F `<Canvas fallback={...}>` handles browsers without WebGL2 support.
 * - During `webglcontextlost`, `<Canvas>` stays mounted so `gl.domElement` keeps its
 *   `webglcontextrestored` listener; `<KnowledgeGraphFallback />` renders as an
 *   accessible overlay while rendering and pointer events are paused.
 * - Both context event listeners and the `IntersectionObserver` disconnect on unmount.
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { useTheme } from "next-themes";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { KnowledgeGraphFallback } from "./KnowledgeGraphFallback";
import { KnowledgeGraphScene } from "./KnowledgeGraphScene";

interface KnowledgeGraphCanvasProps {
  selectedNodeId: string;
  hoveredNodeId: string | null;
  onSelectNode: (id: string) => void;
  onHoverNode: (id: string | null) => void;
  scrollYProgress?: MotionValue<number>;
}

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function KnowledgeGraphCanvas({
  selectedNodeId,
  hoveredNodeId,
  onSelectNode,
  onHoverNode,
  scrollYProgress,
}: KnowledgeGraphCanvasProps) {
  const reduceMotion = usePrefersReducedMotion();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const containerRef = useRef<HTMLDivElement>(null);
  const cleanupContextListenersRef = useRef<(() => void) | null>(null);
  const invalidateRef = useRef<(() => void) | null>(null);

  const [isVisible, setIsVisible] = useState(true);
  const [isContextLost, setIsContextLost] = useState(false);

  // Pause rendering when scrolled offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Clean up WebGL context listeners on unmount
  useEffect(() => {
    return () => {
      cleanupContextListenersRef.current?.();
      cleanupContextListenersRef.current = null;
    };
  }, []);

  // Trigger a fresh demand frame when returning to visibility
  useEffect(() => {
    if (isVisible && !isContextLost) {
      invalidateRef.current?.();
    }
  }, [isVisible, isContextLost]);

  const handleCreated = useCallback((state: RootState) => {
    const { gl, invalidate } = state;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    invalidateRef.current = invalidate;

    cleanupContextListenersRef.current?.();

    const canvas = gl.domElement;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onHoverNode(null);
      setIsContextLost(true);
    };

    const handleContextRestored = () => {
      setIsContextLost(false);
      invalidateRef.current?.();
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    cleanupContextListenersRef.current = () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
    };
  }, [onHoverNode]);

  const fallbackUnsupported = (
    <KnowledgeGraphFallback
      selectedNodeId={selectedNodeId}
      onSelectNode={onSelectNode}
      statusNotice="Interactive 2D concept map (WebGL2 unavailable)"
    />
  );

  const frameloopMode: "always" | "demand" =
    isVisible && !reduceMotion && !isContextLost ? "always" : "demand";

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_75%_65%_at_50%_45%,rgba(79,70,229,0.06),transparent)] dark:bg-[radial-gradient(ellipse_75%_65%_at_50%_45%,rgba(129,140,248,0.12),transparent)]"
    >
      <CanvasErrorBoundary fallback={fallbackUnsupported}>
        <div
          aria-hidden={isContextLost ? true : undefined}
          className={isContextLost ? "pointer-events-none h-full w-full opacity-0" : "h-full w-full"}
          onPointerLeave={() => onHoverNode(null)}
        >
          <Canvas
            dpr={[1, 1.5]}
            frameloop={frameloopMode}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 0.22, 8.2], fov: 38, near: 0.1, far: 40 }}
            fallback={fallbackUnsupported}
            style={{ touchAction: "pan-y" }}
            onCreated={handleCreated}
            onPointerMissed={() => onHoverNode(null)}
          >
            <KnowledgeGraphScene
              selectedNodeId={selectedNodeId}
              hoveredNodeId={hoveredNodeId}
              onSelectNode={onSelectNode}
              onHoverNode={onHoverNode}
              reduceMotion={reduceMotion}
              isContextLost={isContextLost}
              isDark={isDark}
              scrollYProgress={scrollYProgress}
            />
          </Canvas>
        </div>
      </CanvasErrorBoundary>

      {/* Keep Canvas mounted underneath while overlaying accessible fallback during context loss */}
      {isContextLost && (
        <div className="absolute inset-0 z-10 bg-background/95">
          <KnowledgeGraphFallback
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
            statusNotice="Graphics context paused — interactive diagram active"
          />
        </div>
      )}
    </div>
  );
}
