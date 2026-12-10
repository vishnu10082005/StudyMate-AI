"use client"

import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import axios from "axios"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { AnimatePresence, motion } from "motion/react"
import {
  Bot,
  Crown,
  DownloadIcon,
  Home,
  ImageIcon,
  Menu,
  MessageSquare,
  Plus,
  Send,
  SidebarCloseIcon,
  SidebarOpenIcon,
  Sparkles,
  User,
  X,
} from "lucide-react"
import AiResponse from "@/components/ui/ai_response"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import UserAvatar from "@/components/ui/useAvatar"
import { useToast } from "@/components/ui/use-toast"
import WelcomeCard from "@/components/ui/welcome-card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { normalizeChats, type ChatMessage as Message, type ChatRecord as Chat } from "@/lib/chat"
import { supabase } from "@/lib/supabaseClient"
import { cn } from "@/lib/utils"

const CHAT_PLACEHOLDERS = [
  "Explain Time Complexity with simple examples...",
  "Help me plan a focused study schedule for finals...",
  "Summarize the light-dependent reactions in Photosynthesis...",
  "Explain Currying in JavaScript with examples...",
  "Turn my lecture notes into key revision points...",
]

export default function ChatPage() {
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [chats, setChats] = useState<Chat[]>([])
  const [activeChat, setActiveChat] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [preview, setPreview] = useState("")
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [userId, setUserId] = useState<string | null>("")
  const [currentTitle, setCurrentTitle] = useState<string | null>("")
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [smartSummaryCount, setSmartSummaryCount] = useState(5)
  const [isPro, setIsPro] = useState(false)
  const [summaryType, setSummaryType] = useState<"normal" | "smart">("normal")
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [userName, setUserName] = useState("")
  const [userAvatar, setUserAvatar] = useState("")
  const router = useRouter()
  const { toast } = useToast()
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId")
    setUserId(storedUserId)
  }, [])

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview)
      }
    }
  }, [preview])

  const fetchUserData = useCallback(async () => {
    if (!userId) return
    try {
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${userId}/getUser`)
      setSmartSummaryCount(response.data.user.smartSummaries || 0)
      setIsPro(Boolean(response.data.user.isPro))
      setUserName(response.data.user.userName || "User")
      setUserAvatar(response.data.user.avatar || "")
    } catch (error) {
      console.error("Error fetching user data:", error)
    }
  }, [userId])

  const fetchChats = useCallback(async () => {
    if (!userId) return []
    try {
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${userId}/getChats`)
      const normalized = normalizeChats(response.data)
      setChats(normalized)
      return normalized
    } catch (error) {
      console.error("Error fetching chats:", error)
      return []
    }
  }, [userId])

  useEffect(() => {
    if (userId) {
      fetchChats()
      fetchUserData()
    }
  }, [userId, fetchChats, fetchUserData])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
      })
    }
  }, [messages, reduceMotion])

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload a valid image file.",
        variant: "destructive",
      })
      return
    }

    const blobPreview = URL.createObjectURL(file)
    setPreview(blobPreview)
    setIsUploadingImage(true)

    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `uploads/${fileName}`

    try {
      const { error } = await supabase.storage
        .from("summerize")
        .upload(filePath, file, { cacheControl: "3600", upsert: false })

      if (error) {
        console.error("Upload Error:", error)
        setPreview("")
        toast({
          title: "Upload failed",
          description: "Could not upload image. Please try again.",
          variant: "destructive",
        })
        return
      }

      const { data: urlData } = supabase.storage.from("summerize").getPublicUrl(filePath)
      setPreview(urlData.publicUrl)
    } catch (error) {
      console.error("Error uploading image:", error)
      setPreview("")
      toast({
        title: "Upload failed",
        description: "Error uploading image.",
        variant: "destructive",
      })
    } finally {
      setIsUploadingImage(false)
      e.target.value = ""
    }
  }

  const clearImagePreview = () => {
    setPreview("")
  }

  const sendMessage = async () => {
    if ((!input.trim() && !preview) || isLoading || isUploadingImage || !userId) return

    setIsLoading(true)

    const messageBaseTime = Date.now()
    const newMessage: Message = {
      id: `local-user-${messageBaseTime}`,
      role: "user",
      content: input || "",
      image: preview || "",
      timestamp: new Date(),
    }

    setMessages((prevMessages) => [...prevMessages, newMessage])

    try {
      const response = await axios.post(
        `https://studymate-ai-server.vercel.app/${userId}/summarize?summaryType=${summaryType}`,
        {
          title: currentTitle,
          content: newMessage.content,
          image: newMessage.image,
        },
      )

      if (summaryType === "smart" && !isPro) {
        setSmartSummaryCount((prev) => Math.max(0, prev - 1))
      }

      const aiMessage: Message = {
        id: `local-bot-${messageBaseTime}`,
        role: "bot",
        content: response.data.ResponseText || "",
        image: "",
        timestamp: new Date(),
      }

      setMessages((prevMessages) => [...prevMessages, aiMessage])
      setStreamingMessageId(aiMessage.id ?? null)

      const savedTitle = response.data.chatTitle || currentTitle || "New Summary"
      setCurrentTitle(savedTitle)

      const updatedChats = response.data?.user?.userChats
        ? normalizeChats(response.data.user.userChats)
        : await fetchChats()

      if (updatedChats && updatedChats.length > 0) {
        setChats(updatedChats)
        const matchedChat = [...updatedChats].reverse().find((c) => c.title === savedTitle)
        if (matchedChat) {
          setActiveChat(matchedChat.id)
        }
      }
    } catch (error: unknown) {
      console.error("Error saving chat:", error)
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 403) {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            id: `limit-bot-${Date.now()}`,
            role: "bot",
            content: "Smart summary limit reached. Upgrade to Pro for unlimited smart summaries.",
            timestamp: new Date(),
          },
        ])
      } else {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            id: `error-bot-${Date.now()}`,
            role: "bot",
            content: "Sorry, there was an error processing your request. Please try again.",
            timestamp: new Date(),
          },
        ])
      }
    } finally {
      setIsLoading(false)
      setInput("")
      setPreview("")
    }
  }

  const downloadChatAsPDF = async () => {
    const chatElement = document.getElementById("chat-box")
    if (!chatElement || isGeneratingPDF) return

    setIsGeneratingPDF(true)
    const originalOverflow = chatElement.style.overflow
    chatElement.style.overflow = "visible"

    let sanitizedChat: HTMLDivElement | null = null

    try {
      sanitizedChat = document.createElement("div")
      sanitizedChat.style.position = "absolute"
      sanitizedChat.style.left = "-9999px"
      sanitizedChat.style.width = "210mm"
      sanitizedChat.style.background = "#FAF8F5"
      sanitizedChat.style.padding = "20px"
      document.body.appendChild(sanitizedChat)

      const messageContainer = chatElement.firstElementChild || chatElement
      Array.from(messageContainer.children).forEach((message) => {
        const clone = message.cloneNode(true) as HTMLElement
        if (!clone.textContent?.trim() && !clone.querySelector("img")) return
        clone.removeAttribute("style")

        const simpleMessage = document.createElement("div")
        simpleMessage.style.margin = "10px 0"
        simpleMessage.style.padding = "12px"
        simpleMessage.style.background = "#FFFFFF"
        simpleMessage.style.border = "1px solid #E6E2DA"
        simpleMessage.style.borderRadius = "10px"
        simpleMessage.style.color = "#18181B"
        simpleMessage.innerHTML = clone.innerHTML
        sanitizedChat?.appendChild(simpleMessage)
      })

      const pdf = new jsPDF({
        orientation: "p",
        unit: "mm",
        format: "a4",
      })

      const canvas = await html2canvas(sanitizedChat, {
        scale: 2,
        logging: false,
        backgroundColor: "#FAF8F5",
        ignoreElements: (element) => {
          return (
            element.tagName === "SCRIPT" ||
            element.tagName === "LINK" ||
            element.hasAttribute("data-ignore-pdf")
          )
        },
      })

      const imgData = canvas.toDataURL("image/png")
      const imgWidth = pdf.internal.pageSize.getWidth() - 20
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      const pageHeight = pdf.internal.pageSize.getHeight()

      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(16)
      pdf.setTextColor(24, 24, 27)
      pdf.text(currentTitle || "Chat History", 10, 12)

      let heightLeft = imgHeight
      let yOffset = 20

      pdf.addImage(imgData, "PNG", 10, yOffset, imgWidth, imgHeight, undefined, "FAST")
      heightLeft -= pageHeight - yOffset

      while (heightLeft > 0) {
        yOffset = heightLeft - imgHeight + 10
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 10, yOffset, imgWidth, imgHeight, undefined, "FAST")
        heightLeft -= pageHeight
      }

      pdf.save(`Chat_History_${new Date().toISOString().slice(0, 10)}.pdf`)
    } catch (error) {
      console.error("PDF generation failed:", error)
      toast({
        title: "Export failed",
        description: "Could not generate PDF. Please try again.",
        variant: "destructive",
      })
    } finally {
      if (sanitizedChat && sanitizedChat.parentNode) {
        sanitizedChat.parentNode.removeChild(sanitizedChat)
      }
      chatElement.style.overflow = originalOverflow
      setIsGeneratingPDF(false)
    }
  }

  const handleNewChat = () => {
    const newChat = {
      id: `draft-${Date.now()}`,
      title: "New Chat",
      messages: [],
    }
    setActiveChat(newChat.id)
    setMessages([])
    setStreamingMessageId(null)
    setCurrentTitle(newChat.title)
    setInput("")
    setPreview("")
    setMobileSidebarOpen(false)
  }

  const formatTimestamp = (timestamp?: Date | string) => {
    if (!timestamp) return ""
    const date = new Date(timestamp)
    if (Number.isNaN(date.getTime())) return ""
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="flex h-dvh bg-background text-foreground">
      {/* Mobile Sidebar Scrim */}
      {mobileSidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Conversation Sidebar */}
      <aside
        aria-label="Conversation history"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 motion-reduce:transition-none md:relative",
          mobileSidebarOpen ? "translate-x-0 w-72" : "-translate-x-full md:translate-x-0",
          desktopSidebarOpen ? "md:w-72" : "md:w-20",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border p-4">
          <Button
            type="button"
            onClick={handleNewChat}
            className={cn("font-semibold", desktopSidebarOpen ? "w-full justify-start" : "w-full justify-center md:px-0")}
            aria-label="Start new chat"
          >
            <Plus size={18} className={desktopSidebarOpen ? "mr-2" : ""} />
            {desktopSidebarOpen && <span>New chat</span>}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close sidebar"
            className="shrink-0 md:hidden"
          >
            <X size={18} />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-3">
          <AnimatePresence initial={false}>
            {chats.map((chat) => {
              const isSelected = activeChat === chat.id
              return (
                <motion.button
                  type="button"
                  key={chat.id}
                  initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  onClick={() => {
                    setActiveChat(chat.id)
                    setCurrentTitle(chat.title)
                    setMessages(chat.messages || [])
                    setStreamingMessageId(null)
                    setInput("")
                    setPreview("")
                    setMobileSidebarOpen(false)
                  }}
                  className={cn(
                    "mb-1 flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border border-border bg-card font-semibold text-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-card/70 hover:text-foreground",
                  )}
                >
                  <MessageSquare size={16} className={cn("shrink-0", isSelected && "text-primary")} />
                  {(desktopSidebarOpen || mobileSidebarOpen) && (
                    <span className="ml-3 truncate">{chat.title}</span>
                  )}
                </motion.button>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="border-t border-border p-3.5">
          <div className="flex items-center justify-between gap-2">
            {(desktopSidebarOpen || mobileSidebarOpen) && (
              <div className="min-w-0 text-xs font-medium text-muted-foreground">
                {isPro ? (
                  <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-primary">PRO</Badge>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={14} className="shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{smartSummaryCount} smart summaries left</span>
                  </div>
                )}
              </div>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={desktopSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              onClick={() => setDesktopSidebarOpen((prev) => !prev)}
              className="hidden shrink-0 text-muted-foreground hover:text-foreground md:inline-flex"
            >
              {desktopSidebarOpen ? <SidebarCloseIcon size={18} /> : <SidebarOpenIcon size={18} />}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Reading Workspace */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Open chat history"
              onClick={() => setMobileSidebarOpen(true)}
              className="h-9 w-9 md:hidden"
            >
              <Menu size={18} />
            </Button>
            <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
              {currentTitle || "AI Study Chat"}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {currentTitle && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Download chat as PDF"
                      onClick={downloadChatAsPDF}
                      disabled={isGeneratingPDF || messages.length === 0}
                    >
                      {isGeneratingPDF ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent motion-reduce:animate-none" />
                      ) : (
                        <DownloadIcon size={17} />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Download chat as PDF</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {isPro ? (
              <Badge className="hidden border-brand-indigo-border bg-brand-indigo-subtle text-primary sm:inline-flex">
                <Crown className="mr-1 h-3 w-3" /> PRO
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="hidden border-brand-indigo-border bg-brand-indigo-subtle/70 text-primary sm:inline-flex"
              >
                <Link href="/pricing" className="inline-flex items-center">
                  <Crown className="mr-1 h-3 w-3" /> Upgrade
                </Link>
              </Badge>
            )}

            <Link
              href="/profile"
              aria-label="Open profile"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 py-1 pl-1 pr-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <UserAvatar avatar={userAvatar} user={{ name: userName || "User" }} size="sm" />
              <span className="hidden max-w-[100px] truncate md:inline">{userName || "Profile"}</span>
            </Link>

            <Button asChild variant="ghost" size="icon" aria-label="Go to dashboard">
              <Link href="/dashboard">
                <Home className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </header>

        {currentTitle ? (
          <>
            {/* Conversation Reading Canvas */}
            <div id="chat-box" className="flex-1 overflow-y-auto bg-background px-4 py-6 sm:px-6">
              <div className="mx-auto max-w-3xl space-y-6">
                <AnimatePresence initial={false}>
                  {messages.map((message, index) => (
                    <motion.div
                      key={message.id ?? `msg-${activeChat ?? "chat"}-${index}`}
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
                            : "border-border bg-card text-ink-body shadow-[0_1px_2px_rgba(24,24,27,0.04)]",
                        )}
                      >
                        <div className="mb-2.5 flex items-center gap-2.5">
                          <div
                            className={cn(
                              "flex h-7 w-7 items-center justify-center rounded-full border",
                              message.role === "user"
                                ? "border-brand-indigo-border bg-card text-primary"
                                : "border-brand-teal-border bg-brand-teal-subtle text-brand-teal",
                            )}
                          >
                            {message.role === "user" ? <User size={14} /> : <Bot size={14} />}
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-xs font-semibold text-foreground">
                              {message.role === "user" ? "You" : "StudyMate AI"}
                            </span>
                            {message.timestamp && (
                              <span className="text-[11px] text-muted-foreground">
                                {formatTimestamp(message.timestamp)}
                              </span>
                            )}
                          </div>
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
                          <AiResponse
                            content={message.content || ""}
                            isStreaming={Boolean(message.id && streamingMessageId === message.id)}
                            streamingSpeed={22}
                          />
                        ) : (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground sm:text-[15px]">
                            {message.content}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Docked Composer */}
            <div className="border-t border-border bg-card px-4 py-3.5 sm:px-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Tabs
                    value={summaryType}
                    onValueChange={(value) => setSummaryType(value as "normal" | "smart")}
                    className="w-auto"
                  >
                    <TabsList className="bg-secondary p-1">
                      <TabsTrigger value="normal">Normal</TabsTrigger>
                      <TabsTrigger
                        value="smart"
                        disabled={!isPro && smartSummaryCount <= 0}
                        className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                      >
                        <Sparkles size={13} className="mr-1.5" />
                        Smart
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>

                  {!isPro && (
                    <span className="text-xs text-muted-foreground">Smart summaries reset at 4:30 AM daily</span>
                  )}
                </div>

                {preview && (
                  <div className="flex items-center gap-2 self-start rounded-xl border border-border bg-secondary/50 p-1.5 pr-2">
                    <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-border bg-card">
                      <Image src={preview} alt="Attachment preview" fill className="object-cover" unoptimized />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {isUploadingImage ? "Uploading..." : "Image ready"}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove attached image"
                      className="h-6 w-6 rounded-full"
                      onClick={clearImagePreview}
                    >
                      <X size={13} />
                    </Button>
                  </div>
                )}

                <div className="flex items-end gap-2">
                  <PlaceholdersAndVanishInput
                    placeholders={CHAT_PLACEHOLDERS}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onSubmit={sendMessage}
                    disabled={isLoading || isUploadingImage}
                    ariaLabel="Ask StudyMate AI or paste notes"
                  />

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="sr-only"
                    aria-label="Upload study image"
                    disabled={isLoading || isUploadingImage}
                  />

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label="Attach image"
                          disabled={isLoading || isUploadingImage}
                          onClick={() => fileInputRef.current?.click()}
                          className="h-11 w-11 shrink-0"
                        >
                          <ImageIcon size={18} />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Upload image</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <Button
                    type="button"
                    onClick={sendMessage}
                    aria-label="Send message"
                    disabled={(!input.trim() && !preview) || isLoading || isUploadingImage}
                    className="h-11 px-4 font-semibold"
                  >
                    {isLoading ? (
                      <span className="text-xs sm:text-sm">Thinking...</span>
                    ) : (
                      <Send size={18} />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <WelcomeCard onNewChat={handleNewChat} />
        )}
      </div>
    </div>
  )
}
