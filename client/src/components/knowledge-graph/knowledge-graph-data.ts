export type ConceptNodeTier = "hub" | "primary" | "secondary";
export type ConceptAccent = "indigo" | "teal" | "lavender";

export interface KnowledgeNode {
  id: string;
  label: string;
  shortLabel: string;
  tier: ConceptNodeTier;
  accent: ConceptAccent;
  /** 3D position in world units inside the KnowledgeGraphScene */
  position: readonly [number, number, number];
  /** Normalized 2D coordinates (0..100%) for the static SVG fallback */
  fallbackPos: readonly [number, number];
  /** Deterministic phase offset for gentle idle floating */
  phase: number;
  summary: string;
  studyTip: string;
}

export interface KnowledgeEdge {
  id: string;
  from: string;
  to: string;
  relation: string;
}

export const KNOWLEDGE_NODES: readonly KnowledgeNode[] = [
  {
    id: "neural-networks",
    label: "Neural Networks",
    shortLabel: "Neural Networks",
    tier: "hub",
    accent: "indigo",
    position: [0, 0, 0],
    fallbackPos: [50, 50],
    phase: 0,
    summary:
      "Layered mathematical models that learn patterns by passing inputs forward, measuring prediction error, and refining weights backward.",
    studyTip: "Start by tracing one single training step end-to-end before memorizing layer formulas.",
  },
  {
    id: "forward-pass",
    label: "Forward Pass",
    shortLabel: "Forward Pass",
    tier: "primary",
    accent: "teal",
    position: [-2.05, 0.82, 0.85],
    fallbackPos: [22, 31],
    phase: 0.9,
    summary:
      "Computes predictions layer by layer as input features multiply with learned weights and pass through activations.",
    studyTip: "Track tensor shapes at each layer boundary to catch dimension mismatches early.",
  },
  {
    id: "activation-functions",
    label: "Activation Functions",
    shortLabel: "Activations",
    tier: "primary",
    accent: "indigo",
    position: [-1.68, -1.02, -0.58],
    fallbackPos: [25, 74],
    phase: 1.8,
    summary:
      "Applies non-linear transformations at each neuron so deep networks can model curves, boundaries, and hierarchies.",
    studyTip: "Compare where gradients saturate in Sigmoid vs. why ReLU keeps positive gradients clean.",
  },
  {
    id: "loss-function",
    label: "Loss Function",
    shortLabel: "Loss Function",
    tier: "primary",
    accent: "teal",
    position: [0.16, 1.44, -0.92],
    fallbackPos: [52, 20],
    phase: 2.7,
    summary:
      "Quantifies how far the model's current prediction is from the true target, giving optimization a clear direction.",
    studyTip: "Pair regression tasks with MSE/MAE and classification tasks with Cross-Entropy.",
  },
  {
    id: "backpropagation",
    label: "Backpropagation",
    shortLabel: "Backprop",
    tier: "primary",
    accent: "indigo",
    position: [2.05, 0.56, 1.02],
    fallbackPos: [78, 36],
    phase: 3.6,
    summary:
      "Propagates error derivatives backward from the loss output to determine each weight's exact contribution to error.",
    studyTip: "Draw the computation graph cleanly: local derivative times upstream gradient.",
  },
  {
    id: "gradient-descent",
    label: "Gradient Descent",
    shortLabel: "Gradient Descent",
    tier: "primary",
    accent: "teal",
    position: [1.58, -1.04, 0.42],
    fallbackPos: [74, 73],
    phase: 4.5,
    summary:
      "Updates network parameters step by step in the opposite direction of the gradient to minimize total loss.",
    studyTip: "Visualize loss as a valley: gradient sign tells you the downhill slope, learning rate sets stride.",
  },
  {
    id: "weighted-sum",
    label: "Weighted Sum",
    shortLabel: "Weighted Sum",
    tier: "secondary",
    accent: "lavender",
    position: [-2.98, 1.42, 0.25],
    fallbackPos: [12, 16],
    phase: 0.4,
    summary:
      "Linear combination z = Wx + b that aggregates incoming signals and bias before non-linear activation.",
    studyTip: "Think of weights as importance knobs and bias as the activation threshold.",
  },
  {
    id: "relu-gelu",
    label: "ReLU & GELU",
    shortLabel: "ReLU / GELU",
    tier: "secondary",
    accent: "indigo",
    position: [-2.78, -1.56, -0.1],
    fallbackPos: [12, 86],
    phase: 1.3,
    summary:
      "Modern activation functions that preserve gradient flow in deep architectures and transformers.",
    studyTip: "Notice how GELU smoothly weights inputs near zero compared to ReLU's sharp corner.",
  },
  {
    id: "non-linearity",
    label: "Non-Linearity",
    shortLabel: "Non-Linearity",
    tier: "secondary",
    accent: "lavender",
    position: [-0.88, -1.68, -1.12],
    fallbackPos: [38, 88],
    phase: 2.2,
    summary:
      "Without non-linearity, stacking any number of matrix layers collapses mathematically into a single linear step.",
    studyTip: "Remember why XOR cannot be solved by a single linear boundary.",
  },
  {
    id: "cross-entropy",
    label: "Cross-Entropy",
    shortLabel: "Cross-Entropy",
    tier: "secondary",
    accent: "teal",
    position: [-0.74, 1.86, -1.28],
    fallbackPos: [38, 11],
    phase: 3.1,
    summary:
      "Information-theoretic loss measuring divergence between predicted class probabilities and ground truth.",
    studyTip: "Confident wrong predictions are penalized steeply because of the logarithm curve.",
  },
  {
    id: "chain-rule",
    label: "Chain Rule",
    shortLabel: "Chain Rule",
    tier: "secondary",
    accent: "indigo",
    position: [2.98, 1.18, 0.48],
    fallbackPos: [89, 20],
    phase: 4.0,
    summary:
      "Calculus rule multiplying local derivatives across composed functions so deep weights receive exact gradients.",
    studyTip: "Break nested layers into small named intermediate variables before differentiating.",
  },
  {
    id: "error-gradients",
    label: "Error Gradients",
    shortLabel: "Gradients",
    tier: "secondary",
    accent: "lavender",
    position: [2.94, -0.14, 1.34],
    fallbackPos: [89, 54],
    phase: 4.9,
    summary:
      "Partial derivatives with respect to every weight matrix indicating sensitivity of loss to small parameter changes.",
    studyTip: "Watch for vanishing or exploding gradient norms across very deep sequences.",
  },
  {
    id: "learning-rate",
    label: "Learning Rate",
    shortLabel: "Learning Rate",
    tier: "secondary",
    accent: "teal",
    position: [2.22, -1.68, -0.32],
    fallbackPos: [84, 88],
    phase: 5.5,
    summary:
      "Hyperparameter scaling each parameter update; balances fast convergence against overshooting the minimum.",
    studyTip: "Combine warmup with cosine decay when training deeper models.",
  },
] as const;

export const KNOWLEDGE_EDGES: readonly KnowledgeEdge[] = [
  // Hub -> 5 Primary concepts
  { id: "e-hub-forward", from: "neural-networks", to: "forward-pass", relation: "Executes inference via" },
  { id: "e-hub-activation", from: "neural-networks", to: "activation-functions", relation: "Applies non-linearity with" },
  { id: "e-hub-loss", from: "neural-networks", to: "loss-function", relation: "Evaluates error with" },
  { id: "e-hub-backprop", from: "neural-networks", to: "backpropagation", relation: "Computes blame via" },
  { id: "e-hub-gd", from: "neural-networks", to: "gradient-descent", relation: "Updates weights using" },
  // Primary -> 7 Secondary concepts
  { id: "e-fwd-sum", from: "forward-pass", to: "weighted-sum", relation: "Starts with linear" },
  { id: "e-act-relu", from: "activation-functions", to: "relu-gelu", relation: "Commonly uses" },
  { id: "e-act-nonlin", from: "activation-functions", to: "non-linearity", relation: "Introduces essential" },
  { id: "e-loss-ce", from: "loss-function", to: "cross-entropy", relation: "Classifies using" },
  { id: "e-bp-chain", from: "backpropagation", to: "chain-rule", relation: "Relies on calculus" },
  { id: "e-bp-grad", from: "backpropagation", to: "error-gradients", relation: "Outputs layer" },
  { id: "e-gd-lr", from: "gradient-descent", to: "learning-rate", relation: "Scales steps by" },
] as const;

export const KNOWLEDGE_NODE_MAP: Readonly<Record<string, KnowledgeNode>> = Object.fromEntries(
  KNOWLEDGE_NODES.map((node) => [node.id, node])
);

export function getConnectedNodes(nodeId: string): { node: KnowledgeNode; relation: string }[] {
  const results: { node: KnowledgeNode; relation: string }[] = [];
  for (const edge of KNOWLEDGE_EDGES) {
    if (edge.from === nodeId) {
      const target = KNOWLEDGE_NODE_MAP[edge.to];
      if (target) results.push({ node: target, relation: edge.relation });
    } else if (edge.to === nodeId) {
      const source = KNOWLEDGE_NODE_MAP[edge.from];
      if (source) results.push({ node: source, relation: edge.relation });
    }
  }
  return results;
}
