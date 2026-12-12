"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  BookOpen,
  Brain,
  Calendar,
  Clock,
  Sparkles,
  Users,
  Zap,
} from "lucide-react"
import {
  motion,
  stagger,
  useMotionValueEvent,
  useScroll,
  type Variants,
} from "motion/react"
import { Button } from "@/components/ui/button"
import { FeatureShowcaseSection } from "@/components/feature-showcase/FeatureShowcaseSection"
import {
  BottomCtaSection,
  HomepageFooter,
} from "@/components/homepage/HomepageClosing"
import { HomepageNavbar } from "@/components/homepage/HomepageNavbar"
import { HomepageStarfield } from "@/components/homepage/HomepageStarfield"
import { KnowledgeGraphShowcase } from "@/components/knowledge-graph/KnowledgeGraphShowcase"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import About from "../about/page"
import AIHeroSection from "./Ai-Hero-Section"

const easeOutSmooth = [0.22, 1, 0.36, 1] as const

const sectionRevealVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: easeOutSmooth },
  },
}

const gridRevealVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: stagger(0.06),
    },
  },
}

const smallGridRevealVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: stagger(0.05),
    },
  },
}

const cardItemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: easeOutSmooth },
  },
}

const reducedRevealVariants: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0 },
  },
}

export default function MainPage() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)
  const [hasMounted, setHasMounted] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const reduceMotion = usePrefersReducedMotion()
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, "change", (latest) => {
    const nextScrolled = latest > 16
    setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled))
  })

  useEffect(() => {
    setHasMounted(true)
    const loginStatus = localStorage.getItem("isLogin") === "true"
    setIsLoggedIn(loginStatus)
    setIsScrolled(window.scrollY > 16)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("isLogin")
    localStorage.removeItem("userId")
    document.cookie = "isLogin=; path=/; max-age=0"
    setIsLoggedIn(false)
  }

  return (
    <div id="top" className="w-full bg-background text-foreground">
      {/* Editorial Homepage Navbar */}
      <HomepageNavbar
        isLoggedIn={isLoggedIn}
        isAuthResolved={hasMounted}
        isScrolled={isScrolled}
        onLogout={handleLogout}
      />

      {/* Hero Section */}
      <section className="relative w-full bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_75%_35%,rgba(79,70,229,0.06),transparent)] dark:bg-[radial-gradient(ellipse_70%_50%_at_75%_35%,rgba(129,140,248,0.12),transparent)]" />
          <HomepageStarfield />
        </div>
        <div className="relative z-10 w-full">
          <AIHeroSection />
        </div>
      </section>

      {/* About + Timeline */}
      <section id="about" className="w-full bg-background scroll-mt-20">
        <About />
      </section>

      {/* Interactive Feature Showcase (Core Capabilities) */}
      <FeatureShowcaseSection />

      {/* Interactive 3D Knowledge Graph Showcase */}
      <KnowledgeGraphShowcase />

      {/* More Powerful Features */}
      <section id="features" className="bg-secondary/60 py-20 border-y border-border scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={reduceMotion ? reducedRevealVariants : sectionRevealVariants}
            initial={reduceMotion ? false : "hidden"}
            animate={reduceMotion ? "visible" : undefined}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="max-w-2xl mx-auto text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
              More Powerful Features
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              StudyMate AI is packed with tools designed specifically for student success.
            </p>
          </motion.div>

          {/* Preserve AI Blogs Discoverability */}
          <motion.div
            variants={reduceMotion ? reducedRevealVariants : cardItemVariants}
            initial={reduceMotion ? false : "hidden"}
            animate={reduceMotion ? "visible" : undefined}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="mb-6 rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 shrink-0 rounded-xl border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text flex items-center justify-center">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  AI Blogs &amp; Community Explore
                </h3>
                <p className="mt-1 text-sm text-muted-foreground max-w-2xl leading-relaxed">
                  Read and publish structured study blogs across Technology, AI, Design, and Tutorials—with community likes, comments, and author profiles.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button asChild size="sm" className="font-medium">
                <Link href="/blog">Open AI Blogs</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="font-medium">
                <Link href="/explore">Explore Community</Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            variants={reduceMotion ? reducedRevealVariants : smallGridRevealVariants}
            initial={reduceMotion ? false : "hidden"}
            animate={reduceMotion ? "visible" : undefined}
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <SmallFeatureCard
                icon={<Brain className="h-5 w-5" />}
                title="Spaced Repetition"
                description="Optimize your memory retention with scientifically-proven study intervals"
              />
            </motion.div>
            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <SmallFeatureCard
                icon={<Calendar className="h-5 w-5" />}
                title="Study Planner"
                description="Create balanced study schedules that adapt to your learning pace"
              />
            </motion.div>
            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <SmallFeatureCard
                icon={<Clock className="h-5 w-5" />}
                title="Focus Timer"
                description="Stay productive with customizable Pomodoro timers and break reminders"
              />
            </motion.div>
            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <SmallFeatureCard
                icon={<Users className="h-5 w-5" />}
                title="Study Groups"
                description="Form virtual study groups and collaborate with classmates"
              />
            </motion.div>
            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <SmallFeatureCard
                icon={<Sparkles className="h-5 w-5" />}
                title="Flashcards"
                description="Generate AI-powered flashcards from your notes or textbooks"
              />
            </motion.div>
            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <SmallFeatureCard
                icon={<Zap className="h-5 w-5" />}
                title="Quick Quizzes"
                description="Test your knowledge with auto-generated quizzes on any topic"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Bottom CTA & Editorial Footer */}
      <BottomCtaSection isLoggedIn={isLoggedIn} isAuthResolved={hasMounted} />
      <HomepageFooter />
    </div>
  )
}

interface SmallFeatureCardProps {
  icon: React.ReactNode
  title: string
  description: string
}

function SmallFeatureCard({ icon, title, description }: SmallFeatureCardProps) {
  return (
    <div className="group/card h-full rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      <div className="w-10 h-10 rounded-lg border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text flex items-center justify-center mb-4 transition-transform duration-200 motion-safe:group-hover/card:scale-105 motion-reduce:transition-none">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1.5">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  )
}
