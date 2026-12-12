"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { CheckCircle2, Circle, MessageSquare, Network, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const tiltSpring = { stiffness: 180, damping: 24, mass: 0.6 };

export function HeroProductPreview() {
  const reduceMotion = usePrefersReducedMotion();
  const [canHoverTilt, setCanHoverTilt] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, tiltSpring);
  const smoothY = useSpring(pointerY, tiltSpring);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4.5, 4.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4.5, -4.5]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHoverTilt(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const enable3D = canHoverTilt && !reduceMotion;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enable3D) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      className="relative mx-auto w-full max-w-xl overflow-visible select-none"
      style={{ perspective: "1200px" }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="StudyMate AI workspace preview"
    >
      <motion.div
        style={
          enable3D
            ? {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
        className="relative overflow-visible"
      >
        {/* Main Workspace Card: Mind Map + Smart Summary */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-[0_12px_36px_rgba(24,24,27,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)]">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-border">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-indigo-subtle border border-brand-indigo-border text-brand-indigo-text">
                <Network className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  Neural Networks · Ch. 4
                </p>
                <p className="text-xs text-muted-foreground">Mind Map &amp; Smart Summary</p>
              </div>
            </div>
            <Badge variant="teal" className="shrink-0 font-medium">
              Study Workspace
            </Badge>
          </div>

          {/* Representative Mind Map Nodes */}
          <div className="mt-5 rounded-xl border border-border bg-secondary/70 p-4">
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-lg border border-brand-indigo-border bg-card px-3.5 py-1.5 text-xs font-semibold text-brand-indigo-text shadow-xs">
                Backpropagation
              </div>
              <div className="h-3 w-px bg-border" />
              <div className="grid w-full grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-border bg-card px-2 py-2 text-[11px] font-medium text-ink-body shadow-xs">
                  Forward Pass
                </div>
                <div className="rounded-lg border border-brand-teal-border bg-brand-teal-subtle px-2 py-2 text-[11px] font-medium text-brand-teal-text shadow-xs">
                  Loss Function
                </div>
                <div className="rounded-lg border border-border bg-card px-2 py-2 text-[11px] font-medium text-ink-body shadow-xs">
                  Gradient Step
                </div>
              </div>
            </div>
          </div>

          {/* Representative Smart Summary */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <FileText className="h-3.5 w-3.5 text-brand-teal-text" />
              <span>Key Takeaways</span>
            </div>
            <ul className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>Chain rule propagates error gradients backward layer by layer.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal dark:bg-brand-teal-text" />
                <span>Learning rate controls step size during parameter updates.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Foreground Floating Card: Study Todos */}
        <div
          style={enable3D ? { transform: "translateZ(26px)" } : undefined}
          className="mt-4 sm:mt-0 sm:ml-auto sm:-mt-8 sm:mr-2 sm:w-[78%] rounded-xl border border-border bg-card p-4 shadow-[0_14px_30px_rgba(24,24,27,0.08)] dark:shadow-[0_14px_30px_rgba(0,0,0,0.4)]"
        >
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-foreground">Today&apos;s Study Plan</span>
            <Badge variant="secondary" className="text-[11px] font-medium">
              Todos
            </Badge>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-secondary/60 px-2.5 py-1.5">
              <span className="flex items-center gap-2 text-muted-foreground line-through">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                Summarize lecture notes
              </span>
              <Badge variant="success" className="text-[10px] px-1.5 py-0">
                Done
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-indigo-border bg-brand-indigo-subtle/60 px-2.5 py-1.5">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <Circle className="h-3.5 w-3.5 text-brand-indigo-text shrink-0" />
                Review Mind Map branches
              </span>
              <span className="text-[10px] font-medium text-brand-indigo-text">Next</span>
            </div>
          </div>
        </div>

        {/* Subtle AI Tutor Status Pill */}
        <div
          style={enable3D ? { transform: "translateZ(36px)" } : undefined}
          className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-[0_8px_20px_rgba(24,24,27,0.06)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.35)] absolute -top-3.5 right-4"
        >
          <MessageSquare className="h-3.5 w-3.5 text-brand-teal-text" />
          <span>AI Study Chat</span>
        </div>
      </motion.div>
    </div>
  );
}
