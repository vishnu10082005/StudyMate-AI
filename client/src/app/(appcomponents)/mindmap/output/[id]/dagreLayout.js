import dagre from "dagre";

const nodeWidth = 204;
const nodeHeight = 56;

const getLayoutedElements = (nodes, edges, direction = "TB") => {
  const safeNodes = Array.isArray(nodes) ? nodes : [];
  const safeEdges = Array.isArray(edges) ? edges : [];
  if (safeNodes.length === 0) {
    return { nodes: [], edges: safeEdges };
  }

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({ rankdir: direction, nodesep: 36, ranksep: 56 });

  const nodeIds = new Set();
  safeNodes.forEach((node) => {
    nodeIds.add(node.id);
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  const validEdges = safeEdges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));
  validEdges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const isHorizontal = direction === "LR" || direction === "RL";

  const layoutedNodes = safeNodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? "left" : "top",
      sourcePosition: isHorizontal ? "right" : "bottom",
      style: {
        border: "1px solid var(--border)",
        borderRadius: "10px",
        background: "var(--card)",
        color: "var(--foreground)",
        fontSize: "13px",
        fontWeight: 500,
        padding: "10px 14px",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
        ...(node.style || {}),
      },
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges: validEdges };
};

export default getLayoutedElements;
