"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import { Badge } from "@/components/ui/badge";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { useTargetScrollProgress } from "@/hooks/use-target-scroll-progress";
import { JOURNEY_CHAPTERS } from "./journey-data";
import { JourneyChapterVisual } from "./JourneyChapterVisuals";

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;

export function CompanyJourneySection() {
  const railContainerRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const reduceMotion = usePrefersReducedMotion();

  const scrollYProgress = useTargetScrollProgress(railContainerRef, {
    startViewportFraction: 0.3,
    endViewportFraction: 0.7,
  });

  const railScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const railOpacity = useTransform(scrollYProgress, [0, 0.08], [0.25, 1]);
  const stageBarScaleX = useTransform(scrollYProgress, [0, 1], [0.25, 1]);

  // Measure actual rendered chapter DOM positions rather than assuming equal heights
  const measureActiveChapter = useCallback(() => {
    if (typeof window === "undefined") return;
    const refs = chapterRefs.current;
    const viewportTargetY = window.innerHeight * 0.42;

    let bestIndex = 0;
    let smallestDistance = Number.POSITIVE_INFINITY;

    for (let i = 0; i < JOURNEY_CHAPTERS.length; i += 1) {
      const el = refs[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();

      if (rect.top <= viewportTargetY && rect.bottom >= viewportTargetY) {
        bestIndex = i;
        smallestDistance = 0;
        break;
      }

      const centerY = (rect.top + rect.bottom) / 2;
      const distance = Math.abs(centerY - viewportTargetY);
      if (distance < smallestDistance) {
        smallestDistance = distance;
        bestIndex = i;
      }
    }

    setActiveChapter((prev) => (prev === bestIndex ? prev : bestIndex));
  }, []);

  useMotionValueEvent(scrollYProgress, "change", measureActiveChapter);

  useEffect(() => {
    measureActiveChapter();
    const container = railContainerRef.current;
    if (!container) return;

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measureActiveChapter);
      return () => window.removeEventListener("resize", measureActiveChapter);
    }

    const observer = new ResizeObserver(measureActiveChapter);
    observer.observe(container);
    return () => observer.disconnect();
  }, [measureActiveChapter]);

  const handleSelectChapter = (index: number) => {
    setActiveChapter(index);
    const el = chapterRefs.current[index];
    if (el) {
      el.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });
    }
  };

  const currentChapter = JOURNEY_CHAPTERS[activeChapter] ?? JOURNEY_CHAPTERS[0];

  return (
    <div className="w-full bg-background text-foreground py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: easeOutSmooth }}
          className="max-w-2xl mb-12 lg:mb-16"
        >
          <Badge variant="secondary" className="mb-3 font-semibold text-brand-indigo-text">
            How StudyMate AI Works
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl mb-4">
            From Scattered Notes to Structured Understanding
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Built by educators and technologists to replace fragmented revision with one calm, connected learning workflow.
          </p>
        </motion.div>

        {/* Two-column scrollytelling grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left column: Measured Chapter Narratives & Vertical Progress Rail */}
          <div ref={railContainerRef} className="relative lg:col-span-5 pl-9 sm:pl-11 space-y-12 lg:space-y-24">
            {/* Vertical track & MotionValue scaleY progress beam */}
            <div
              aria-hidden="true"
              className="absolute left-3.5 sm:left-4 top-2 bottom-2 w-[2px] bg-border overflow-hidden rounded-full"
            >
              <motion.div
                style={
                  reduceMotion
                    ? { scaleY: 1, opacity: 1 }
                    : { scaleY: railScaleY, opacity: railOpacity }
                }
                className="timeline-progress-beam h-full w-full origin-top bg-gradient-to-b from-primary via-brand-teal to-brand-teal rounded-full will-change-transform"
              />
            </div>

            {JOURNEY_CHAPTERS.map((chapter, index) => {
              const isActive = activeChapter === index || reduceMotion;
              const isCurrentStep = activeChapter === index;
              const accentDotClass =
                chapter.accent === "teal"
                  ? "bg-brand-teal border-brand-teal/40 shadow-[0_0_0_4px_rgba(15,118,110,0.14)] dark:bg-brand-teal-text dark:border-brand-teal-text/40 dark:shadow-[0_0_0_4px_rgba(45,212,191,0.2)]"
                  : "bg-primary border-primary/40 shadow-[0_0_0_4px_rgba(79,70,229,0.14)] dark:shadow-[0_0_0_4px_rgba(129,140,248,0.22)]";

              return (
                <article
                  key={chapter.id}
                  ref={(el) => {
                    chapterRefs.current[index] = el;
                  }}
                  className="relative"
                >
                  {/* Chapter Milestone Dot aligned on vertical rail */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-9 sm:-left-11 top-1 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-border bg-card shadow-2xs"
                  >
                    <span
                      className={`h-3 w-3 rounded-full border transition-colors duration-200 motion-reduce:transition-none ${
                        isActive ? accentDotClass : "bg-secondary border-border"
                      }`}
                    />
                  </div>

                  {/* Interactive accessible chapter heading trigger */}
                  <button
                    type="button"
                    onClick={() => handleSelectChapter(index)}
                    aria-current={isCurrentStep ? "step" : undefined}
                    className="group w-full text-left cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                  >
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-brand-indigo-text">
                        {chapter.step}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {chapter.label}
                      </span>
                    </div>
                    <h3
                      className={`text-xl sm:text-2xl font-bold tracking-tight transition-colors duration-200 motion-reduce:transition-none ${
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {chapter.title}
                    </h3>
                  </button>

                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-ink-body">
                    {chapter.description}
                  </p>

                  <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-secondary/70 px-3 py-1.5 text-xs font-medium text-foreground">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        chapter.accent === "teal" ? "bg-brand-teal dark:bg-brand-teal-text" : "bg-primary"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{chapter.highlight}</span>
                  </div>

                  {/* Mobile Compact Visual (one static/clean visual per chapter, no forced pinning) */}
                  <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-xs lg:hidden">
                    <JourneyChapterVisual
                      chapterId={chapter.id}
                      reduceMotion={reduceMotion}
                      isCompactMobile
                    />
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right column: Desktop Sticky Transformation Stage */}
          <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_12px_36px_rgba(24,24,27,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)]">
              {/* Stage Top Progress & Chapter Stepper */}
              <div className="border-b border-border bg-secondary/45 px-6 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div aria-live="polite" className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-brand-indigo-text">
                      {currentChapter.step} / 04
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {currentChapter.label}
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="Jump to journey chapter"
                    className="flex items-center gap-1.5"
                  >
                    {JOURNEY_CHAPTERS.map((chapter, idx) => {
                      const selected = idx === activeChapter;
                      return (
                        <button
                          key={chapter.id}
                          type="button"
                          onClick={() => handleSelectChapter(idx)}
                          aria-label={`Chapter ${chapter.step}: ${chapter.label}`}
                          aria-pressed={selected}
                          className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
                            selected
                              ? "bg-primary text-primary-foreground"
                              : "bg-card text-muted-foreground border border-border hover:text-foreground"
                          }`}
                        >
                          {chapter.step}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Continuous scroll-linked horizontal track progress */}
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-border">
                  <motion.div
                    style={reduceMotion ? { scaleX: 1 } : { scaleX: stageBarScaleX }}
                    className="timeline-progress-beam h-full w-full origin-left bg-gradient-to-r from-primary to-brand-teal will-change-transform"
                  />
                </div>
              </div>

              {/* Dynamic Visual Content Stage */}
              <div className="relative min-h-[430px] flex flex-col justify-center bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,rgba(79,70,229,0.04),transparent)] dark:bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,rgba(129,140,248,0.09),transparent)]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentChapter.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.22,
                      ease: easeOutSmooth,
                    }}
                    className="h-full w-full"
                  >
                    <JourneyChapterVisual
                      chapterId={currentChapter.id}
                      scrollYProgress={scrollYProgress}
                      reduceMotion={reduceMotion}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
