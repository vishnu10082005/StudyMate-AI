"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckSquare,
  MessageSquare,
  Network,
  Sparkles,
} from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { SpotlightButton } from "@/components/ui/spotlight-button";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import {
  SHOWCASE_FEATURES,
  type ShowcaseFeatureId,
} from "./feature-showcase-data";
import { FeatureShowcasePreview } from "./FeatureShowcasePreviews";

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;
const tiltSpring = { stiffness: 190, damping: 24, mass: 0.6 };

function getFeatureIcon(id: ShowcaseFeatureId) {
  switch (id) {
    case "ai-chat":
      return <MessageSquare className="h-5 w-5" aria-hidden="true" />;
    case "mind-maps":
      return <Network className="h-5 w-5" aria-hidden="true" />;
    case "smart-summaries":
      return <Sparkles className="h-5 w-5" aria-hidden="true" />;
    case "smart-todos":
      return <CheckSquare className="h-5 w-5" aria-hidden="true" />;
  }
}

export function FeatureShowcaseSection() {
  const [activeId, setActiveId] = useState<ShowcaseFeatureId>("ai-chat");
  const [canHoverTilt, setCanHoverTilt] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = usePrefersReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, tiltSpring);
  const smoothY = useSpring(pointerY, tiltSpring);

  // Max ±3.5deg pointer-responsive CSS 3D perspective
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-3.5, 3.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHoverTilt(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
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

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (index + 1) % SHOWCASE_FEATURES.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex =
        (index - 1 + SHOWCASE_FEATURES.length) % SHOWCASE_FEATURES.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = SHOWCASE_FEATURES.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetFeature = SHOWCASE_FEATURES[nextIndex];
      if (targetFeature) {
        setActiveId(targetFeature.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  const activeFeature =
    SHOWCASE_FEATURES.find((item) => item.id === activeId) ?? SHOWCASE_FEATURES[0];

  return (
    <section
      id="capabilities"
      aria-labelledby="feature-showcase-heading"
      className="bg-background py-20 border-t border-border"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: easeOutSmooth }}
          className="mx-auto mb-12 max-w-2xl text-center lg:mb-14"
        >
          <h2
            id="feature-showcase-heading"
            className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl"
          >
            Supercharge Your Learning Journey
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            Select any StudyMate AI tool below to explore how it works in practice before opening the workspace.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Accessible Feature Tabs + Selected Details on Desktop */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <LayoutGroup id="feature-showcase-tabs">
              <div
                role="tablist"
                aria-label="StudyMate AI core features"
                className="grid grid-cols-2 gap-2.5 lg:grid-cols-1 lg:gap-3"
              >
                {SHOWCASE_FEATURES.map((feature, index) => {
                  const isSelected = feature.id === activeFeature.id;
                  const isTeal = feature.accent === "teal";
                  const indicatorClass = isTeal
                    ? "border-brand-teal-border bg-brand-teal-subtle/75"
                    : "border-brand-indigo-border bg-brand-indigo-subtle/75";
                  const iconBoxClass = isSelected
                    ? isTeal
                      ? "border-brand-teal bg-brand-teal text-brand-teal-foreground"
                      : "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary/70 text-muted-foreground group-hover:text-foreground";

                  return (
                    <button
                      key={feature.id}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      id={`feature-tab-${feature.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`feature-panel-${feature.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => setActiveId(feature.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, index)}
                      className={`group relative flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-left transition-[border-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:items-start lg:p-4 ${
                        isSelected
                          ? "border-transparent shadow-xs"
                          : "border-border bg-card hover:border-border/90 hover:bg-secondary/35"
                      }`}
                    >
                      {isSelected && (
                        <motion.div
                          layoutId={
                            reduceMotion ? undefined : "feature-showcase-active-bg"
                          }
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                          className={`absolute inset-0 rounded-xl border ${indicatorClass}`}
                          aria-hidden="true"
                        />
                      )}

                      <span
                        className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 motion-reduce:transition-none lg:h-10 lg:w-10 ${iconBoxClass}`}
                      >
                        {getFeatureIcon(feature.id)}
                      </span>

                      <span className="relative z-10 min-w-0">
                        <span className="block text-sm font-semibold text-foreground lg:text-base">
                          <span className="lg:hidden">{feature.shortTitle}</span>
                          <span className="hidden lg:inline">{feature.title}</span>
                        </span>
                        <span className="mt-0.5 hidden text-xs leading-relaxed text-muted-foreground lg:block">
                          {feature.tagline}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            {/* Concise Verified Feature Summary & Route CTA */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <p className="text-sm leading-relaxed text-ink-body">
                {activeFeature.description}
              </p>
              <ul className="mt-3.5 space-y-2 text-xs text-muted-foreground sm:text-sm">
                {activeFeature.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        activeFeature.accent === "teal"
                          ? "bg-brand-teal dark:bg-brand-teal-text"
                          : "bg-primary"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-border">
                <SpotlightButton href={activeFeature.href} size="sm" className="font-semibold">
                  {activeFeature.ctaLabel}
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </SpotlightButton>
              </div>
            </div>
          </div>

          {/* Right Column: Fixed-Height CSS 3D Interactive Product Demonstration */}
          <div className="lg:col-span-7">
            <div
              style={{ perspective: "1100px" }}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className="w-full"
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
                role="tabpanel"
                id={`feature-panel-${activeFeature.id}`}
                aria-labelledby={`feature-tab-${activeFeature.id}`}
                tabIndex={0}
                className="relative flex min-h-[430px] flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-[0_12px_36px_rgba(24,24,27,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-6 lg:min-h-[465px]"
              >
                {/* Subtle elevated Z header strip */}
                <div
                  style={enable3D ? { transform: "translateZ(18px)" } : undefined}
                  className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/45 px-3.5 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        activeFeature.accent === "teal"
                          ? "bg-brand-teal dark:bg-brand-teal-text"
                          : "bg-primary"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-foreground">
                      {activeFeature.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Representative Preview
                  </span>
                </div>

                {/* Coordinated preview transition */}
                <div className="flex-1 flex flex-col">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeFeature.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.2,
                        ease: easeOutSmooth,
                      }}
                      className="flex-1 flex flex-col"
                    >
                      <FeatureShowcasePreview
                        featureId={activeFeature.id}
                        reduceMotion={reduceMotion}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
