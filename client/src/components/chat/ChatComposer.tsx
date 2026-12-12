"use client"

import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AlertCircle, ImageIcon, Info, Loader2, Send, Sparkles, Square, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/components/ui/use-toast"
import {
  formatAttachmentSize,
  validateChatImageFile,
  type PendingChatAttachment,
} from "@/lib/chat"

const CHAT_PLACEHOLDERS = [
  "Explain Time Complexity with simple examples...",
  "Help me plan a focused study schedule for finals...",
  "Summarize the light-dependent reactions in Photosynthesis...",
  "Explain Currying in JavaScript with examples...",
  "Turn my lecture notes into key revision points...",
]

export interface ComposerDraftPayload {
  id: number
  mode: "replace" | "restore_if_empty"
  text: string
  attachment: PendingChatAttachment | null
  focus?: boolean
}

interface ChatComposerProps {
  summaryType: "normal" | "smart"
  onSummaryTypeChange: (value: "normal" | "smart") => void
  isPro: boolean
  smartSummaryCount: number
  isUserQuotaLoaded: boolean
  isLoadingActiveChat: boolean
  isLoadingOtherChat: boolean
  loadingChatTitle: string | null
  isUploadingImage: boolean
  draftSync: ComposerDraftPayload | null
  onSubmitPrompt: (payload: {
    content: string
    attachment: PendingChatAttachment | null
    summaryType: "normal" | "smart"
  }) => Promise<boolean>
  onCancelRequest: () => void
  onRevokeAttachmentUrl: (url: string) => void
  onRegisterAttachmentUrl: (url: string) => void
}

export function ChatComposer({
  summaryType,
  onSummaryTypeChange,
  isPro,
  smartSummaryCount,
  isUserQuotaLoaded,
  isLoadingActiveChat,
  isLoadingOtherChat,
  loadingChatTitle,
  isUploadingImage,
  draftSync,
  onSubmitPrompt,
  onCancelRequest,
  onRevokeAttachmentUrl,
  onRegisterAttachmentUrl,
}: ChatComposerProps) {
  const [input, setInput] = useState("")
  const [attachment, setAttachment] = useState<PendingChatAttachment | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const inputRefForRestore = useRef("")
  const attachmentRefForRestore = useRef<PendingChatAttachment | null>(null)
  const lastDraftIdRef = useRef<number | null>(null)
  const { toast } = useToast()

  inputRefForRestore.current = input
  attachmentRefForRestore.current = attachment

  const focusTextareaToEnd = useCallback(() => {
    requestAnimationFrame(() => {
      const el = textareaRef.current
      if (el) {
        el.focus()
        el.setSelectionRange(el.value.length, el.value.length)
      }
    })
  }, [])

  useEffect(() => {
    if (!draftSync || draftSync.id === lastDraftIdRef.current) return
    lastDraftIdRef.current = draftSync.id

    const hasExistingText = inputRefForRestore.current.trim().length > 0
    const hasExistingAttachment = attachmentRefForRestore.current !== null

    if (draftSync.mode === "restore_if_empty" && (hasExistingText || hasExistingAttachment)) {
      return
    }

    const previousAttachment = attachmentRefForRestore.current
    if (
      previousAttachment &&
      previousAttachment.id !== draftSync.attachment?.id &&
      previousAttachment.previewUrl.startsWith("blob:")
    ) {
      onRevokeAttachmentUrl(previousAttachment.previewUrl)
    }

    if (draftSync.attachment?.previewUrl.startsWith("blob:")) {
      onRegisterAttachmentUrl(draftSync.attachment.previewUrl)
    }

    setInput(draftSync.text)
    setAttachment(draftSync.attachment)
    setValidationError(null)

    if (draftSync.focus) {
      focusTextareaToEnd()
    }
  }, [draftSync, focusTextareaToEnd, onRegisterAttachmentUrl, onRevokeAttachmentUrl])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    const validation = validateChatImageFile(file)
    if (!validation.ok) {
      setValidationError(validation.error)
      toast({
        title: "Invalid image",
        description: validation.error,
        variant: "destructive",
      })
      return
    }

    if (attachment?.previewUrl.startsWith("blob:")) {
      onRevokeAttachmentUrl(attachment.previewUrl)
    }

    const previewUrl = URL.createObjectURL(file)
    onRegisterAttachmentUrl(previewUrl)

    setAttachment({
      id: `att-${Date.now()}-${file.name}`,
      file,
      name: file.name,
      size: file.size,
      mimeType: validation.mimeType,
      previewUrl,
      uploadedUrl: null,
    })
    setValidationError(null)
  }

  const clearAttachment = () => {
    if (attachment?.previewUrl.startsWith("blob:")) {
      onRevokeAttachmentUrl(attachment.previewUrl)
    }
    setAttachment(null)
    setValidationError(null)
  }

  const isBusy = isLoadingActiveChat || isLoadingOtherChat
  const isSmartExhausted = isUserQuotaLoaded && !isPro && smartSummaryCount <= 0
  const trimmedInput = input.trim()
  const missingTextWithAttachment = Boolean(attachment && !trimmedInput)
  const isSendBlocked = !trimmedInput || isBusy || isUploadingImage

  const handleSubmit = async () => {
    if (isBusy || isUploadingImage) return

    if (!trimmedInput) {
      if (attachment) {
        setValidationError("Please enter a question or prompt alongside your attached image.")
      }
      return
    }

    const submittedText = input
    const submittedAttachment = attachment

    setInput("")
    setAttachment(null)
    setValidationError(null)

    const accepted = await onSubmitPrompt({
      content: submittedText,
      attachment: submittedAttachment,
      summaryType,
    })

    if (!accepted) {
      // Restore draft only if the user hasn't started typing something else
      if (!inputRefForRestore.current.trim() && !attachmentRefForRestore.current) {
        setInput(submittedText)
        setAttachment(submittedAttachment)
        focusTextareaToEnd()
      }
    }
  }

  const attachmentTypeLabel = attachment
    ? attachment.mimeType.replace("image/", "").toUpperCase()
    : ""

  return (
    <div className="border-t border-border bg-card px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-3 sm:pb-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TooltipProvider delayDuration={250}>
            <Tabs
              value={summaryType}
              onValueChange={(value) => onSummaryTypeChange(value as "normal" | "smart")}
              className="w-auto"
            >
              <TabsList className="h-9 bg-secondary p-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <TabsTrigger value="normal" className="px-3 text-xs sm:text-sm">
                      Normal
                    </TabsTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Clear everyday Q&amp;A responses (unlimited)</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <TabsTrigger
                      value="smart"
                      disabled={isSmartExhausted}
                      className="px-3 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:text-sm"
                    >
                      <Sparkles size={13} className="mr-1.5" aria-hidden="true" />
                      Smart
                    </TabsTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      {isSmartExhausted
                        ? "Daily Smart summary credits used up (resets 4:30 AM)"
                        : "Structured beginner-friendly breakdown + key points (uses 1 credit)"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TabsList>
            </Tabs>
          </TooltipProvider>

          {!isPro && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {!isUserQuotaLoaded ? (
                <span>Checking Smart credits...</span>
              ) : isSmartExhausted ? (
                <>
                  <span>0 Smart left · Resets 4:30 AM</span>
                  <Link
                    href="/pricing"
                    className="font-medium text-brand-indigo-text underline-offset-4 hover:underline focus-visible:rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Upgrade
                  </Link>
                </>
              ) : (
                <span>{smartSummaryCount} Smart left · Resets 4:30 AM</span>
              )}
            </div>
          )}
        </div>

        {isLoadingOtherChat && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-border bg-secondary/60 px-3 py-1.5 text-xs text-muted-foreground"
          >
            <Info size={14} className="shrink-0 text-brand-indigo-text" aria-hidden="true" />
            <span className="min-w-0 truncate">
              Generating reply in{" "}
              <strong className="font-medium text-foreground">
                {loadingChatTitle || "another conversation"}
              </strong>
              . Use Stop to cancel that request.
            </span>
          </div>
        )}

        {validationError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-lg border border-destructive-border bg-destructive-subtle px-3 py-1.5 text-xs text-destructive-text"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
              <span className="break-words">{validationError}</span>
            </span>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              aria-label="Dismiss validation error"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-destructive-border/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {attachment && (
          <div className="flex w-full max-w-full flex-col gap-1.5 rounded-xl border border-border bg-secondary/50 p-2 sm:w-fit sm:max-w-lg">
            <div className="flex items-center gap-2.5">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
                <Image
                  src={attachment.uploadedUrl || attachment.previewUrl}
                  alt={`Preview of ${attachment.name}`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-foreground">
                  {attachment.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {attachmentTypeLabel} &middot; {formatAttachmentSize(attachment.size)} &middot;{" "}
                  {isUploadingImage
                    ? "Uploading..."
                    : attachment.uploadedUrl
                      ? "Uploaded for this reply"
                      : "Uploads on send"}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove attached image"
                className="h-8 w-8 shrink-0 rounded-full"
                disabled={isUploadingImage}
                onClick={clearAttachment}
              >
                <X size={14} />
              </Button>
            </div>
            <p className="text-[11px] leading-snug text-muted-foreground">
              {missingTextWithAttachment
                ? "Add a question or prompt below to send with this image. Images are not saved in chat history."
                : "Note: image attachments are sent for this reply only and are not saved in history."}
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-input bg-background/60 shadow-2xs transition-[border-color,box-shadow] duration-150 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/15 motion-reduce:transition-none dark:bg-input/20">
          <PlaceholdersAndVanishInput
            placeholders={CHAT_PLACEHOLDERS}
            value={input}
            inputRef={textareaRef}
            embedded
            onChange={(e) => {
              setInput(e.target.value)
              if (validationError) setValidationError(null)
            }}
            onSubmit={handleSubmit}
            disabled={isUploadingImage}
            submitDisabled={isSendBlocked}
            ariaLabel="Ask StudyMate AI or paste notes"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageChange}
            className="sr-only"
            aria-label="Upload study image (PNG, JPEG, or WebP, max 5MB)"
            disabled={isBusy || isUploadingImage}
          />

          <div className="flex items-center justify-between gap-2 border-t border-border/60 px-2.5 py-2">
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label="Attach image"
                      disabled={isBusy || isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="h-9 px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      <ImageIcon size={16} className="sm:mr-1.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Image</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Attach PNG, JPEG, or WebP (max 5 MB)</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                Enter to send &middot; Shift+Enter for new line
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isUploadingImage ? (
                <Button
                  type="button"
                  disabled
                  aria-label="Uploading attached image"
                  className="h-9 shrink-0 px-3.5 text-xs font-semibold"
                >
                  <Loader2 size={14} className="mr-1.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  <span>Uploading...</span>
                </Button>
              ) : isBusy ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={onCancelRequest}
                        aria-label={
                          isLoadingOtherChat
                            ? "Cancel background request in another conversation"
                            : "Cancel pending request"
                        }
                        className="h-9 shrink-0 px-3.5 text-xs font-semibold"
                      >
                        <Square size={13} className="mr-1.5 fill-current" aria-hidden="true" />
                        <span>{isLoadingOtherChat ? "Stop other" : "Stop"}</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        {isLoadingOtherChat
                          ? "Cancel the request currently running in another chat"
                          : "Cancel waiting for this response in your browser"}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  aria-label="Send message"
                  disabled={isSendBlocked}
                  className="h-9 shrink-0 px-4 text-xs font-semibold"
                >
                  <Send size={15} className="sm:mr-1.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Send</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
