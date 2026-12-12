"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckCircle2, Circle, Sparkles } from "lucide-react"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

type LoadingState = {
  text: string
}

export const MultiStepLoader = ({
  loadingStates,
  loading,
  duration = 2000,
  loop = true,
}: {
  loadingStates: LoadingState[]
  loading?: boolean
  duration?: number
  loop?: boolean
}) => {
  const [currentState, setCurrentState] = useState(0)
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (!loading) {
      setCurrentState(0)
      return
    }
    const timeout = setTimeout(() => {
      setCurrentState((prevState) =>
        loop
          ? prevState === loadingStates.length - 1
            ? 0
            : prevState + 1
          : Math.min(prevState + 1, loadingStates.length - 1),
      )
    }, duration)

    return () => clearTimeout(timeout)
  }, [currentState, loading, loop, loadingStates.length, duration])

  const progressPct = loadingStates.length > 0 ? ((currentState + 1) / loadingStates.length) * 100 : 0

  return (
    <AnimatePresence mode="wait">
      {loading && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-busy="true"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 px-4 backdrop-blur-sm"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px] opacity-70"
          />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[0_12px_40px_rgba(24,24,27,0.08)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)] sm:p-7"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Generating Mind Map</h2>
                <p className="text-xs text-muted-foreground">
                  Step {Math.min(currentState + 1, loadingStates.length)} of {loadingStates.length}
                </p>
              </div>
            </div>

            <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="space-y-2.5">
              {loadingStates.map((loadingState, index) => {
                const isDone = index < currentState
                const isActive = index === currentState
                return (
                  <div
                    key={loadingState.text}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors motion-reduce:transition-none",
                      isActive
                        ? "bg-brand-indigo-subtle/70 font-semibold text-brand-indigo-text"
                        : isDone
                          ? "text-foreground"
                          : "text-muted-foreground",
                    )}
                  >
                    {isDone || isActive ? (
                      <CheckCircle2
                        className={cn("h-4 w-4 shrink-0", isActive ? "text-brand-indigo-text" : "text-brand-teal-text")}
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-border" aria-hidden="true" />
                    )}
                    <span>{loadingState.text}</span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
