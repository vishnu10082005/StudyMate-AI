"use client"

import { useEffect, useRef, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

interface AiResponseProps {
  content: string
  isStreaming?: boolean
  streamingSpeed?: number
}

export default function AiResponse({
  content,
  isStreaming = false,
  streamingSpeed = 24,
}: AiResponseProps) {
  const reduceMotion = usePrefersReducedMotion()
  const [displayedContent, setDisplayedContent] = useState(content)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }

    if (!isStreaming || reduceMotion || !content) {
      setDisplayedContent(content)
      return
    }

    setDisplayedContent("")
    let currentIndex = 0
    let isCancelled = false

    const streamStep = () => {
      if (isCancelled) return
      currentIndex += 1
      setDisplayedContent(content.slice(0, currentIndex))
      if (currentIndex < content.length) {
        timeoutRef.current = setTimeout(streamStep, streamingSpeed)
      }
    }

    timeoutRef.current = setTimeout(streamStep, streamingSpeed)

    return () => {
      isCancelled = true
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [content, isStreaming, reduceMotion, streamingSpeed])

  const isTypingActive = isStreaming && !reduceMotion && displayedContent.length < content.length

  return (
    <div className="space-y-3 text-sm leading-7 text-ink-body sm:text-[15px] [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children, ...props }) => (
            <h1 className="mt-4 text-lg font-bold tracking-tight text-foreground first:mt-0" {...props}>
              {children}
            </h1>
          ),
          h2: ({ children, ...props }) => (
            <h2 className="mt-4 text-base font-semibold tracking-tight text-foreground first:mt-0" {...props}>
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="mt-3 text-sm font-semibold text-foreground first:mt-0" {...props}>
              {children}
            </h3>
          ),
          p: ({ children, ...props }) => (
            <p className="leading-7 text-ink-body" {...props}>
              {children}
            </p>
          ),
          ul: ({ children, ...props }) => (
            <ul className="list-disc space-y-1.5 pl-5 text-ink-body" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol className="list-decimal space-y-1.5 pl-5 text-ink-body" {...props}>
              {children}
            </ol>
          ),
          li: ({ children, ...props }) => (
            <li className="leading-relaxed" {...props}>
              {children}
            </li>
          ),
          blockquote: ({ children, ...props }) => (
            <blockquote
              className="border-l-2 border-primary bg-secondary/45 py-1 pl-4 pr-3 italic text-muted-foreground rounded-r-md"
              {...props}
            >
              {children}
            </blockquote>
          ),
          a: ({ children, ...props }) => (
            <a className="font-medium text-primary underline-offset-4 hover:underline" {...props}>
              {children}
            </a>
          ),
          code: ({ children, ...props }) => (
            <code
              className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
              {...props}
            >
              {children}
            </code>
          ),
          pre: ({ children, ...props }) => (
            <pre
              className="my-3 overflow-x-auto rounded-xl border border-border bg-secondary p-4 font-mono text-xs leading-6 text-foreground sm:text-sm"
              {...props}
            >
              {children}
            </pre>
          ),
          table: ({ children, ...props }) => (
            <div className="my-3 w-full overflow-x-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-left text-xs sm:text-sm" {...props}>
                {children}
              </table>
            </div>
          ),
          th: ({ children, ...props }) => (
            <th className="border-b border-border bg-secondary/70 px-3 py-2 font-semibold text-foreground" {...props}>
              {children}
            </th>
          ),
          td: ({ children, ...props }) => (
            <td className="border-b border-border/60 px-3 py-2 text-ink-body" {...props}>
              {children}
            </td>
          ),
        }}
      >
        {displayedContent}
      </ReactMarkdown>
      {isTypingActive && (
        <span aria-hidden="true" className="ml-1 inline-block h-4 w-1.5 rounded-xs bg-primary animate-pulse motion-reduce:hidden" />
      )}
    </div>
  )
}
