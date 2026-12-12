"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { Bot, Compass, HelpCircle, Lightbulb, MessageSquarePlus, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

interface WelcomeCardProps {
  onNewChat?: () => void
}

const SUGGESTION_ITEMS = [
  { title: "Ask questions", icon: HelpCircle, tone: "text-brand-indigo-text bg-brand-indigo-subtle border-brand-indigo-border" },
  { title: "Get clear summaries", icon: Lightbulb, tone: "text-brand-teal-text bg-brand-teal-subtle border-brand-teal-border" },
  { title: "Explore concepts", icon: Compass, tone: "text-brand-indigo-text bg-brand-indigo-subtle border-brand-indigo-border" },
]

export default function WelcomeCard({ onNewChat }: WelcomeCardProps) {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-2xl"
      >
        <Card className="border-border bg-card shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)]">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                <Bot className="h-8 w-8" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome to Your AI Chat</h2>
                <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Start a new conversation or select an existing thread from the sidebar to summarize notes and study smarter.
                </p>
              </div>

              <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
                <Button type="button" onClick={onNewChat} className="w-full font-semibold">
                  <MessageSquarePlus className="mr-2 h-4 w-4" />
                  New Chat
                </Button>

                <Button asChild variant="outline" className="w-full">
                  <Link href="/features">
                    <Sparkles className="mr-2 h-4 w-4 text-brand-indigo-text" />
                    Explore Features
                  </Link>
                </Button>
              </div>

              <div className="grid w-full grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
                {SUGGESTION_ITEMS.map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.title}
                      className="flex flex-col items-center rounded-xl border border-border bg-secondary/45 p-4 text-center transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-xs motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
                    >
                      <div className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg border ${item.tone}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-medium text-foreground">{item.title}</span>
                    </div>
                  )
                })}
              </div>

              <div className="flex items-center justify-center gap-2 pt-2 text-xs font-medium text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                <span>AI Assistant is ready</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
