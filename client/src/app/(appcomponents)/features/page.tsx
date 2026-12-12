"use client"

import Link from "next/link"
import { motion } from "motion/react"
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  Compass,
  Download,
  ImageIcon,
  MessageSquare,
  Network,
  Sparkles,
  Users,
} from "lucide-react"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

const CORE_PILLARS = [
  {
    icon: MessageSquare,
    title: "AI Chat & Smart Summaries",
    description:
      "Ask academic questions, switch between standard and smart study summaries, and export notes directly as formatted PDFs.",
    href: "/chat",
    cta: "Open AI Chat",
    accent: "indigo" as const,
  },
  {
    icon: Network,
    title: "Interactive Mind Map Generator",
    description:
      "Convert broad concepts into structured node-and-edge hierarchies you can inspect, pan, zoom, and export as PNG or PDF.",
    href: "/mindmap",
    cta: "Try Mind Maps",
    accent: "teal" as const,
  },
  {
    icon: CheckSquare,
    title: "Smart Study Todo Manager",
    description:
      "Track high, medium, and low priority coursework tasks with completion toggles, filters, and bulk management.",
    href: "/todos",
    cta: "Manage Todos",
    accent: "teal" as const,
  },
  {
    icon: BookOpen,
    title: "AI Study Blogs",
    description:
      "Publish clear topic explanations, upload cover images, and build a shared reference library with fellow learners.",
    href: "/blog",
    cta: "Explore Blogs",
    accent: "indigo" as const,
  },
]

const WORKFLOW_CAPABILITIES = [
  {
    icon: ImageIcon,
    title: "Note & Image Uploads",
    description: "Attach lecture slides or textbook snapshots directly into AI Chat conversations for fast explanations.",
  },
  {
    icon: Download,
    title: "Portable Exports",
    description: "Download chat conversations as A4 PDFs and export generated mind maps as clean PNG or PDF files.",
  },
  {
    icon: Sparkles,
    title: "Normal & Smart Modes",
    description: "Balance everyday Q&A with focused smart summaries tailored for dense revision material.",
  },
  {
    icon: Compass,
    title: "Community Discovery",
    description: "Filter student-authored study blogs by topic and sort by newest, popular, or most discussed.",
  },
  {
    icon: Users,
    title: "Creator Profiles",
    description: "Follow authors, track shared posts, and maintain a clean public academic profile.",
  },
  {
    icon: CheckSquare,
    title: "Accessible by Design",
    description: "Built with keyboard navigation, semantic contrast tokens, and live reduced-motion support.",
  },
]

export default function FeaturesPage() {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />

      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-border bg-background py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,rgba(79,70,229,0.06),transparent)] dark:bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,rgba(129,140,248,0.12),transparent)]"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Badge className="mb-4 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
              Complete Study Workspace
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Built to Turn Complex Material Into Clear Understanding
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              From conversational summaries and visual mind maps to focused task tracking, every StudyMate AI tool works together in one calm interface.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="group font-semibold">
                <Link href="/register">
                  Get Started Free
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="font-semibold">
                <Link href="/producttour">Take Product Tour</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Four Core Study Pillars</h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Purpose-built workflows designed around how students actually learn and revise.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              const tone =
                pillar.accent === "indigo"
                  ? "border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text"
                  : "border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text"
              return (
                <Card
                  key={pillar.title}
                  className="group border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
                >
                  <CardContent className="flex h-full flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl border ${tone}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mb-2 text-xl font-semibold text-foreground">{pillar.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{pillar.description}</p>
                    </div>
                    <div className="mt-6">
                      <Link
                        href={pillar.href}
                        className="inline-flex items-center text-sm font-semibold text-brand-indigo-text hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        {pillar.cta}
                        <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Workflow Capabilities */}
      <section className="border-y border-border bg-secondary/55 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Practical Details That Keep You Flowing
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Built for fast capture, portable exports, and calm daily study sessions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_CAPABILITIES.map((item) => {
              const Icon = item.icon
              return (
                <Card
                  key={item.title}
                  className="border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow,transform] duration-200 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
                >
                  <CardContent className="p-6">
                    <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-lg border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mb-1.5 text-base font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Card className="border-border bg-card p-8 text-center shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)] sm:p-12">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Ready to Organize Your Next Study Session?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Create your free workspace or inspect the plans built for students and teams.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="font-semibold">
                <Link href="/register">Sign Up Free</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="font-semibold">
                <Link href="/pricing">View Pricing</Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
