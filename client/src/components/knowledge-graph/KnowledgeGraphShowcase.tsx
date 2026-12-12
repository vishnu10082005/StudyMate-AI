"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Compass, GitBranch, Lightbulb, Network } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { SpotlightButton } from "@/components/ui/spotlight-button";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { useTargetScrollProgress } from "@/hooks/use-target-scroll-progress";
import {
  getConnectedNodes,
  KNOWLEDGE_NODE_MAP,
  KNOWLEDGE_NODES,
  type ConceptNodeTier,
} from "./knowledge-graph-data";
import { KnowledgeGraphFallback } from "./KnowledgeGraphFallback";

const DynamicKnowledgeGraphCanvas = dynamic(
  () => import("./KnowledgeGraphCanvas"),
  {
    ssr: false,
    loading: () => (
      <KnowledgeGraphFallback
        selectedNodeId="neural-networks"
        onSelectNode={() => {}}
        statusNotice="Loading interactive 3D graph..."
      />
    ),
  }
);

const PRIMARY_AND_HUB_NODES = KNOWLEDGE_NODES.filter(
  (node) => node.tier === "hub" || node.tier === "primary"
);

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;

function getTierLabel(tier: ConceptNodeTier): string {
  if (tier === "hub") return "Core Topic";
  if (tier === "primary") return "Primary Concept";
  return "Supporting Concept";
}

export function KnowledgeGraphShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("neural-networks");
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const reduceMotion = usePrefersReducedMotion();

  const scrollYProgress = useTargetScrollProgress(sectionRef, {
    startViewportFraction: 1,
    endViewportFraction: 0,
  });

  const selectedNode =
    KNOWLEDGE_NODE_MAP[selectedNodeId] ?? KNOWLEDGE_NODES[0];
  const hoveredNode = hoveredNodeId ? KNOWLEDGE_NODE_MAP[hoveredNodeId] : null;
  const connected = getConnectedNodes(selectedNode.id);

  return (
    <section
      ref={sectionRef}
      id="knowledge-graph"
      aria-labelledby="knowledge-graph-heading"
      className="bg-background py-20 border-t border-border scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: easeOutSmooth }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-brand-indigo-border bg-brand-indigo-subtle px-3 py-1 text-xs font-semibold text-brand-indigo-text">
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Concept Topology
          </span>
          <h2
            id="knowledge-graph-heading"
            className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl"
          >
            See How Ideas Connect in 3D
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            Move your cursor to explore spatial depth and click any concept node—or use the selector below—to trace how core topics link together.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Fixed-dimension 3D Knowledge Graph Stage (prevents CLS) */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative aspect-[4/3] w-full min-h-[360px] rounded-2xl border border-border bg-card shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)] sm:aspect-[16/11] sm:min-h-[420px]">
              <DynamicKnowledgeGraphCanvas
                selectedNodeId={selectedNode.id}
                hoveredNodeId={hoveredNodeId}
                onSelectNode={setSelectedNodeId}
                onHoverNode={setHoveredNodeId}
                scrollYProgress={scrollYProgress}
              />

              {/* Subtle top-left editorial caption */}
              <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                <span>Neural Networks · 13 Concepts</span>
              </div>

              {/* Hovered or Active node label readout */}
              <div
                aria-live="polite"
                className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-2 rounded-full border border-border bg-card/92 px-3 py-1.5 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs"
              >
                <Compass className="h-3.5 w-3.5 text-brand-teal-text" aria-hidden="true" />
                <span>
                  {hoveredNode
                    ? `Preview: ${hoveredNode.label}`
                    : `Selected: ${selectedNode.label}`}
                </span>
              </div>
            </div>

            {/* Keyboard & Touch Concept Quick Selector with shared layoutId pill */}
            <LayoutGroup id="knowledge-graph-pills">
              <div
                role="group"
                aria-label="Select a concept in the knowledge graph"
                className="flex flex-wrap items-center gap-2"
              >
                {PRIMARY_AND_HUB_NODES.map((node) => {
                  const isSelected = node.id === selectedNode.id;
                  const activePillColor =
                    node.accent === "teal"
                      ? "bg-brand-teal border-brand-teal"
                      : "bg-primary border-primary";

                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`relative cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                        isSelected
                          ? "border-transparent text-primary-foreground shadow-xs"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId={reduceMotion ? undefined : "kg-active-pill"}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                          className={`absolute inset-0 rounded-full border ${activePillColor}`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{node.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Concept Inspector Panel */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)] sm:p-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedNode.id}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                  ease: easeOutSmooth,
                }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                  <Badge
                    variant={selectedNode.accent === "teal" ? "teal" : "default"}
                    className="font-medium"
                  >
                    {getTierLabel(selectedNode.tier)}
                  </Badge>
                  <span className="text-xs font-medium text-muted-foreground">
                    {connected.length} connected{" "}
                    {connected.length === 1 ? "concept" : "concepts"}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-bold tracking-tight text-foreground">
                    {selectedNode.label}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {selectedNode.summary}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-secondary/65 p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Lightbulb className="h-3.5 w-3.5 text-brand-teal-text" aria-hidden="true" />
                    <span>Study Tip</span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-body sm:text-sm">
                    {selectedNode.studyTip}
                  </p>
                </div>

                <div>
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <GitBranch className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
                    <span>Connected Concepts</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {connected.map(({ node, relation }) => (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        title={`${relation}: ${node.label}`}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-foreground transition-[background-color,border-color] duration-150 hover:border-primary/40 hover:bg-brand-indigo-subtle/60 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            node.accent === "teal" ? "bg-brand-teal" : "bg-primary"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{node.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 border-t border-border pt-5">
              <SpotlightButton href="/mindmap" size="lg" className="w-full font-semibold">
                Build Your Own Mind Map
                <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </SpotlightButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
