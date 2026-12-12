"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { AnimatePresence } from "motion/react"
import { ArrowDown, Bot } from "lucide-react"
import { ChatMessageItem } from "@/components/chat/ChatMessageItem"
import { Button } from "@/components/ui/button"
import type { ChatMessage, ChatRetryPayload } from "@/lib/chat"

interface ChatMessageListProps {
  activeChatId: string | null
  messages: ChatMessage[]
  streamingMessageId: string | null
  isLoading: boolean
  reduceMotion: boolean
  onRetry: (payload: ChatRetryPayload) => void
  onEditPrompt: (payload: ChatRetryPayload) => void
}

const NEAR_BOTTOM_REENGAGE_PX = 36
const SHOW_JUMP_THRESHOLD_PX = 56

export function ChatMessageList({
  activeChatId,
  messages,
  streamingMessageId,
  isLoading,
  reduceMotion,
  onRetry,
  onEditPrompt,
}: ChatMessageListProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const contentStackRef = useRef<HTMLDivElement>(null)
  const isAutoFollowRef = useRef(true)
  const lastScrollTopRef = useRef(0)
  const showJumpRef = useRef(false)
  const programmaticScrollUntilRef = useRef(0)
  const prevChatIdRef = useRef<string | null>(activeChatId)
  const prevMessageCountRef = useRef<number>(messages.length)
  const [showJumpToLatest, setShowJumpToLatest] = useState(false)

  const setJumpVisibility = useCallback((nextVisible: boolean) => {
    if (showJumpRef.current !== nextVisible) {
      showJumpRef.current = nextVisible
      setShowJumpToLatest(nextVisible)
    }
  }, [])

  const syncJumpVisibility = useCallback(() => {
    const el = scrollContainerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    const hasOverflow = el.scrollHeight > el.clientHeight + 24
    setJumpVisibility(
      hasOverflow && !isAutoFollowRef.current && distanceFromBottom > SHOW_JUMP_THRESHOLD_PX,
    )
  }, [setJumpVisibility])

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior) => {
      const el = scrollContainerRef.current
      if (!el) return
      programmaticScrollUntilRef.current =
        performance.now() + (behavior === "smooth" ? 450 : 60)
      el.scrollTo({ top: el.scrollHeight, behavior })
      lastScrollTopRef.current = Math.max(0, el.scrollHeight - el.clientHeight)
      setJumpVisibility(false)
    },
    [setJumpVisibility],
  )

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current
    if (!el) return

    const currentTop = el.scrollTop
    const distanceFromBottom = el.scrollHeight - currentTop - el.clientHeight
    const now = performance.now()

    if (now >= programmaticScrollUntilRef.current) {
      if (currentTop < lastScrollTopRef.current - 2) {
        isAutoFollowRef.current = false
      } else if (distanceFromBottom <= NEAR_BOTTOM_REENGAGE_PX) {
        isAutoFollowRef.current = true
      }
    }

    lastScrollTopRef.current = currentTop
    syncJumpVisibility()
  }, [syncJumpVisibility])

  // Reset scroll state cleanly when switching conversations
  useLayoutEffect(() => {
    if (prevChatIdRef.current !== activeChatId) {
      prevChatIdRef.current = activeChatId
      prevMessageCountRef.current = messages.length
      isAutoFollowRef.current = true
      setJumpVisibility(false)
      const frame = requestAnimationFrame(() => {
        scrollToBottom("auto")
      })
      return () => cancelAnimationFrame(frame)
    }
  }, [activeChatId, messages.length, scrollToBottom, setJumpVisibility])

  // Follow newly appended user prompts immediately; respect manual reading position on bot updates
  useEffect(() => {
    if (prevChatIdRef.current !== activeChatId) return

    const prevCount = prevMessageCountRef.current
    prevMessageCountRef.current = messages.length

    if (messages.length > prevCount) {
      const latestMessage = messages[messages.length - 1]
      if (latestMessage?.role === "user") {
        isAutoFollowRef.current = true
        scrollToBottom(reduceMotion ? "auto" : "smooth")
        return
      }

      if (isAutoFollowRef.current) {
        scrollToBottom(reduceMotion ? "auto" : "smooth")
      } else {
        syncJumpVisibility()
      }
    }
  }, [activeChatId, messages, reduceMotion, scrollToBottom, syncJumpVisibility])

  // Keep bottom anchored during image loads / progressive Markdown growth only when auto-following
  useEffect(() => {
    const stackEl = contentStackRef.current
    if (!stackEl || typeof ResizeObserver === "undefined") return

    const observer = new ResizeObserver(() => {
      if (isAutoFollowRef.current) {
        scrollToBottom("auto")
      } else {
        syncJumpVisibility()
      }
    })

    observer.observe(stackEl)
    return () => observer.disconnect()
  }, [scrollToBottom, syncJumpVisibility])

  const handleRevealProgress = useCallback(() => {
    if (isAutoFollowRef.current) {
      scrollToBottom("auto")
    } else {
      syncJumpVisibility()
    }
  }, [scrollToBottom, syncJumpVisibility])

  const handleJumpToLatest = useCallback(() => {
    isAutoFollowRef.current = true
    scrollToBottom(reduceMotion ? "auto" : "smooth")
  }, [reduceMotion, scrollToBottom])

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-background">
      <div
        id="chat-box"
        ref={scrollContainerRef}
        onScroll={handleScroll}
        onWheel={(e) => {
          if (e.deltaY < 0) {
            isAutoFollowRef.current = false
            syncJumpVisibility()
          }
        }}
        className="flex-1 overflow-y-auto px-4 py-6 sm:px-6"
      >
        <div ref={contentStackRef} className="mx-auto max-w-3xl space-y-6">
          <AnimatePresence initial={false}>
            {messages.map((message, index) => (
              <ChatMessageItem
                key={message.id ?? `msg-${activeChatId ?? "chat"}-${index}`}
                message={message}
                isStreaming={Boolean(message.id && streamingMessageId === message.id)}
                reduceMotion={reduceMotion}
                isBusy={isLoading}
                onRetry={onRetry}
                onEditPrompt={onEditPrompt}
                onRevealProgress={handleRevealProgress}
              />
            ))}
          </AnimatePresence>

          {isLoading && (
            <div
              data-ignore-pdf="true"
              role="status"
              aria-live="polite"
              className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-xs font-medium text-muted-foreground shadow-2xs sm:max-w-xs"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full border border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text">
                <Bot size={13} aria-hidden="true" />
              </div>
              <span>StudyMate AI is thinking...</span>
            </div>
          )}
        </div>
      </div>

      {showJumpToLatest && (
        <div
          data-ignore-pdf="true"
          className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-4"
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleJumpToLatest}
            aria-label="Jump to latest message"
            className="pointer-events-auto h-9 rounded-full border-border bg-card/95 px-3.5 text-xs font-medium text-foreground shadow-md backdrop-blur-xs hover:bg-secondary"
          >
            <ArrowDown size={14} className="mr-1.5" aria-hidden="true" />
            <span>Jump to latest</span>
          </Button>
        </div>
      )}
    </div>
  )
}
