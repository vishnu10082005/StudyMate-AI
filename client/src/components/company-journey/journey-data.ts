export type JourneyChapterId =
  | "learning-challenge"
  | "organising-information"
  | "connecting-knowledge"
  | "complete-workspace";

export type JourneyAccent = "indigo" | "teal";

export interface JourneyChapter {
  id: JourneyChapterId;
  step: string;
  label: string;
  title: string;
  description: string;
  highlight: string;
  accent: JourneyAccent;
  featurePill: string;
}

export const JOURNEY_CHAPTERS: readonly JourneyChapter[] = [
  {
    id: "learning-challenge",
    step: "01",
    label: "The Learning Challenge",
    title: "Turn Scattered Study Material Into Clarity",
    description:
      "StudyMate AI was founded by educators and technologists to simplify how students learn with AI. Instead of juggling fragmented notes, dense PDFs, and unanswered doubts, students get a calm, focused starting point.",
    highlight: "Built to make education more accessible and personalized",
    accent: "indigo",
    featurePill: "Focused Workflow",
  },
  {
    id: "organising-information",
    step: "02",
    label: "Organising Information",
    title: "Extract Key Insights with Smart Summaries",
    description:
      "Distill heavy reading material and study images into clear, structured explanations with concise Key Points—preserving important nuance for faster review.",
    highlight: "Structured explanations paired with highlighted Key Points",
    accent: "teal",
    featurePill: "Smart Summaries",
  },
  {
    id: "connecting-knowledge",
    step: "03",
    label: "Connecting Knowledge",
    title: "Reveal Relationships Through AI Mind Maps",
    description:
      "Watch AI turn isolated concepts into visual branches so you can trace how ideas connect, customize nodes, and export maps cleanly as PNG or PDF.",
    highlight: "Visual concept hierarchy from central topics to sub-branches",
    accent: "indigo",
    featurePill: "AI Mind Maps",
  },
  {
    id: "complete-workspace",
    step: "04",
    label: "A Complete Learning Workspace",
    title: "Chat, Summaries, Mind Maps & Todos Together",
    description:
      "Combine step-by-step AI Study Chat (with image upload and PDF export), Smart Summaries, Mind Maps, and Priority-tracked Todos inside one unified workspace.",
    highlight: "Everything needed to revise, map concepts, and plan daily study",
    accent: "teal",
    featurePill: "Unified Workspace",
  },
] as const;

export const CHAPTER_ONE_FRAGMENTS = [
  {
    id: "frag-notes",
    tag: "Lecture Notes",
    title: "Cell Energetics · Week 3",
    snippet: "Glycolysis -> pyruvate -> Krebs cycle... review enzyme steps before quiz.",
    offset: { x: -8, y: -6, rotate: -2.2 },
  },
  {
    id: "frag-pdf",
    tag: "Reading Excerpt",
    title: "Dense Chapter Summary",
    snippet: "18 pages highlighted across multiple sections with unresolved cross-references.",
    offset: { x: 10, y: 4, rotate: 1.8 },
  },
  {
    id: "frag-doubt",
    tag: "Open Question",
    title: "Needs Clarification",
    snippet: "How do electron carriers connect light-dependent steps to sugar synthesis?",
    offset: { x: -4, y: 8, rotate: -1.1 },
  },
] as const;

export const CHAPTER_THREE_BRANCHES = [
  { id: "br-light", label: "Light Reactions", x: 120, y: 74, accent: "indigo" as const },
  { id: "br-calvin", label: "Calvin Cycle", x: 380, y: 74, accent: "teal" as const },
  { id: "br-atp", label: "ATP & NADPH", x: 120, y: 206, accent: "teal" as const },
  { id: "br-chloro", label: "Chloroplast", x: 380, y: 206, accent: "indigo" as const },
] as const;
