"use client";

import { useCallback, useEffect, useLayoutEffect, type RefObject } from "react";
import {
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  type MotionValue,
} from "motion/react";

interface TargetScrollOffsets {
  /** Viewport height fraction where target top aligns for progress = 0 (e.g. 0.3 = "start 30%", 1 = "start end"). */
  startViewportFraction: number;
  /** Viewport height fraction where target bottom aligns for progress = 1 (e.g. 0.7 = "end 70%", 0 = "end start"). */
  endViewportFraction: number;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Tracks a target element's viewport scroll progress in a MotionValue without
 * passing `target` to Motion 12.36.0's `useScroll`, avoiding its false-positive
 * dev warning on `document.scrollingElement` (`position: static`) while preserving
 * exact offset math, ResizeObserver responsiveness, and zero per-frame React renders.
 */
export function useTargetScrollProgress(
  targetRef: RefObject<HTMLElement | null>,
  { startViewportFraction, endViewportFraction }: TargetScrollOffsets
): MotionValue<number> {
  const { scrollY } = useScroll();
  const scrollYProgress = useMotionValue(0);

  const measureProgress = useCallback(() => {
    if (typeof window === "undefined") return;
    const el = targetRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    if (viewportHeight <= 0) return;

    const startEdge = viewportHeight * startViewportFraction;
    const endEdge = viewportHeight * endViewportFraction;
    const totalTravel = rect.height + startEdge - endEdge;

    const rawProgress =
      totalTravel <= 0
        ? rect.top <= startEdge
          ? 1
          : 0
        : (startEdge - rect.top) / totalTravel;

    const clamped = Math.min(1, Math.max(0, rawProgress));
    if (scrollYProgress.get() !== clamped) {
      scrollYProgress.set(clamped);
    }
  }, [targetRef, startViewportFraction, endViewportFraction, scrollYProgress]);

  useMotionValueEvent(scrollY, "change", measureProgress);

  useIsomorphicLayoutEffect(() => {
    measureProgress();

    const el = targetRef.current;
    if (!el || typeof window === "undefined") return;

    window.addEventListener("resize", measureProgress);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureProgress);
      observer.observe(el);
    }

    return () => {
      window.removeEventListener("resize", measureProgress);
      observer?.disconnect();
    };
  }, [targetRef, measureProgress]);

  return scrollYProgress;
}
