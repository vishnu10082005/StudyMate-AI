"use client"

import type React from "react"
import { useEffect, useId, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Brain,
  Calendar,
  CheckSquare,
  ChevronDown,
  CircleUser,
  Clock,
  Menu,
  MessageSquare,
  Network,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react"
import { AnimatePresence, motion, stagger, type Variants } from "motion/react"
import { Button } from "@/components/ui/button"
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

const footerRevealVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: easeOutSmooth },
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
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)
  const [hasMounted, setHasMounted] = useState(false)
  const reduceMotion = usePrefersReducedMotion()
  const mobileNavId = useId()

  useEffect(() => {
    setHasMounted(true)
    const loginStatus = localStorage.getItem("isLogin") === "true"
    setIsLoggedIn(loginStatus)
  }, [])

  return (
    <div className="w-full bg-background text-foreground">
      {/* Sticky Editorial Navbar */}
      <header className="sticky top-0 left-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-semibold text-lg tracking-tight text-foreground rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
            <span>StudyMate AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground">
            <Link
              href="#about"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              About
            </Link>
            <Link
              href="#features"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Pricing
            </Link>
            <Link
              href="/dashboard"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Dashboard
            </Link>
            <Link
              href="/explore"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Explore Community
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3 min-w-[84px] justify-end">
            {hasMounted &&
              (isLoggedIn ? (
                <Link
                  href="/profile"
                  aria-label="Profile"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-secondary text-foreground hover:bg-accent hover:shadow-sm transition-[color,background-color,border-color,box-shadow,transform] duration-150 motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <CircleUser className="h-5 w-5" />
                </Link>
              ) : (
                <Button asChild size="sm" className="px-4 font-medium">
                  <Link href="/login">Login</Link>
                </Button>
              ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls={mobileNavId}
            className="md:hidden h-10 w-10 rounded-lg bg-card"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>

        <AnimatePresence initial={false}>
          {isMenuOpen && (
            <motion.div
              id={mobileNavId}
              key="mobile-menu"
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: easeOutSmooth }}
              className="md:hidden overflow-hidden border-t border-border bg-card shadow-md"
            >
              <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col space-y-2 text-sm font-medium">
                <Link
                  href="#about"
                  className="rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={() => setIsMenuOpen(false)}
                >
                  About
                </Link>
                <Link
                  href="#features"
                  className="rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Features
                </Link>
                <Link
                  href="/pricing"
                  className="rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Pricing
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/explore"
                  className="rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Explore Community
                </Link>
                {hasMounted && (
                  <div className="pt-2 border-t border-border">
                    {isLoggedIn ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full border-destructive-border bg-destructive-subtle text-destructive hover:bg-destructive-subtle/80 hover:text-destructive"
                        onClick={() => {
                          localStorage.removeItem("isLogin")
                          setIsLoggedIn(false)
                          setIsMenuOpen(false)
                        }}
                      >
                        Logout
                      </Button>
                    ) : (
                      <Button asChild className="w-full">
                        <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                          Login
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative w-full bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_75%_35%,rgba(79,70,229,0.06),transparent)]"
        />
        <div className="relative z-10 w-full">
          <AIHeroSection />
        </div>
      </section>

      {/* About + Timeline */}
      <section id="about" className="w-full bg-background scroll-mt-20">
        <About />
      </section>

      {/* Core Capabilities */}
      <section className="bg-background py-20 border-t border-border">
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
              Supercharge Your Learning Journey
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Discover how StudyMate AI transforms the way you learn, study, and retain information.
            </p>
          </motion.div>

          <motion.div
            variants={reduceMotion ? reducedRevealVariants : gridRevealVariants}
            initial={reduceMotion ? false : "hidden"}
            animate={reduceMotion ? "visible" : undefined}
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <FeatureCard
                icon={<MessageSquare className="h-6 w-6" />}
                title="AI Chat Assistant"
                description="Get 24/7 doubt-solving and learning support from an AI chat that understands your questions and provides clear explanations."
                details={[
                  "Instant answers to academic questions",
                  "Personalized explanations based on your learning style",
                  "Available anytime, anywhere you need help",
                ]}
                accent="indigo"
              />
            </motion.div>

            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <FeatureCard
                icon={<Network className="h-6 w-6" />}
                title="Mind Map Generator"
                description="Visualize topics with auto-generated mind maps that help you understand connections between concepts."
                details={[
                  "Transform complex topics into visual learning aids",
                  "Customize and expand mind maps as you learn",
                  "Export and share your visual notes with classmates",
                ]}
                accent="teal"
              />
            </motion.div>

            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <FeatureCard
                icon={<CheckSquare className="h-6 w-6" />}
                title="To-Do List Manager"
                description="Plan your daily study tasks and never miss a topic with our smart task management system."
                details={[
                  "AI-powered study scheduling suggestions",
                  "Track your progress and productivity trends",
                  "Set reminders for important deadlines and exams",
                ]}
                accent="teal"
              />
            </motion.div>

            <motion.div variants={reduceMotion ? reducedRevealVariants : cardItemVariants}>
              <FeatureCard
                icon={<BookOpen className="h-6 w-6" />}
                title="AI Blogs"
                description="Read short and simple AI-written blogs to revise or explore concepts in an easy-to-understand format."
                details={[
                  "Simplified explanations of complex topics",
                  "Regular content updates based on your curriculum",
                  "Save and organize articles for quick revision",
                ]}
                accent="indigo"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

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

      {/* CTA Section */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={reduceMotion ? reducedRevealVariants : sectionRevealVariants}
            initial={reduceMotion ? false : "hidden"}
            animate={reduceMotion ? "visible" : undefined}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="rounded-2xl border border-border bg-card p-8 md:p-14 shadow-[0_8px_30px_rgba(24,24,27,0.05)] text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
              Ready to Transform Your Learning?
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Start organizing your notes, mind maps, and daily study tasks in one calm, focused workspace.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Button asChild size="lg" className="group h-11 px-7 font-semibold">
                <Link href="/register">
                  Get Started Free
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-11 px-7 font-semibold">
                <Link href="/pricing">View Pricing</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="border-t border-border bg-secondary/40 py-8">
        <motion.div
          variants={reduceMotion ? reducedRevealVariants : footerRevealVariants}
          initial={reduceMotion ? false : "hidden"}
          animate={reduceMotion ? "visible" : undefined}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground"
        >
          <div className="inline-flex items-center gap-2 font-medium text-foreground">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            <span>StudyMate AI</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/features"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Pricing
            </Link>
            <Link
              href="/dashboard"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Dashboard
            </Link>
            <Link
              href="/explore"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              Explore
            </Link>
          </div>
        </motion.div>
      </footer>
    </div>
  )
}

interface FeatureCardProps {
  icon: React.ReactNode
  title: string
  description: string
  details: string[]
  accent: "indigo" | "teal"
}

function FeatureCard({ icon, title, description, details, accent }: FeatureCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const reduceMotion = usePrefersReducedMotion()
  const panelId = useId()

  const accentClasses =
    accent === "indigo"
      ? {
          iconWrap: "bg-brand-indigo-subtle border-brand-indigo-border text-primary",
          text: "text-primary",
          dot: "bg-primary",
        }
      : {
          iconWrap: "bg-brand-teal-subtle border-brand-teal-border text-brand-teal",
          text: "text-brand-teal",
          dot: "bg-brand-teal",
        }

  return (
    <div className="group/card h-full rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-border/80 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] transition-[border-color,box-shadow,transform] duration-200 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none overflow-hidden flex flex-col justify-between">
      <div className="p-6">
        <div
          className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 transition-transform duration-200 motion-safe:group-hover/card:scale-105 motion-reduce:transition-none ${accentClasses.iconWrap}`}
        >
          {icon}
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">{description}</p>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              id={panelId}
              key="details"
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: easeOutSmooth }}
              className="overflow-hidden"
            >
              <div className="mt-5 pt-4 border-t border-border">
                <h4 className={`text-sm font-semibold mb-2.5 ${accentClasses.text}`}>Key Benefits:</h4>
                <ul className="space-y-2 text-sm text-ink-body">
                  {details.map((detail, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${accentClasses.dot}`} />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <Link
                    href="#features"
                    className={`group/link inline-flex items-center text-sm font-medium ${accentClasses.text} hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card`}
                  >
                    Learn more
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-150 motion-safe:group-hover/link:translate-x-0.5 motion-reduce:transition-none" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-3 bg-secondary/70 hover:bg-secondary text-sm flex justify-between items-center border-t border-border text-muted-foreground hover:text-foreground transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className="font-medium">{isExpanded ? "Collapse details" : "Explore details"}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>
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
    <div className="group/card h-full rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      <div className="w-10 h-10 rounded-lg border border-brand-indigo-border bg-brand-indigo-subtle text-primary flex items-center justify-center mb-4 transition-transform duration-200 motion-safe:group-hover/card:scale-105 motion-reduce:transition-none">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1.5">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  )
}
