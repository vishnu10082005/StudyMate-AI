"use client"

import type React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

const DEFAULT_PLACEHOLDERS = ["Ask a study question..."]

interface PlaceholdersAndVanishInputProps {
  placeholders: string[]
  value?: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  onSubmit: () => void
  className?: string
  disabled?: boolean
  submitDisabled?: boolean
  embedded?: boolean
  ariaLabel?: string
  inputRef?: React.RefObject<HTMLTextAreaElement | null>
}

export function PlaceholdersAndVanishInput({
  placeholders,
  value = "",
  onChange,
  onSubmit,
  className,
  disabled = false,
  submitDisabled = false,
  embedded = false,
  ariaLabel = "Message input",
  inputRef,
}: PlaceholdersAndVanishInputProps) {
  const reduceMotion = usePrefersReducedMotion()
  const safePlaceholders = useMemo(
    () => (placeholders.length > 0 ? placeholders : DEFAULT_PLACEHOLDERS),
    [placeholders],
  )
  const [placeholder, setPlaceholder] = useState(safePlaceholders[0])
  const [currentPlaceholderIndex, setCurrentPlaceholderIndex] = useState(0)
  const [currentCharIndex, setCurrentCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const internalTextareaRef = useRef<HTMLTextAreaElement>(null)
  const resolvedTextareaRef = inputRef ?? internalTextareaRef

  useEffect(() => {
    if (reduceMotion || safePlaceholders.length <= 1) {
      setPlaceholder(safePlaceholders[0])
      return
    }

    const activeText = safePlaceholders[currentPlaceholderIndex % safePlaceholders.length]
    const typingSpeed = 75
    const deletingSpeed = 35
    const pauseBeforeDeleting = 2000
    const pauseBeforeNextPlaceholder = 450

    if (isDeleting) {
      if (currentCharIndex > 0) {
        const timeout = setTimeout(() => {
          setCurrentCharIndex(currentCharIndex - 1)
          setPlaceholder(activeText.substring(0, currentCharIndex - 1))
        }, deletingSpeed)
        return () => clearTimeout(timeout)
      }
      setIsDeleting(false)
      const nextIndex = (currentPlaceholderIndex + 1) % safePlaceholders.length
      setCurrentPlaceholderIndex(nextIndex)
      const timeout = setTimeout(() => {
        setCurrentCharIndex(1)
        setPlaceholder(safePlaceholders[nextIndex].substring(0, 1))
      }, pauseBeforeNextPlaceholder)
      return () => clearTimeout(timeout)
    }

    if (currentCharIndex < activeText.length) {
      const timeout = setTimeout(() => {
        setCurrentCharIndex(currentCharIndex + 1)
        setPlaceholder(activeText.substring(0, currentCharIndex + 1))
      }, typingSpeed)
      return () => clearTimeout(timeout)
    }

    const timeout = setTimeout(() => {
      setIsDeleting(true)
    }, pauseBeforeDeleting)
    return () => clearTimeout(timeout)
  }, [currentCharIndex, currentPlaceholderIndex, isDeleting, reduceMotion, safePlaceholders])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (!disabled && !submitDisabled) {
        onSubmit()
      }
    }
  }

  useEffect(() => {
    if (resolvedTextareaRef.current) {
      resolvedTextareaRef.current.style.height = "auto"
      resolvedTextareaRef.current.style.height = `${Math.min(resolvedTextareaRef.current.scrollHeight, 180)}px`
    }
  }, [value, resolvedTextareaRef])

  return (
    <textarea
      ref={resolvedTextareaRef}
      value={value}
      onChange={onChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      aria-label={ariaLabel}
      rows={1}
      className={cn(
        "min-h-[44px] max-h-[180px] w-full resize-none overflow-y-auto text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:cursor-not-allowed disabled:opacity-50",
        embedded
          ? "border-0 bg-transparent px-3.5 pt-3 pb-2 focus-visible:ring-0"
          : "rounded-lg border border-input bg-card px-4 py-2.5 transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:border-ring focus-visible:ring-ring/15 focus-visible:ring-[3px]",
        className,
      )}
      disabled={disabled}
    />
  )
}
