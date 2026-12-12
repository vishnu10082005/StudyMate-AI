export type ShowcaseFeatureId =
  | "ai-chat"
  | "mind-maps"
  | "smart-summaries"
  | "smart-todos";

export type ShowcaseAccent = "indigo" | "teal";

export interface ShowcaseFeatureItem {
  id: ShowcaseFeatureId;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  capabilities: readonly string[];
  accent: ShowcaseAccent;
  href: string;
  ctaLabel: string;
}

export const SHOWCASE_FEATURES: readonly ShowcaseFeatureItem[] = [
  {
    id: "ai-chat",
    title: "AI Study Chat",
    shortTitle: "Study Chat",
    tagline: "Multi-thread academic Q&A with Markdown & image support",
    description:
      "Work through difficult topics across saved chat threads with formatted Markdown answers, study image uploads, and multi-page A4 PDF export.",
    capabilities: [
      "Switch cleanly between saved conversation threads",
      "Attach study images and view Markdown tables & code blocks",
      "Download full conversations as formatted A4 PDFs",
    ],
    accent: "indigo",
    href: "/chat",
    ctaLabel: "Open AI Study Chat",
  },
  {
    id: "mind-maps",
    title: "AI Mind Maps",
    shortTitle: "Mind Maps",
    tagline: "Turn any topic into an interactive visual concept canvas",
    description:
      "Generate structured concept hierarchies with auto-layout, zoom and pan around branches, and export your map as PNG or landscape A4 PDF.",
    capabilities: [
      "Auto-structured concept nodes (up to 3 free, 5 Pro)",
      "Interactive zoom, pan, minimap, and drag positioning",
      "Export saved mind maps cleanly as PNG or PDF",
    ],
    accent: "teal",
    href: "/mindmap",
    ctaLabel: "Open Mind Map Generator",
  },
  {
    id: "smart-summaries",
    title: "Smart Summaries",
    shortTitle: "Smart Summaries",
    tagline: "Structured deep explanations inside your chat composer",
    description:
      "Toggle into Smart mode inside AI Chat to distill dense notes and uploaded study images into structured explanations with clear Key Points.",
    capabilities: [
      "Switch between Normal Q&A and Smart Summary mode",
      "Structured Key Points built for rapid revision",
      "5 free daily summaries (resets 4:30 AM) or unlimited Pro",
    ],
    accent: "teal",
    href: "/chat",
    ctaLabel: "Try Smart Summary in Chat",
  },
  {
    id: "smart-todos",
    title: "Smart Todos",
    shortTitle: "Smart Todos",
    tagline: "Organize daily study tasks by priority and status",
    description:
      "Track assignments with titles, optional descriptions, Low/Medium/High priority labels, multi-select bulk actions, and quick status filters.",
    capabilities: [
      "Filter by All, Active, Done, High, Medium, or Low priority",
      "Edit task details, categories, and priority levels anytime",
      "Multi-select checkboxes for fast bulk cleanup",
    ],
    accent: "indigo",
    href: "/todos",
    ctaLabel: "Open Study Todos",
  },
] as const;

export const CHAT_DEMO_PROMPTS = [
  {
    id: "complexity",
    label: "Time Complexity",
    question: "Explain O(n log n) vs O(n²) sorting with a quick example.",
    answerHeading: "Comparing O(n log n) and O(n²)",
    answerBody:
      "Divide-and-conquer sorts like Merge Sort split the array in half (log n levels) and merge n items per level. Nested-loop sorts compare every pair, scaling quadratically.",
    codeSnippet: "mergeSort(arr) // O(n log n) vs nested loops // O(n²)",
  },
  {
    id: "currying",
    label: "JS Currying",
    question: "How does function currying work in JavaScript?",
    answerHeading: "Currying Breaks Multi-Arg Functions Into Steps",
    answerBody:
      "Instead of taking f(a, b) together, a curried function returns nested functions f(a)(b) so arguments can be reused via closures.",
    codeSnippet: "const add = (a) => (b) => a + b; add(2)(3) // 5",
  },
] as const;

export const MINDMAP_DEMO_NODES = [
  {
    id: "processes",
    label: "Processes",
    x: 112,
    y: 66,
    note: "Isolated execution unit with its own memory address space and PCB.",
  },
  {
    id: "paging",
    label: "Memory Paging",
    x: 260,
    y: 52,
    note: "Maps fixed-size virtual pages to physical frames via page tables.",
  },
  {
    id: "deadlocks",
    label: "Deadlocks",
    x: 408,
    y: 66,
    note: "Requires mutual exclusion, hold-and-wait, no preemption, and circular wait.",
  },
] as const;

export interface DemoTodoItem {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  done: boolean;
}

export const INITIAL_DEMO_TODOS: readonly DemoTodoItem[] = [
  {
    id: "todo-1",
    title: "Summarize Neural Networks Lecture 4",
    priority: "high",
    done: false,
  },
  {
    id: "todo-2",
    title: "Export OS Paging Mind Map as PDF",
    priority: "medium",
    done: true,
  },
  {
    id: "todo-3",
    title: "Practice 5 Recursion Chat Questions",
    priority: "high",
    done: false,
  },
  {
    id: "todo-4",
    title: "Organize week-2 revision notes",
    priority: "low",
    done: false,
  },
] as const;
