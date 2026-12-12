"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import axios from "axios"
import { ChatComposer, type ComposerDraftPayload } from "@/components/chat/ChatComposer"
import { ChatHeader } from "@/components/chat/ChatHeader"
import { ChatMessageList } from "@/components/chat/ChatMessageList"
import { ChatSidebar } from "@/components/chat/ChatSidebar"
import { ChatWelcomeState } from "@/components/chat/ChatWelcomeState"
import { exportChatToPDF } from "@/components/chat/chat-pdf-export"
import { useToast } from "@/components/ui/use-toast"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import {
  deriveNewChatTitle,
  getChatApiBaseUrl,
  normalizeChats,
  type ChatMessage,
  type ChatRecord,
  type ChatRetryPayload,
  type PendingChatAttachment,
} from "@/lib/chat"
import { supabase } from "@/lib/supabaseClient"

interface InFlightRequest {
  requestId: number
  ownerChatId: string
  controller: AbortController
}

export default function ChatPage() {
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [chats, setChats] = useState<ChatRecord[]>([])
  const [messagesByChat, setMessagesByChat] = useState<Record<string, ChatMessage[]>>({})
  const [activeChat, setActiveChat] = useState<string | null>(null)
  const [currentTitle, setCurrentTitle] = useState<string | null>(null)
  const [loadingChatId, setLoadingChatId] = useState<string | null>(null)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [smartSummaryCount, setSmartSummaryCount] = useState(5)
  const [isPro, setIsPro] = useState(false)
  const [isUserQuotaLoaded, setIsUserQuotaLoaded] = useState(false)
  const [summaryType, setSummaryType] = useState<"normal" | "smart">("normal")
  const [userName, setUserName] = useState("")
  const [userAvatar, setUserAvatar] = useState("")
  const [draftSync, setDraftSync] = useState<ComposerDraftPayload | null>(null)

  const activeChatRef = useRef<string | null>(null)
  const messagesByChatRef = useRef<Record<string, ChatMessage[]>>({})
  const chatsRef = useRef<ChatRecord[]>([])
  const inFlightRequestRef = useRef<InFlightRequest | null>(null)
  const isSubmittingRef = useRef(false)
  const requestSeqRef = useRef(0)
  const draftSeqRef = useRef(0)
  const trackedObjectUrlsRef = useRef<Set<string>>(new Set())

  const { toast } = useToast()
  const reduceMotion = usePrefersReducedMotion()

  messagesByChatRef.current = messagesByChat
  chatsRef.current = chats

  const setActiveChatSynced = useCallback((chatId: string | null) => {
    activeChatRef.current = chatId
    setActiveChat(chatId)
  }, [])

  const registerAttachmentUrl = useCallback((url: string) => {
    if (url.startsWith("blob:")) {
      trackedObjectUrlsRef.current.add(url)
    }
  }, [])

  const revokeAttachmentUrl = useCallback((url: string) => {
    if (!url.startsWith("blob:")) return
    const stillUsedInMessages = Object.values(messagesByChatRef.current).some((list) =>
      list.some((msg) => msg.image === url || msg.retryPayload?.attachment?.previewUrl === url),
    )
    if (!stillUsedInMessages) {
      URL.revokeObjectURL(url)
      trackedObjectUrlsRef.current.delete(url)
    }
  }, [])

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId")
    setUserId(storedUserId)
  }, [])

  useEffect(() => {
    const trackedUrls = trackedObjectUrlsRef.current
    return () => {
      inFlightRequestRef.current?.controller.abort()
      trackedUrls.forEach((url) => URL.revokeObjectURL(url))
      trackedUrls.clear()
    }
  }, [])

  const fetchUserData = useCallback(async (targetUserId: string, signal?: AbortSignal) => {
    try {
      const response = await axios.get(`${getChatApiBaseUrl()}/${targetUserId}/getUser`, { signal })
      setSmartSummaryCount(response.data.user.smartSummaries ?? 0)
      setIsPro(Boolean(response.data.user.isPro))
      setUserName(response.data.user.userName || "User")
      setUserAvatar(response.data.user.avatar || "")
      setIsUserQuotaLoaded(true)
    } catch (error) {
      if (axios.isCancel(error)) return
      console.error("Error fetching user data:", error)
    }
  }, [])

  const fetchChats = useCallback(async (targetUserId: string, signal?: AbortSignal) => {
    try {
      const response = await axios.get(`${getChatApiBaseUrl()}/${targetUserId}/getChats`, { signal })
      const normalized = normalizeChats(response.data)
      setChats(normalized)
      setMessagesByChat((prev) => {
        const next: Record<string, ChatMessage[]> = { ...prev }
        for (const chat of normalized) {
          if (inFlightRequestRef.current?.ownerChatId !== chat.id && !next[chat.id]?.length) {
            next[chat.id] = chat.messages
          }
        }
        return next
      })
      return normalized
    } catch (error) {
      if (axios.isCancel(error)) return []
      console.error("Error fetching chats:", error)
      return []
    }
  }, [])

  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    void fetchChats(userId, controller.signal)
    void fetchUserData(userId, controller.signal)
    return () => controller.abort()
  }, [userId, fetchChats, fetchUserData])

  useEffect(() => {
    if (!isUserQuotaLoaded || isPro || smartSummaryCount > 0 || summaryType !== "smart") {
      return
    }
    setSummaryType("normal")
    toast({
      title: "Switched to Normal mode",
      description: "Daily Smart summary credits are exhausted. Normal mode remains unlimited.",
    })
  }, [isPro, isUserQuotaLoaded, smartSummaryCount, summaryType, toast])

  const activeMessages = useMemo(
    () => (activeChat ? messagesByChat[activeChat] ?? [] : []),
    [activeChat, messagesByChat],
  )

  const issueDraftSync = useCallback(
    (
      mode: ComposerDraftPayload["mode"],
      text: string,
      attachment: PendingChatAttachment | null,
      focus = false,
    ) => {
      draftSeqRef.current += 1
      setDraftSync({
        id: draftSeqRef.current,
        mode,
        text,
        attachment,
        focus,
      })
    },
    [],
  )

  const handleNewChat = useCallback(() => {
    requestSeqRef.current += 1
    const draftId = `draft-${Date.now()}-${requestSeqRef.current}`
    setActiveChatSynced(draftId)
    setCurrentTitle("New Chat")
    setStreamingMessageId(null)
    setMessagesByChat((prev) => ({
      ...prev,
      [draftId]: [],
    }))
    setMobileSidebarOpen(false)
    issueDraftSync("replace", "", null, true)
  }, [issueDraftSync, setActiveChatSynced])

  const handleSelectChat = useCallback(
    (chat: ChatRecord) => {
      setActiveChatSynced(chat.id)
      setCurrentTitle(chat.title)
      setStreamingMessageId(null)
      setMessagesByChat((prev) => ({
        ...prev,
        [chat.id]: prev[chat.id]?.length ? prev[chat.id] : chat.messages || [],
      }))
      setMobileSidebarOpen(false)
      issueDraftSync("replace", "", null, false)
    },
    [issueDraftSync, setActiveChatSynced],
  )

  const handleSelectStarterPrompt = useCallback(
    (prompt: string) => {
      issueDraftSync("replace", prompt, null, true)
    },
    [issueDraftSync],
  )

  const uploadAttachmentOnce = useCallback(
    async (attachment: PendingChatAttachment): Promise<PendingChatAttachment> => {
      if (attachment.uploadedUrl) {
        return attachment
      }

      const fileExt = attachment.name.split(".").pop() || "png"
      const filePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`

      const { error } = await supabase.storage
        .from("summerize")
        .upload(filePath, attachment.file, { cacheControl: "3600", upsert: false })

      if (error) {
        throw error
      }

      const { data: urlData } = supabase.storage.from("summerize").getPublicUrl(filePath)
      return {
        ...attachment,
        uploadedUrl: urlData.publicUrl,
      }
    },
    [],
  )

  const submitToAssistant = useCallback(
    async ({
      content,
      attachment,
      summaryType: requestedSummaryType,
      explicitOwnerChatId,
      explicitTargetTitle,
    }: {
      content: string
      attachment: PendingChatAttachment | null
      summaryType: "normal" | "smart"
      explicitOwnerChatId?: string
      explicitTargetTitle?: string | null
    }): Promise<boolean> => {
      const trimmedContent = content.trim()
      if (!trimmedContent) return false

      if (isSubmittingRef.current || inFlightRequestRef.current || isUploadingImage) {
        return false
      }

      if (!userId) {
        toast({
          title: "Sign in required",
          description: "Please sign in to send messages to StudyMate AI.",
          variant: "destructive",
        })
        return false
      }

      if (
        requestedSummaryType === "smart" &&
        isUserQuotaLoaded &&
        !isPro &&
        smartSummaryCount <= 0
      ) {
        setSummaryType("normal")
        toast({
          title: "Smart summary limit reached",
          description: "Switched to Normal mode. Smart summaries reset daily at 4:30 AM.",
          variant: "destructive",
        })
        if (explicitOwnerChatId && activeChatRef.current === explicitOwnerChatId) {
          issueDraftSync("restore_if_empty", content, attachment, true)
        }
        return false
      }

      isSubmittingRef.current = true

      let ownerChatId = explicitOwnerChatId ?? activeChatRef.current
      let targetTitle = explicitTargetTitle ?? currentTitle

      if (!ownerChatId) {
        requestSeqRef.current += 1
        ownerChatId = `draft-${Date.now()}-${requestSeqRef.current}`
        targetTitle = deriveNewChatTitle(trimmedContent, chatsRef.current)
        setActiveChatSynced(ownerChatId)
        setCurrentTitle(targetTitle)
      } else if (
        ownerChatId.startsWith("draft-") &&
        (!targetTitle || targetTitle === "New Chat") &&
        (messagesByChatRef.current[ownerChatId]?.length ?? 0) === 0
      ) {
        targetTitle = deriveNewChatTitle(trimmedContent, chatsRef.current)
        if (activeChatRef.current === ownerChatId) {
          setCurrentTitle(targetTitle)
        }
      }

      let resolvedAttachment = attachment
      if (attachment && !attachment.uploadedUrl) {
        setIsUploadingImage(true)
        try {
          resolvedAttachment = await uploadAttachmentOnce(attachment)
        } catch (uploadError) {
          console.error("Image upload error:", uploadError)
          toast({
            title: "Image upload failed",
            description: "Could not upload your image. Your prompt and attachment were preserved.",
            variant: "destructive",
          })
          setIsUploadingImage(false)
          isSubmittingRef.current = false
          if (activeChatRef.current === ownerChatId) {
            issueDraftSync("restore_if_empty", content, attachment, true)
          }
          return true
        } finally {
          setIsUploadingImage(false)
        }
      }

      const requestId = ++requestSeqRef.current
      const controller = new AbortController()
      inFlightRequestRef.current = {
        requestId,
        ownerChatId,
        controller,
      }
      setLoadingChatId(ownerChatId)

      const timestamp = Date.now()
      const userMessage: ChatMessage = {
        id: `local-user-${timestamp}-${requestId}`,
        role: "user",
        content,
        image: resolvedAttachment?.uploadedUrl || resolvedAttachment?.previewUrl || "",
        timestamp: new Date(),
        status: "sent",
      }

      setMessagesByChat((prev) => ({
        ...prev,
        [ownerChatId!]: [...(prev[ownerChatId!] ?? []), userMessage],
      }))

      const previousChatIds = new Set(chatsRef.current.map((chat) => chat.id))

      try {
        const response = await axios.post(
          `${getChatApiBaseUrl()}/${userId}/summarize?summaryType=${requestedSummaryType}`,
          {
            title: targetTitle,
            content,
            image: resolvedAttachment?.uploadedUrl || "",
          },
          { signal: controller.signal },
        )

        if (inFlightRequestRef.current?.requestId !== requestId) {
          return true
        }

        if (requestedSummaryType === "smart" && !isPro) {
          const backendCount = response.data?.user?.smartSummaries
          setSmartSummaryCount((prev) =>
            typeof backendCount === "number" ? Math.max(0, backendCount) : Math.max(0, prev - 1),
          )
        }

        const aiMessage: ChatMessage = {
          id: `local-bot-${Date.now()}-${requestId}`,
          role: "bot",
          content: response.data.ResponseText || "",
          image: "",
          timestamp: new Date(),
          status: "sent",
        }

        const savedTitle = response.data.chatTitle || targetTitle || "New Summary"

        const updatedChats = response.data?.user?.userChats
          ? normalizeChats(response.data.user.userChats)
          : await fetchChats(userId)

        let resolvedChatId = ownerChatId
        if (updatedChats.length > 0) {
          setChats(updatedChats)

          const exactExisting = !ownerChatId.startsWith("draft-")
            ? updatedChats.find((chat) => chat.id === ownerChatId)
            : undefined
          const newlyAddedWithTitle = ownerChatId.startsWith("draft-")
            ? updatedChats.find((chat) => !previousChatIds.has(chat.id) && chat.title === savedTitle)
            : undefined
          const fallbackByTitle = [...updatedChats].reverse().find((chat) => chat.title === savedTitle)

          const matchedChat = exactExisting ?? newlyAddedWithTitle ?? fallbackByTitle
          if (matchedChat) {
            resolvedChatId = matchedChat.id
          }
        }

        setMessagesByChat((prev) => {
          const existingThread = prev[ownerChatId!] ?? []
          const nextMessages = [...existingThread, aiMessage]
          const next = { ...prev }
          if (resolvedChatId !== ownerChatId) {
            delete next[ownerChatId!]
          }
          next[resolvedChatId] = nextMessages
          return next
        })

        // Stale-switch protection: only update visible active selection if user is still on this conversation
        if (activeChatRef.current === ownerChatId) {
          setActiveChatSynced(resolvedChatId)
          setCurrentTitle(savedTitle)
          setStreamingMessageId(aiMessage.id ?? null)
        }
      } catch (error: unknown) {
        const retryPayload: ChatRetryPayload = {
          content,
          summaryType: requestedSummaryType,
          attachment: resolvedAttachment,
          ownerChatId,
          targetTitle,
        }

        const isCancelled =
          axios.isCancel(error) ||
          (error as { name?: string; code?: string })?.name === "CanceledError" ||
          (error as { code?: string })?.code === "ERR_CANCELED"

        if (isCancelled) {
          const cancelledMessage: ChatMessage = {
            id: `cancelled-bot-${Date.now()}-${requestId}`,
            role: "bot",
            content:
              "Request cancelled in your browser. Note: an in-flight server generation cannot be halted mid-stream yet. Your notes are preserved below.",
            timestamp: new Date(),
            status: "cancelled",
            retryPayload,
          }

          setMessagesByChat((prev) => ({
            ...prev,
            [ownerChatId!]: [...(prev[ownerChatId!] ?? []), cancelledMessage],
          }))

          if (activeChatRef.current === ownerChatId) {
            issueDraftSync("restore_if_empty", content, resolvedAttachment, true)
          }
        } else {
          console.error("Error saving chat:", error)
          const status = (error as { response?: { status?: number } })?.response?.status
          const errorMessage: ChatMessage = {
            id: `error-bot-${Date.now()}-${requestId}`,
            role: "bot",
            content:
              status === 403
                ? "Smart summary limit reached. Switch to Normal mode or upgrade to Pro for unlimited smart summaries."
                : "Sorry, there was an error processing your request. Your notes were preserved — retry or edit below.",
            timestamp: new Date(),
            status: "error",
            retryPayload,
          }

          setMessagesByChat((prev) => ({
            ...prev,
            [ownerChatId!]: [...(prev[ownerChatId!] ?? []), errorMessage],
          }))

          if (activeChatRef.current === ownerChatId) {
            issueDraftSync("restore_if_empty", content, resolvedAttachment, true)
          }
        }
      } finally {
        if (inFlightRequestRef.current?.requestId === requestId) {
          inFlightRequestRef.current = null
          setLoadingChatId(null)
        }
        isSubmittingRef.current = false
      }

      return true
    },
    [
      currentTitle,
      fetchChats,
      isPro,
      isUploadingImage,
      isUserQuotaLoaded,
      issueDraftSync,
      setActiveChatSynced,
      smartSummaryCount,
      toast,
      uploadAttachmentOnce,
      userId,
    ],
  )

  const handleSubmitFromComposer = useCallback(
    ({
      content,
      attachment,
      summaryType: requestedType,
    }: {
      content: string
      attachment: PendingChatAttachment | null
      summaryType: "normal" | "smart"
    }) => {
      return submitToAssistant({
        content,
        attachment,
        summaryType: requestedType,
      })
    },
    [submitToAssistant],
  )

  const handleCancelRequest = useCallback(() => {
    const currentRequest = inFlightRequestRef.current
    if (!currentRequest) return
    currentRequest.controller.abort()
  }, [])

  const handleRetryPayload = useCallback(
    (payload: ChatRetryPayload) => {
      void submitToAssistant({
        content: payload.content,
        attachment: payload.attachment,
        summaryType: payload.summaryType,
        explicitOwnerChatId: payload.ownerChatId,
        explicitTargetTitle: payload.targetTitle,
      })
    },
    [submitToAssistant],
  )

  const handleEditPayload = useCallback(
    (payload: ChatRetryPayload) => {
      setSummaryType(payload.summaryType)
      issueDraftSync("replace", payload.content, payload.attachment, true)
    },
    [issueDraftSync],
  )

  const handleDownloadPDF = useCallback(async () => {
    if (isGeneratingPDF || activeMessages.length === 0) return
    setIsGeneratingPDF(true)
    try {
      await exportChatToPDF({
        elementId: "chat-box",
        title: currentTitle || "Chat History",
      })
    } catch (error) {
      console.error("PDF generation failed:", error)
      toast({
        title: "Export failed",
        description: "Could not generate PDF. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingPDF(false)
    }
  }, [activeMessages.length, currentTitle, isGeneratingPDF, toast])

  const isLoadingActiveChat = Boolean(activeChat && loadingChatId === activeChat)
  const isLoadingOtherChat = Boolean(loadingChatId && loadingChatId !== activeChat)
  const loadingChatTitle = useMemo(() => {
    if (!loadingChatId) return null
    if (loadingChatId === activeChat && currentTitle) return currentTitle
    return chats.find((chat) => chat.id === loadingChatId)?.title ?? null
  }, [activeChat, chats, currentTitle, loadingChatId])

  return (
    <div className="flex h-dvh bg-background text-foreground">
      <ChatSidebar
        chats={chats}
        activeChatId={activeChat}
        loadingChatId={loadingChatId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        desktopSidebarOpen={desktopSidebarOpen}
        mobileSidebarOpen={mobileSidebarOpen}
        onToggleDesktopSidebar={() => setDesktopSidebarOpen((prev) => !prev)}
        onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        isPro={isPro}
        smartSummaryCount={smartSummaryCount}
        reduceMotion={reduceMotion}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <ChatHeader
          currentTitle={currentTitle}
          hasMessages={activeMessages.length > 0}
          isGeneratingPDF={isGeneratingPDF}
          isPro={isPro}
          userName={userName}
          userAvatar={userAvatar}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onDownloadPDF={handleDownloadPDF}
        />

        {activeMessages.length > 0 || isLoadingActiveChat ? (
          <ChatMessageList
            activeChatId={activeChat}
            messages={activeMessages}
            streamingMessageId={streamingMessageId}
            isLoading={isLoadingActiveChat}
            reduceMotion={reduceMotion}
            onRetry={handleRetryPayload}
            onEditPrompt={handleEditPayload}
          />
        ) : (
          <ChatWelcomeState
            onNewChat={handleNewChat}
            onSelectStarterPrompt={handleSelectStarterPrompt}
          />
        )}

        <ChatComposer
          summaryType={summaryType}
          onSummaryTypeChange={setSummaryType}
          isPro={isPro}
          smartSummaryCount={smartSummaryCount}
          isUserQuotaLoaded={isUserQuotaLoaded}
          isLoadingActiveChat={isLoadingActiveChat}
          isLoadingOtherChat={isLoadingOtherChat}
          loadingChatTitle={loadingChatTitle}
          isUploadingImage={isUploadingImage}
          draftSync={draftSync}
          onSubmitPrompt={handleSubmitFromComposer}
          onCancelRequest={handleCancelRequest}
          onRegisterAttachmentUrl={registerAttachmentUrl}
          onRevokeAttachmentUrl={revokeAttachmentUrl}
        />
      </div>
    </div>
  )
}
