"use client";

import {
  KNOWLEDGE_EDGES,
  KNOWLEDGE_NODE_MAP,
  KNOWLEDGE_NODES,
  type KnowledgeNode,
} from "./knowledge-graph-data";

interface KnowledgeGraphFallbackProps {
  selectedNodeId: string;
  onSelectNode: (id: string) => void;
  statusNotice?: string;
}

const SVG_WIDTH = 640;
const SVG_HEIGHT = 440;

function toSvgCoords(pos: readonly [number, number]): [number, number] {
  return [(pos[0] / 100) * SVG_WIDTH, (pos[1] / 100) * SVG_HEIGHT];
}

function getButtonTone(node: KnowledgeNode, isSelected: boolean, isConnected: boolean) {
  if (isSelected) {
    return node.accent === "teal"
      ? "border-brand-teal bg-brand-teal text-brand-teal-foreground shadow-[0_6px_18px_rgba(15,118,110,0.28)] scale-105"
      : "border-primary bg-primary text-primary-foreground shadow-[0_6px_18px_rgba(79,70,229,0.28)] scale-105";
  }

  if (isConnected) {
    return node.accent === "teal"
      ? "border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text"
      : "border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text";
  }

  if (node.tier === "hub") {
    return "border-brand-indigo-border bg-card text-foreground shadow-sm hover:border-primary";
  }

  return "border-border bg-card/95 text-ink-body shadow-xs hover:border-primary/50 hover:text-foreground";
}

export function KnowledgeGraphFallback({
  selectedNodeId,
  onSelectNode,
  statusNotice,
}: KnowledgeGraphFallbackProps) {
  const connectedIds = new Set<string>();
  for (const edge of KNOWLEDGE_EDGES) {
    if (edge.from === selectedNodeId) connectedIds.add(edge.to);
    if (edge.to === selectedNodeId) connectedIds.add(edge.from);
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_48%,rgba(79,70,229,0.06),transparent_68%)] dark:bg-[radial-gradient(circle_at_50%_48%,rgba(129,140,248,0.12),transparent_68%)]"
      role="region"
      aria-label="Interactive concept map fallback"
    >
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="pointer-events-none h-full w-full select-none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="kg-editorial-dots"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="12" cy="12" r="1" fill="var(--border)" opacity="0.7" />
          </pattern>
        </defs>
        <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill="url(#kg-editorial-dots)" />

        {/* Subtle academic orbital reference rings */}
        <ellipse
          cx={SVG_WIDTH * 0.5}
          cy={SVG_HEIGHT * 0.5}
          rx={175}
          ry={118}
          fill="none"
          stroke="var(--border)"
          strokeDasharray="4 6"
          strokeWidth="1"
        />
        <ellipse
          cx={SVG_WIDTH * 0.5}
          cy={SVG_HEIGHT * 0.5}
          rx={268}
          ry={182}
          fill="none"
          stroke="var(--border)"
          strokeWidth="1"
          opacity="0.65"
        />

        {KNOWLEDGE_EDGES.map((edge) => {
          const source = KNOWLEDGE_NODE_MAP[edge.from];
          const target = KNOWLEDGE_NODE_MAP[edge.to];
          if (!source || !target) return null;

          const [x1, y1] = toSvgCoords(source.fallbackPos);
          const [x2, y2] = toSvgCoords(target.fallbackPos);
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2 - 14;
          const isActive = edge.from === selectedNodeId || edge.to === selectedNodeId;

          return (
            <path
              key={edge.id}
              d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
              fill="none"
              stroke={isActive ? "var(--brand-indigo-text)" : "var(--brand-indigo-border)"}
              strokeWidth={isActive ? 2.2 : 1.4}
              strokeOpacity={isActive ? 0.9 : 0.72}
            />
          );
        })}
      </svg>

      {/* Accessible semantic concept buttons positioned directly over SVG nodes */}
      {KNOWLEDGE_NODES.map((node) => {
        const isSelected = node.id === selectedNodeId;
        const isConnected = connectedIds.has(node.id);
        const sizeClass =
          node.tier === "hub"
            ? "px-3.5 py-2 text-xs sm:text-sm font-semibold"
            : node.tier === "primary"
              ? "px-2.5 py-1 text-[11px] sm:text-xs font-medium"
              : "px-2 py-0.5 text-[10px] sm:text-[11px] font-medium";

        return (
          <button
            key={node.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectNode(node.id)}
            style={{
              left: `${node.fallbackPos[0]}%`,
              top: `${node.fallbackPos[1]}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer whitespace-nowrap rounded-full border transition-[color,background-color,border-color,box-shadow,transform] duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${sizeClass} ${getButtonTone(
              node,
              isSelected,
              isConnected
            )}`}
          >
            {node.shortLabel}
          </button>
        );
      })}

      {statusNotice && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-border bg-card/95 px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-xs">
          {statusNotice}
        </div>
      )}
    </div>
  );
}
