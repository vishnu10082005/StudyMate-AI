"use client"

import React, { createContext, memo, useContext, useEffect, useRef, useState } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { Check, Copy } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import {
  copyTextToClipboard,
  extractCompleteCodeAtOffset,
  sanitizeMarkdownHref,
} from "@/lib/chat"

interface AiResponseProps {
  content: string
  isStreaming?: boolean
  streamingSpeed?: number
  onRevealProgress?: () => void
}

const AiResponseFullContentContext = createContext("")

const CHUNK_TARGET_CHARS = 20
const CHUNK_MIN_BREAK_CHARS = 10
const CHUNK_MAX_CHARS = 28

/**
 * Advances progressive visual reveal along word/line boundaries when whitespace
 * is nearby, and falls back to bounded fixed steps for unbroken strings/URLs so
 * forward progress is always guaranteed without oversized jumps.
 */
function getNextRevealIndex(content: string, currentIndex: number): number {
  if (currentIndex >= content.length) return content.length

  const minBreak = Math.min(content.length, currentIndex + CHUNK_MIN_BREAK_CHARS)
  const maxBreak = Math.min(content.length, currentIndex + CHUNK_MAX_CHARS)

  for (let i = minBreak; i < maxBreak; i += 1) {
    if (/\s/.test(content[i])) {
      return Math.min(content.length, i + 1)
    }
  }

  return Math.min(
    content.length,
    Math.max(currentIndex + 1, currentIndex + CHUNK_TARGET_CHARS),
  )
}

function extractReactText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractReactText).join("")
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractReactText(node.props.children)
  }
  return ""
}

function extractLanguageLabel(className?: string): string | null {
  if (!className) return null
  const match = className.match(/\blanguage-([a-zA-Z0-9_+#.-]+)\b/)
  return match?.[1] ?? null
}

type MarkdownPreProps = React.ComponentPropsWithoutRef<"pre"> & {
  node?: { position?: { start?: { offset?: number } } }
}

function MarkdownCodeBlock({ children, node, ...props }: MarkdownPreProps) {
  const fullContent = useContext(AiResponseFullContentContext)
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const childArray = React.Children.toArray(children)
  const codeElement = childArray.find((child) =>
    React.isValidElement<{ className?: string; children?: React.ReactNode }>(child),
  ) as React.ReactElement<{ className?: string; children?: React.ReactNode }> | undefined

  const language = extractLanguageLabel(codeElement?.props?.className)
  const displayedCode = extractReactText(codeElement ? codeElement.props.children : children)
  const startOffset = node?.position?.start?.offset

  const handleCopyCode = async () => {
    const completeCode = extractCompleteCodeAtOffset(
      fullContent,
      startOffset,
      displayedCode,
    ).replace(/\n$/, "")

    const result = await copyTextToClipboard(completeCode)
    if (!result.ok) {
      toast({
        title: "Copy failed",
        description: result.error,
        variant: "destructive",
      })
      return
    }

    setCopied(true)
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = setTimeout(() => {
      setCopied(false)
      resetTimerRef.current = null
    }, 2000)
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-border bg-secondary">
      <div
        data-ignore-pdf="true"
        className="flex items-center justify-between gap-2 border-b border-border/80 bg-card/75 px-3.5 py-2 text-xs"
      >
        <span className="font-mono text-[11px] font-medium tracking-wide text-muted-foreground lowercase">
          {language ?? "code"}
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-border hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          {copied ? (
            <>
              <Check size={13} className="text-success" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={13} aria-hidden="true" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <pre
        className="overflow-x-auto p-4 font-mono text-xs leading-6 text-foreground sm:text-sm"
        {...props}
      >
        {children}
      </pre>
    </div>
  )
}

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ node: _node, children, ...props }) => (
    <h1 className="mt-5 text-lg font-bold tracking-tight text-foreground first:mt-0" {...props}>
      {children}
    </h1>
  ),
  h2: ({ node: _node, children, ...props }) => (
    <h2 className="mt-4 text-base font-semibold tracking-tight text-foreground first:mt-0" {...props}>
      {children}
    </h2>
  ),
  h3: ({ node: _node, children, ...props }) => (
    <h3 className="mt-3.5 text-sm font-semibold text-foreground first:mt-0" {...props}>
      {children}
    </h3>
  ),
  p: ({ node: _node, children, ...props }) => (
    <p className="leading-7 text-ink-body" {...props}>
      {children}
    </p>
  ),
  ul: ({ node: _node, children, ...props }) => (
    <ul className="list-disc space-y-1.5 pl-5 text-ink-body" {...props}>
      {children}
    </ul>
  ),
  ol: ({ node: _node, children, ...props }) => (
    <ol className="list-decimal space-y-1.5 pl-5 text-ink-body" {...props}>
      {children}
    </ol>
  ),
  li: ({ node: _node, children, ...props }) => (
    <li className="leading-relaxed" {...props}>
      {children}
    </li>
  ),
  blockquote: ({ node: _node, children, ...props }) => (
    <blockquote
      className="rounded-r-md border-l-2 border-primary bg-secondary/45 py-1.5 pl-4 pr-3 italic text-muted-foreground"
      {...props}
    >
      {children}
    </blockquote>
  ),
  hr: ({ node: _node, ...props }) => <hr className="my-4 border-border" {...props} />,
  a: ({ node: _node, href, children, ...props }) => {
    const safeHref = typeof href === "string" ? sanitizeMarkdownHref(href) : ""
    if (!safeHref) {
      return (
        <span className="text-muted-foreground underline decoration-dotted underline-offset-4">
          {children}
        </span>
      )
    }

    const isMailto = safeHref.toLowerCase().startsWith("mailto:")
    return (
      <a
        href={safeHref}
        target={isMailto ? undefined : "_blank"}
        rel={isMailto ? undefined : "noopener noreferrer"}
        className="font-medium text-brand-indigo-text underline-offset-4 hover:underline focus-visible:rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      >
        {children}
      </a>
    )
  },
  code: ({ node: _node, children, ...props }) => (
    <code
      className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
      {...props}
    >
      {children}
    </code>
  ),
  pre: MarkdownCodeBlock as Components["pre"],
  table: ({ node: _node, children, ...props }) => (
    <div className="my-3 w-full overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-xs sm:text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  th: ({ node: _node, children, ...props }) => (
    <th className="border-b border-border bg-secondary/70 px-3 py-2 font-semibold text-foreground" {...props}>
      {children}
    </th>
  ),
  td: ({ node: _node, children, ...props }) => (
    <td className="border-b border-border/60 px-3 py-2 text-ink-body" {...props}>
      {children}
    </td>
  ),
}

const REMARK_PLUGINS = [remarkGfm]

function AiResponse({
  content,
  isStreaming = false,
  streamingSpeed = 24,
  onRevealProgress,
}: AiResponseProps) {
  const reduceMotion = usePrefersReducedMotion()
  const [displayedContent, setDisplayedContent] = useState(content)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onRevealProgressRef = useRef(onRevealProgress)

  onRevealProgressRef.current = onRevealProgress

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
    const chunkIntervalMs = Math.max(24, Math.min(60, Math.round(streamingSpeed * 1.4)))

    const revealStep = () => {
      if (isCancelled) return
      currentIndex = getNextRevealIndex(content, currentIndex)
      setDisplayedContent(content.slice(0, currentIndex))
      onRevealProgressRef.current?.()
      if (currentIndex < content.length) {
        timeoutRef.current = setTimeout(revealStep, chunkIntervalMs)
      }
    }

    timeoutRef.current = setTimeout(revealStep, chunkIntervalMs)

    return () => {
      isCancelled = true
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [content, isStreaming, reduceMotion, streamingSpeed])

  const isRevealActive = isStreaming && !reduceMotion && displayedContent.length < content.length

  return (
    <AiResponseFullContentContext.Provider value={content}>
      <div className="space-y-3 text-sm leading-7 text-ink-body sm:text-[15px] [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit">
        <ReactMarkdown
          remarkPlugins={REMARK_PLUGINS}
          urlTransform={sanitizeMarkdownHref}
          components={MARKDOWN_COMPONENTS}
        >
          {displayedContent}
        </ReactMarkdown>
        {isRevealActive && (
          <span
            aria-hidden="true"
            className="ml-1 inline-block h-4 w-1.5 rounded-xs bg-primary animate-pulse motion-reduce:hidden"
          />
        )}
      </div>
    </AiResponseFullContentContext.Provider>
  )
}

export default memo(AiResponse)
