"use client";

import { useState } from "react";
import {
  Bot,
  Check,
  FileText,
  ImageIcon,
  MessageSquare,
  Network,
  Sparkles,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import {
  CHAT_DEMO_PROMPTS,
  INITIAL_DEMO_TODOS,
  MINDMAP_DEMO_NODES,
  type DemoTodoItem,
  type ShowcaseFeatureId,
} from "./feature-showcase-data";

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;

function AiChatPreview({ reduceMotion }: { reduceMotion: boolean }) {
  const [promptId, setPromptId] = useState<(typeof CHAT_DEMO_PROMPTS)[number]["id"]>("complexity");
  const activePrompt =
    CHAT_DEMO_PROMPTS.find((item) => item.id === promptId) ?? CHAT_DEMO_PROMPTS[0];

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-foreground">
            Saved Thread · CS Revision
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary" className="text-[10px]">
            Image Upload Ready
          </Badge>
          <Badge variant="default" className="text-[10px]">
            A4 PDF Export in App
          </Badge>
        </div>
      </div>

      {/* Interactive prompt selector */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sample chat prompts">
          <span className="text-[11px] font-medium text-muted-foreground">Try sample:</span>
          {CHAT_DEMO_PROMPTS.map((item) => {
            const active = item.id === activePrompt.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setPromptId(item.id)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary/70 text-foreground hover:border-primary/40"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePrompt.id}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: easeOutSmooth }}
            className="space-y-3"
          >
            {/* User bubble */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-xl border border-brand-indigo-border bg-brand-indigo-subtle px-3.5 py-2.5 text-xs text-foreground">
                <div className="mb-1 flex items-center gap-1.5 font-semibold text-brand-indigo-text">
                  <User className="h-3 w-3" aria-hidden="true" />
                  <span>You</span>
                </div>
                <p>{activePrompt.question}</p>
              </div>
            </div>

            {/* StudyMate AI Markdown response preview */}
            <div className="max-w-[92%] rounded-xl border border-border bg-secondary/45 p-3.5 text-xs">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-brand-teal-text">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>StudyMate AI · Markdown</span>
              </div>
              <p className="font-semibold text-foreground">{activePrompt.answerHeading}</p>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                {activePrompt.answerBody}
              </p>
              <pre className="mt-2 overflow-x-auto rounded-lg border border-border bg-card px-2.5 py-1.5 font-mono text-[11px] text-foreground">
                <code>{activePrompt.codeSnippet}</code>
              </pre>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Informational composer indicator */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/60 px-3 py-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <ImageIcon className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
          Normal &amp; Smart modes available inside /chat
        </span>
        <span className="font-medium text-foreground">Interactive Preview</span>
      </div>
    </div>
  );
}

function MindMapPreview({ reduceMotion }: { reduceMotion: boolean }) {
  const [selectedBranchId, setSelectedBranchId] =
    useState<(typeof MINDMAP_DEMO_NODES)[number]["id"]>("paging");
  const activeBranch =
    MINDMAP_DEMO_NODES.find((b) => b.id === selectedBranchId) ?? MINDMAP_DEMO_NODES[0];

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text">
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-foreground">
            Interactive Tree Canvas · Operating Systems
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary" className="text-[10px]">
            3 Free / 5 Pro Nodes
          </Badge>
          <Badge variant="teal" className="text-[10px]">
            PNG &amp; PDF in App
          </Badge>
        </div>
      </div>

      {/* SVG Mind Map Tree */}
      <div className="rounded-xl border border-border bg-secondary/45 p-3">
        <svg
          viewBox="0 0 520 205"
          className="h-44 w-full select-none"
          role="img"
          aria-label="Mind map diagram connecting Operating Systems to Processes, Memory Paging, and Deadlocks"
        >
          {MINDMAP_DEMO_NODES.map((node) => {
            const isSelected = node.id === activeBranch.id;
            const d = `M 260 158 C 260 112, ${node.x} 118, ${node.x} 86`;
            return (
              <g key={`edge-${node.id}`}>
                <path d={d} fill="none" stroke="var(--border)" strokeWidth="2.2" />
                <motion.path
                  d={d}
                  fill="none"
                  stroke={isSelected ? "var(--brand-teal-text)" : "var(--brand-indigo-text)"}
                  strokeWidth={isSelected ? 2.8 : 2}
                  strokeLinecap="round"
                  initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reduceMotion ? 0 : 0.45, ease: easeOutSmooth }}
                />
              </g>
            );
          })}

          {/* Branch nodes */}
          {MINDMAP_DEMO_NODES.map((node) => {
            const isSelected = node.id === activeBranch.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedBranchId(node.id)}
                className="cursor-pointer"
              >
                <rect
                  x="-64"
                  y="-20"
                  width="128"
                  height="38"
                  rx="10"
                  fill={isSelected ? "var(--brand-teal-subtle)" : "var(--card)"}
                  stroke={isSelected ? "var(--brand-teal-text)" : "var(--brand-indigo-border)"}
                  strokeWidth={isSelected ? 2 : 1.4}
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill={isSelected ? "var(--brand-teal-text)" : "var(--foreground)"}
                  fontSize="12"
                  fontWeight="600"
                >
                  {node.label}
                </text>
              </g>
            );
          })}

          {/* Root Topic */}
          <g transform="translate(260, 168)">
            <rect x="-82" y="-20" width="164" height="40" rx="11" fill="var(--primary)" />
            <text
              x="0"
              y="5"
              textAnchor="middle"
              fill="var(--primary-foreground)"
              fontSize="13"
              fontWeight="700"
            >
              Operating Systems
            </text>
          </g>
        </svg>

        {/* Accessible node buttons + selected branch insight */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Inspect mind map branch">
          {MINDMAP_DEMO_NODES.map((node) => {
            const active = node.id === activeBranch.id;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedBranchId(node.id)}
                className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "border-brand-teal bg-brand-teal text-brand-teal-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {node.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-brand-teal-text">{activeBranch.label}: </span>
        <span className="text-muted-foreground">{activeBranch.note}</span>
      </div>
    </div>
  );
}

function SmartSummaryPreview({ reduceMotion }: { reduceMotion: boolean }) {
  const [mode, setMode] = useState<"normal" | "smart">("smart");

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-foreground">
            Composer Mode Comparison
          </span>
        </div>
        <Badge variant="secondary" className="text-[10px]">
          5/day Free · Resets 4:30 AM
        </Badge>
      </div>

      {/* Mode switcher mirroring /chat composer tabs */}
      <div className="flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Compare Normal and Smart summary output"
          className="inline-flex rounded-lg border border-border bg-secondary p-1"
        >
          <button
            type="button"
            aria-pressed={mode === "normal"}
            onClick={() => setMode("normal")}
            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              mode === "normal"
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Normal Mode
          </button>
          <button
            type="button"
            aria-pressed={mode === "smart"}
            onClick={() => setMode("smart")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              mode === "smart"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Smart Summary
          </button>
        </div>

        <span className="text-[11px] font-medium text-muted-foreground">
          Topic: Enzyme Catalysis
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: reduceMotion ? 0 : 0.18, ease: easeOutSmooth }}
          className="flex-1 rounded-xl border border-border bg-secondary/45 p-4 text-xs"
        >
          {mode === "normal" ? (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <FileText className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
                <span>Standard Explanation</span>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                Enzymes are biological catalysts that speed up reactions by lowering activation energy. Substrates bind to the enzyme active site to form an enzyme-substrate complex before releasing products without consuming the enzyme.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold text-brand-teal-text">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Structured Smart Summary
                </span>
                <Badge variant="teal" className="text-[10px]">
                  Key Points
                </Badge>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                Enzymes accelerate cellular reactions selectively by stabilizing transition states.
              </p>
              <ul className="space-y-1.5 rounded-lg border border-brand-teal-border bg-brand-teal-subtle/70 p-3 text-ink-body">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal dark:bg-brand-teal-text" />
                  <span>
                    <strong>Mechanism:</strong> Lowers activation energy threshold without altering net ΔG.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    <strong>Specificity:</strong> Induced-fit active site stabilizes substrate conformation.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal dark:bg-brand-teal-text" />
                  <span>
                    <strong>Regulation:</strong> Sensitive to pH, temperature, and competitive inhibitors.
                  </span>
                </li>
              </ul>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Works with typed prompts or uploaded note images</span>
        <span className="font-medium text-foreground">Interactive Preview</span>
      </div>
    </div>
  );
}

const PRIORITY_PILL_STYLE: Record<DemoTodoItem["priority"], string> = {
  high: "border-destructive-border bg-destructive-subtle text-destructive-text",
  medium: "border-warning-border bg-warning-subtle text-warning",
  low: "border-success-border bg-success-subtle text-success",
};

function SmartTodosPreview({ reduceMotion }: { reduceMotion: boolean }) {
  const [tasks, setTasks] = useState<DemoTodoItem[]>([...INITIAL_DEMO_TODOS]);
  const [filter, setFilter] = useState<"all" | "high">("all");

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const visibleTasks =
    filter === "high" ? tasks.filter((item) => item.priority === "high") : tasks;
  const completedCount = tasks.filter((t) => t.done).length;
  const activeCount = tasks.length - completedCount;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <span className="text-xs font-semibold text-foreground">
          Study Task Checklist
        </span>
        <span className="text-[11px] font-medium text-muted-foreground">
          {activeCount} active · {completedCount} done
        </span>
      </div>

      {/* Filter tabs + local interactive tasks */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex gap-1.5" role="group" aria-label="Filter demo study tasks">
            {(
              [
                { id: "all", label: "All Tasks" },
                { id: "high", label: "High Priority" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  filter === tab.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary/70 text-foreground hover:border-primary/40"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-muted-foreground">Click a task to toggle</span>
        </div>

        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {visibleTasks.map((task) => (
              <motion.li
                key={task.id}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reduceMotion ? 0 : 0.16, ease: easeOutSmooth }}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={task.done}
                  onClick={() => toggleTask(task.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-secondary/50 px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-primary/40 hover:bg-secondary/80 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        task.done
                          ? "border-success bg-success text-background"
                          : "border-border bg-card"
                      }`}
                      aria-hidden="true"
                    >
                      {task.done && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`truncate text-xs font-medium ${
                        task.done
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      }`}
                    >
                      {task.title}
                    </span>
                  </span>

                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                      PRIORITY_PILL_STYLE[task.priority]
                    }`}
                  >
                    {task.priority}
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/60 px-3 py-2 text-[11px] text-muted-foreground">
        <span>Full edit modal &amp; bulk delete inside /todos</span>
        <span className="font-medium text-foreground">Interactive Preview</span>
      </div>
    </div>
  );
}

export function FeatureShowcasePreview({
  featureId,
  reduceMotion,
}: {
  featureId: ShowcaseFeatureId;
  reduceMotion: boolean;
}) {
  switch (featureId) {
    case "ai-chat":
      return <AiChatPreview reduceMotion={reduceMotion} />;
    case "mind-maps":
      return <MindMapPreview reduceMotion={reduceMotion} />;
    case "smart-summaries":
      return <SmartSummaryPreview reduceMotion={reduceMotion} />;
    case "smart-todos":
      return <SmartTodosPreview reduceMotion={reduceMotion} />;
  }
}
