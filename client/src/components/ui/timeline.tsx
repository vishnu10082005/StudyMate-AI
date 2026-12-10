"use client";
import {
  useInView,
  useScroll,
  useTransform,
  motion,
  type Variants,
} from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;

const timelineMarkerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.28, ease: easeOutSmooth },
  },
};

const timelineContentVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: easeOutSmooth },
  },
};

const timelineReducedVariants: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0 },
  },
};

function TimelineItem({
  item,
  reduceMotion,
}: {
  item: TimelineEntry;
  reduceMotion: boolean;
}) {
  const itemRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(itemRef, {
    margin: "-30% 0px -45% 0px",
  });
  const isHighlighted = reduceMotion || isInView;

  return (
    <div
      ref={itemRef}
      className="flex justify-start pt-10 md:pt-40 md:gap-10"
    >
      <motion.div
        variants={reduceMotion ? timelineReducedVariants : timelineMarkerVariants}
        initial={reduceMotion ? false : "hidden"}
        animate={reduceMotion ? "visible" : undefined}
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="sticky flex flex-col md:flex-row z-40 items-center top-40 self-start max-w-xs lg:max-w-sm md:w-full"
      >
        <div className="h-10 absolute left-3 md:left-3 w-10 rounded-full bg-card border border-border flex items-center justify-center shadow-xs">
          <div
            className={`h-4 w-4 rounded-full border p-2 transition-colors duration-300 motion-reduce:transition-none ${
              isHighlighted
                ? "bg-primary border-primary/40 shadow-[0_0_0_4px_rgba(79,70,229,0.14)]"
                : "bg-secondary border-border"
            }`}
          />
        </div>
        <h3
          className={`hidden md:block md:pl-20 font-bold transition-colors duration-300 motion-reduce:transition-none ${
            isHighlighted ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {item.title}
        </h3>
      </motion.div>
      <motion.div
        variants={reduceMotion ? timelineReducedVariants : timelineContentVariants}
        initial={reduceMotion ? false : "hidden"}
        animate={reduceMotion ? "visible" : undefined}
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        className="relative pl-20 pr-4 md:pl-4 w-full"
      >
        <h3 className="md:hidden block mb-4 text-left font-bold text-foreground">
          {item.title}
        </h3>
        {item.content}{" "}
      </motion.div>
    </div>
  );
}

export const Timeline = ({ data }: { data: TimelineEntry[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const updateHeight = () => {
      const nextHeight = Math.round(el.getBoundingClientRect().height);
      setHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    };

    updateHeight();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateHeight);
      return () => window.removeEventListener("resize", updateHeight);
    }

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 10%", "end 50%"],
  });

  const scaleYTransform = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div
      className="w-full bg-background text-foreground font-sans md:px-10"
      ref={containerRef}
    >
      <div ref={ref} className="relative max-w-7xl mx-auto pb-20">
        {data.map((item, index) => (
          <TimelineItem key={index} item={item} reduceMotion={reduceMotion} />
        ))}
        <div
          style={height > 0 ? { height: `${height}px` } : undefined}
          className={`absolute md:left-8 left-8 top-0 ${
            height > 0 ? "" : "bottom-0"
          } overflow-hidden w-[2px] bg-[linear-gradient(to_bottom,var(--tw-gradient-stops))] from-transparent from-[0%] via-border to-transparent to-[99%] [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]`}
        >
          <motion.div
            style={
              reduceMotion
                ? { scaleY: 1, opacity: 1 }
                : { scaleY: scaleYTransform, opacity: opacityTransform }
            }
            className="timeline-progress-beam absolute inset-0 w-[2px] origin-top bg-gradient-to-t from-primary via-brand-teal to-transparent from-[0%] via-[15%] rounded-full will-change-transform"
          />
        </div>
      </div>
    </div>
  );
};
