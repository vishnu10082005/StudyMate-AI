"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { BookOpen, Bot, Lightbulb, ListChecks, MessageSquarePlus, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

interface ChatWelcomeStateProps {
  onNewChat: () => void
  onSelectStarterPrompt: (prompt: string) => void
}

const STARTER_PROMPTS = [
  {
    title: "Summarize lecture notes",
    description: "Condense messy class notes into structured headings and core definitions.",
    prompt: "Summarize these lecture notes into clear sections and key takeaways:\n\n",
    icon: BookOpen,
    tone: "text-brand-indigo-text bg-brand-indigo-subtle border-brand-indigo-border",
  },
  {
    title: "Explain a difficult concept",
    description: "Break down a complex topic step by step with simple real-world analogies.",
    prompt: "Explain this concept in simple terms with a concrete example: ",
    icon: Lightbulb,
    tone: "text-brand-teal-text bg-brand-teal-subtle border-brand-teal-border",
  },
  {
    title: "Extract important key points",
    description: "Pull high-yield exam bullets and definitions from a reading passage.",
    prompt: "Extract the most important revision bullet points and terms from this text:\n\n",
    icon: ListChecks,
    tone: "text-brand-indigo-text bg-brand-indigo-subtle border-brand-indigo-border",
  },
] as const

export function ChatWelcomeState({
  onNewChat,
  onSelectStarterPrompt,
}: ChatWelcomeStateProps) {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <div className="flex flex-1 items-start justify-center overflow-y-auto px-4 py-5 sm:items-center sm:p-6">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-2xl"
      >
        <Card className="border-border bg-card shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)]">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                <Bot className="h-8 w-8" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Welcome to Your AI Study Chat
                </h2>
                <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Pick a study starter below, start typing right away in the composer, or reopen a saved thread from the sidebar.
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

              <div className="grid w-full grid-cols-1 gap-3 pt-2 text-left sm:grid-cols-3">
                {STARTER_PROMPTS.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => onSelectStarterPrompt(item.prompt)}
                      className="flex cursor-pointer flex-col items-start rounded-xl border border-border bg-secondary/45 p-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-200 hover:border-brand-indigo-border hover:bg-secondary/80 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
                    >
                      <div
                        className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg border ${item.tone}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-semibold text-foreground">{item.title}</span>
                      <span className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-center gap-2 pt-1 text-xs font-medium text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                <span>AI Assistant is ready — type below or choose a template</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
