"use client";

import {
  BookOpen,
  CheckCircle2,
  Circle,
  FileText,
  Layers,
  MessageSquare,
  Network,
  Sparkles,
} from "lucide-react";
import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { Badge } from "@/components/ui/badge";
import {
  CHAPTER_ONE_FRAGMENTS,
  CHAPTER_THREE_BRANCHES,
  type JourneyChapterId,
} from "./journey-data";

interface ChapterVisualProps {
  chapterId: JourneyChapterId;
  scrollYProgress?: MotionValue<number>;
  reduceMotion: boolean;
  isCompactMobile?: boolean;
}

function ChallengeVisual({
  scrollYProgress,
  reduceMotion,
  isCompactMobile,
}: {
  scrollYProgress?: MotionValue<number>;
  reduceMotion: boolean;
  isCompactMobile?: boolean;
}) {
  // Subtle convergence movement driven directly by MotionValue (no React re-renders)
  const fallbackMotion = useMotionValue(0);
  const spreadFactor = scrollYProgress && !reduceMotion && !isCompactMobile
    ? scrollYProgress
    : undefined;

  const topShift = useTransform(spreadFactor ?? fallbackMotion, [0, 0.35], [0, 10]);
  const bottomShift = useTransform(spreadFactor ?? fallbackMotion, [0, 0.35], [0, -10]);

  return (
    <div className="relative flex h-full w-full flex-col justify-center gap-3.5 p-4 sm:p-6">
      <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <Layers className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
          Unstructured Study Materials
        </span>
        <Badge variant="secondary" className="text-[11px]">
          Before StudyMate AI
        </Badge>
      </div>

      <div className="relative space-y-3" style={{ perspective: "900px" }}>
        {CHAPTER_ONE_FRAGMENTS.map((frag, index) => {
          const yStyle =
            spreadFactor && index === 0
              ? { y: topShift }
              : spreadFactor && index === 2
                ? { y: bottomShift }
                : undefined;

          return (
            <motion.div
              key={frag.id}
              style={
                reduceMotion || isCompactMobile
                  ? undefined
                  : {
                      ...yStyle,
                      transform: `rotate(${frag.offset.rotate}deg) translateZ(${index * 8}px)`,
                    }
              }
              className="rounded-xl border border-border bg-secondary/75 p-3.5 shadow-xs"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-indigo-text">
                  {frag.tag}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-foreground">{frag.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {frag.snippet}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function OrganisingVisual({
  scrollYProgress,
  reduceMotion,
  isCompactMobile,
}: {
  scrollYProgress?: MotionValue<number>;
  reduceMotion: boolean;
  isCompactMobile?: boolean;
}) {
  const staticProgress = useMotionValue(1);
  const pathProgress = useTransform(
    scrollYProgress ?? staticProgress,
    [0.15, 0.38],
    [0.25, 1]
  );

  const shouldUseStaticPath = reduceMotion || isCompactMobile || !scrollYProgress;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-4 p-4 sm:p-6">
      {/* Top Source Chips */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {["Notes", "Image Upload", "Study Query"].map((source) => (
          <div
            key={source}
            className="rounded-lg border border-border bg-secondary/70 px-2 py-2 text-[11px] font-medium text-ink-body"
          >
            {source}
          </div>
        ))}
      </div>

      {/* Animated SVG Funnel Connector Lines */}
      <div className="relative h-14 w-full" aria-hidden="true">
        <svg viewBox="0 0 360 56" className="h-full w-full overflow-visible">
          <path
            d="M 60 4 C 60 32, 180 20, 180 52"
            fill="none"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <path
            d="M 180 4 L 180 52"
            fill="none"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <path
            d="M 300 4 C 300 32, 180 20, 180 52"
            fill="none"
            stroke="var(--border)"
            strokeWidth="2"
          />

          <motion.path
            d="M 60 4 C 60 32, 180 20, 180 52"
            fill="none"
            stroke="var(--brand-indigo-text)"
            strokeWidth="2.2"
            strokeLinecap="round"
            style={shouldUseStaticPath ? { pathLength: 1 } : { pathLength: pathProgress }}
          />
          <motion.path
            d="M 180 4 L 180 52"
            fill="none"
            stroke="var(--brand-teal-text)"
            strokeWidth="2.2"
            strokeLinecap="round"
            style={shouldUseStaticPath ? { pathLength: 1 } : { pathLength: pathProgress }}
          />
          <motion.path
            d="M 300 4 C 300 32, 180 20, 180 52"
            fill="none"
            stroke="var(--brand-indigo-text)"
            strokeWidth="2.2"
            strokeLinecap="round"
            style={shouldUseStaticPath ? { pathLength: 1 } : { pathLength: pathProgress }}
          />
        </svg>
      </div>

      {/* Authentic StudyMate-AI Smart Summary Output Card */}
      <div className="rounded-xl border border-brand-teal-border bg-card p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold text-foreground">Smart Summary</p>
              <p className="text-[11px] text-muted-foreground">Cellular Respiration Overview</p>
            </div>
          </div>
          <Badge variant="teal" className="text-[10px]">
            Smart Mode
          </Badge>
        </div>

        <div className="space-y-2 text-xs text-ink-body">
          <p className="font-semibold text-foreground">Key Points</p>
          <ul className="space-y-1.5 text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal dark:bg-brand-teal-text" />
              <span>Glycolysis breaks glucose into pyruvate in the cytoplasm, yielding net ATP.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>Mitochondrial electron transport drives the main ATP synthase yield.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ConnectingVisual({
  scrollYProgress,
  reduceMotion,
  isCompactMobile,
}: {
  scrollYProgress?: MotionValue<number>;
  reduceMotion: boolean;
  isCompactMobile?: boolean;
}) {
  const staticProgress = useMotionValue(1);
  const branchProgress = useTransform(
    scrollYProgress ?? staticProgress,
    [0.40, 0.65],
    [0.25, 1]
  );

  const shouldUseStaticPath = reduceMotion || isCompactMobile || !scrollYProgress;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Network className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
          AI Mind Map Generator
        </span>
        <Badge variant="default" className="text-[10px]">
          PNG &amp; PDF Export
        </Badge>
      </div>

      {/* Interactive-feel SVG Mind Map Diagram */}
      <div className="relative flex-1 rounded-xl border border-border bg-secondary/50 p-3">
        <svg viewBox="0 0 500 280" className="h-full w-full" role="img" aria-label="Mind map diagram connecting Photosynthesis to Light Reactions, Calvin Cycle, ATP and NADPH, and Chloroplast">
          {/* Background guide tracks */}
          {CHAPTER_THREE_BRANCHES.map((branch) => (
            <path
              key={`bg-${branch.id}`}
              d={`M 250 140 Q ${(250 + branch.x) / 2} 140 ${branch.x} ${branch.y}`}
              fill="none"
              stroke="var(--border)"
              strokeWidth="2.5"
            />
          ))}

          {/* Scroll-drawn colored connection paths */}
          {CHAPTER_THREE_BRANCHES.map((branch) => (
            <motion.path
              key={`fg-${branch.id}`}
              d={`M 250 140 Q ${(250 + branch.x) / 2} 140 ${branch.x} ${branch.y}`}
              fill="none"
              stroke={branch.accent === "teal" ? "var(--brand-teal-text)" : "var(--brand-indigo-text)"}
              strokeWidth="2.5"
              strokeLinecap="round"
              style={shouldUseStaticPath ? { pathLength: 1 } : { pathLength: branchProgress }}
            />
          ))}

          {/* Secondary leaf nodes */}
          {CHAPTER_THREE_BRANCHES.map((branch) => (
            <g key={branch.id} transform={`translate(${branch.x}, ${branch.y})`}>
              <rect
                x="-64"
                y="-20"
                width="128"
                height="40"
                rx="10"
                fill="var(--card)"
                stroke={branch.accent === "teal" ? "var(--brand-teal-border)" : "var(--brand-indigo-border)"}
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fill="var(--foreground)"
                fontSize="13"
                fontWeight="600"
              >
                {branch.label}
              </text>
            </g>
          ))}

          {/* Central Root Topic */}
          <g transform="translate(250, 140)">
            <rect
              x="-74"
              y="-24"
              width="148"
              height="48"
              rx="12"
              fill="var(--primary)"
            />
            <text
              x="0"
              y="5"
              textAnchor="middle"
              fill="var(--primary-foreground)"
              fontSize="14"
              fontWeight="700"
            >
              Photosynthesis
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

function WorkspaceVisual() {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Sparkles className="h-3.5 w-3.5 text-brand-teal-text" aria-hidden="true" />
          StudyMate AI Workspace
        </span>
        <span className="text-[11px] font-medium text-muted-foreground">
          Synced Study Flow
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* AI Study Chat */}
        <div className="rounded-xl border border-border bg-secondary/50 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <MessageSquare className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
              AI Study Chat
            </span>
            <Badge variant="secondary" className="text-[10px]">
              PDF Export
            </Badge>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Step-by-step explanations with image attachment &amp; formatted Markdown notes.
          </p>
        </div>

        {/* Smart Summaries */}
        <div className="rounded-xl border border-brand-teal-border bg-brand-teal-subtle/60 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <BookOpen className="h-3.5 w-3.5 text-brand-teal-text" aria-hidden="true" />
              Smart Summary
            </span>
            <Badge variant="teal" className="text-[10px]">
              Key Points
            </Badge>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-body">
            Turns dense lecture notes into crisp takeaways for rapid exam revision.
          </p>
        </div>

        {/* AI Mind Maps */}
        <div className="rounded-xl border border-brand-indigo-border bg-brand-indigo-subtle/60 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Network className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
              Mind Map
            </span>
            <Badge variant="default" className="text-[10px]">
              Interactive
            </Badge>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-body">
            Auto-structured branches with zoom, minimap, PNG &amp; landscape PDF export.
          </p>
        </div>

        {/* Smart Todos */}
        <div className="rounded-xl border border-border bg-card p-3.5 shadow-2xs">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">Study Todos</span>
            <Badge variant="secondary" className="text-[10px]">
              Priorities
            </Badge>
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between gap-1.5 text-muted-foreground line-through">
              <span className="flex items-center gap-1.5 truncate">
                <CheckCircle2 className="h-3 w-3 shrink-0 text-success" />
                Summarize Bio Ch. 5
              </span>
              <span className="text-[10px] font-medium text-success">Done</span>
            </div>
            <div className="flex items-center justify-between gap-1.5 text-foreground">
              <span className="flex items-center gap-1.5 truncate">
                <Circle className="h-3 w-3 shrink-0 text-brand-indigo-text" />
                Review Mind Map
              </span>
              <span className="text-[10px] font-medium text-brand-indigo-text">High</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function JourneyChapterVisual({
  chapterId,
  scrollYProgress,
  reduceMotion,
  isCompactMobile = false,
}: ChapterVisualProps) {
  switch (chapterId) {
    case "learning-challenge":
      return (
        <ChallengeVisual
          scrollYProgress={scrollYProgress}
          reduceMotion={reduceMotion}
          isCompactMobile={isCompactMobile}
        />
      );
    case "organising-information":
      return (
        <OrganisingVisual
          scrollYProgress={scrollYProgress}
          reduceMotion={reduceMotion}
          isCompactMobile={isCompactMobile}
        />
      );
    case "connecting-knowledge":
      return (
        <ConnectingVisual
          scrollYProgress={scrollYProgress}
          reduceMotion={reduceMotion}
          isCompactMobile={isCompactMobile}
        />
      );
    case "complete-workspace":
      return <WorkspaceVisual />;
  }
}
