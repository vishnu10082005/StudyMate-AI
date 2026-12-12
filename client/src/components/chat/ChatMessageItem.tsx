"use client"

import { memo, useEffect, useId, useRef, useState } from "react"
import Image from "next/image"
import { motion } from "motion/react"
import {
  AlertCircle,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Pencil,
  RotateCcw,
  User,
} from "lucide-react"
import AiResponse from "@/components/ui/ai_response"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { copyTextToClipboard, type ChatMessage, type ChatRetryPayload } from "@/lib/chat"
import { cn } from "@/lib/utils"

interface ChatMessageItemProps {
  message: ChatMessage
  isStreaming: boolean
  reduceMotion: boolean
  isBusy: boolean
  onRetry: (payload: ChatRetryPayload) => void
  onEditPrompt: (payload: ChatRetryPayload) => void
  onRevealProgress?: () => void
}

const LONG_PROMPT_CHAR_THRESHOLD = 420
const LONG_PROMPT_LINE_THRESHOLD = 8

function formatTimestamp(timestamp?: Date | string): string {
  if (!timestamp) return ""
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

export const ChatMessageItem = memo(function ChatMessageItem({
  message,
  isStreaming,
  reduceMotion,
  isBusy,
  onRetry,
  onEditPrompt,
  onRevealProgress,
}: ChatMessageItemProps) {
  const [copiedResponse, setCopiedResponse] = useState(false)
  const [isPromptExpanded, setIsPromptExpanded] = useState(false)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const promptTextId = useId()
  const { toast } = useToast()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const isError = message.status === "error"
  const isCancelled = message.status === "cancelled"
  const retryPayload = message.retryPayload
  const canCopyResponse =
    message.role === "bot" && !isError && !isCancelled && Boolean(message.content?.trim())

  const userContent = message.content ?? ""
  const isLongUserPrompt =
    message.role === "user" &&
    (userContent.length > LONG_PROMPT_CHAR_THRESHOLD ||
      userContent.split(/\r?\n/).length > LONG_PROMPT_LINE_THRESHOLD)

  const handleCopyResponse = async () => {
    const result = await copyTextToClipboard(message.content || "")
    if (!result.ok) {
      toast({
        title: "Copy failed",
        description: result.error,
        variant: "destructive",
      })
      return
    }

    setCopiedResponse(true)
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = setTimeout(() => {
      setCopiedResponse(false)
      copyTimerRef.current = null
    }, 2000)
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[88%] rounded-2xl border p-4 sm:max-w-[82%] sm:p-5",
          message.role === "user"
            ? "border-brand-indigo-border bg-brand-indigo-subtle text-foreground"
            : isError
              ? "border-destructive-border bg-destructive-subtle text-destructive-text"
              : isCancelled
                ? "border-border bg-secondary/70 text-foreground"
                : "border-border bg-card text-ink-body shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]",
        )}
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full border",
                message.role === "user"
                  ? "border-brand-indigo-border bg-card text-brand-indigo-text"
                  : isError
                    ? "border-destructive-border bg-card text-destructive-text"
                    : "border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text",
              )}
            >
              {message.role === "user" ? (
                <User size={14} />
              ) : isError ? (
                <AlertCircle size={14} />
              ) : (
                <Bot size={14} />
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-semibold text-foreground">
                {message.role === "user" ? "You" : isError ? "Request issue" : "StudyMate AI"}
              </span>
              {message.timestamp && (
                <span className="text-[11px] text-muted-foreground">
                  {formatTimestamp(message.timestamp)}
                </span>
              )}
            </div>
          </div>

          {canCopyResponse && (
            <button
              type="button"
              data-ignore-pdf="true"
              onClick={handleCopyResponse}
              aria-label={copiedResponse ? "Response copied" : "Copy response"}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-transparent px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-border hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            >
              {copiedResponse ? (
                <>
                  <Check size={13} className="text-success" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>

        {message.image && (
          <div className="mb-3 overflow-hidden rounded-xl border border-border bg-background">
            <Image
              src={message.image}
              alt="Uploaded study material"
              width={360}
              height={240}
              className="max-h-[300px] w-auto object-contain"
              unoptimized
            />
          </div>
        )}

        {message.role === "bot" ? (
          isError || isCancelled ? (
            <p className={cn("text-sm leading-relaxed", isError ? "text-destructive-text" : "text-muted-foreground")}>
              {message.content}
            </p>
          ) : (
            <AiResponse
              content={message.content || ""}
              isStreaming={isStreaming}
              streamingSpeed={22}
              onRevealProgress={isStreaming ? onRevealProgress : undefined}
            />
          )
        ) : (
          <div>
            <p
              id={promptTextId}
              data-pdf-unclamp={isLongUserPrompt ? "true" : undefined}
              className={cn(
                "whitespace-pre-wrap text-sm leading-relaxed text-foreground sm:text-[15px]",
                isLongUserPrompt && !isPromptExpanded && "line-clamp-6",
              )}
            >
              {userContent}
            </p>
            {isLongUserPrompt && (
              <button
                type="button"
                data-ignore-pdf="true"
                aria-expanded={isPromptExpanded}
                aria-controls={promptTextId}
                onClick={() => setIsPromptExpanded((prev) => !prev)}
                className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-brand-indigo-text hover:underline focus-visible:rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isPromptExpanded ? (
                  <>
                    <ChevronUp size={14} aria-hidden="true" />
                    <span>Show less</span>
                  </>
                ) : (
                  <>
                    <ChevronDown size={14} aria-hidden="true" />
                    <span>Show more</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {(isError || isCancelled) && retryPayload && (
          <div data-ignore-pdf="true" className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() => onRetry(retryPayload)}
              className="h-8 bg-card text-xs text-foreground"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isBusy}
              onClick={() => onEditPrompt(retryPayload)}
              className="h-8 text-xs text-foreground"
            >
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Edit prompt
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  )
})
