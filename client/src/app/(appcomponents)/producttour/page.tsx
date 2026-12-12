"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowLeft, ArrowRight, BookOpen, CheckSquare, MessageSquare, Network, Video } from "lucide-react"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

const TOUR_STEPS = [
  {
    id: "chat",
    step: "01",
    title: "AI Chat & Smart Summaries",
    summary:
      "Start a topic conversation, attach lecture images, toggle Normal or Smart Summary mode, and export transcripts cleanly as PDFs.",
    image: "/T1-1.png",
    route: "/chat",
    cta: "Try AI Chat",
    icon: MessageSquare,
  },
  {
    id: "mindmap",
    step: "02",
    title: "Visual Mind Map Generator",
    summary:
      "Turn dense chapters into structured node-and-edge hierarchies on a calm dot-grid canvas with zoom, pan, and PNG/PDF export.",
    image: "/T1-2.png",
    route: "/mindmap",
    cta: "Open Mind Maps",
    icon: Network,
  },
  {
    id: "todos",
    step: "03",
    title: "Focused Study Todos",
    summary:
      "Prioritize assignments and exam revision milestones with status filters, categories, and bulk task actions.",
    image: "/T1-3.png",
    route: "/todos",
    cta: "View Todos",
    icon: CheckSquare,
  },
  {
    id: "blog",
    step: "04",
    title: "AI Blogs & Community Discovery",
    summary:
      "Author concise explanations with cover media and browse study guides published across the StudyMate AI community.",
    image: "/T1-4.png",
    route: "/explore",
    cta: "Explore Community",
    icon: BookOpen,
  },
]

export default function ProductTour() {
  const [activeIndex, setActiveIndex] = useState(0)
  const reduceMotion = usePrefersReducedMotion()
  const activeStep = TOUR_STEPS[activeIndex]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />

      <main className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(79,70,229,0.06),transparent)] dark:bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(129,140,248,0.12),transparent)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mb-12 max-w-3xl text-center"
          >
            <Badge className="mb-4 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
              <Video className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Interactive Product Walkthrough
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Explore StudyMate AI Step by Step
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Guided video walkthroughs are coming soon. In the meantime, inspect each workspace screen below and jump directly into the tools.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Step Selector */}
            <div className="space-y-3 lg:col-span-5">
              {TOUR_STEPS.map((item, idx) => {
                const Icon = item.icon
                const isSelected = idx === activeIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full rounded-xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? "border-primary bg-card shadow-[0_6px_20px_rgba(79,70,229,0.08)] dark:shadow-[0_6px_20px_rgba(91,82,240,0.22)]"
                        : "border-border bg-card/70 hover:bg-card"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                          isSelected
                            ? "border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text"
                            : "border-border bg-secondary text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Step {item.step}
                        </div>
                        <h2 className="mt-0.5 text-base font-semibold text-foreground">{item.title}</h2>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Product Preview Frame */}
            <div className="lg:col-span-7">
              <Card className="overflow-hidden border-border bg-card py-0 shadow-[0_10px_30px_rgba(24,24,27,0.06)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.32)]">
                <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    StudyMate AI — {activeStep.title}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">{activeStep.route}</span>
                </div>

                <CardContent className="p-5 sm:p-6">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-secondary/35">
                    <Image
                      src={activeStep.image}
                      alt={activeStep.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{activeStep.title}</h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">{activeStep.summary}</p>
                    </div>
                    <Button asChild size="sm" className="shrink-0">
                      <Link href={activeStep.route}>
                        {activeStep.cta}
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Button asChild variant="outline">
                  <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Return To Home
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/register">
                    Start Studying Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
