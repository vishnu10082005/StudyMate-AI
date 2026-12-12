"use client"

import { useEffect, useMemo } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  MessageSquare,
  Plus,
  Search,
  SidebarCloseIcon,
  SidebarOpenIcon,
  Sparkles,
  X,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { groupChatsByDate, type ChatRecord } from "@/lib/chat"
import { cn } from "@/lib/utils"

interface ChatSidebarProps {
  chats: ChatRecord[]
  activeChatId: string | null
  loadingChatId: string | null
  searchQuery: string
  onSearchChange: (value: string) => void
  desktopSidebarOpen: boolean
  mobileSidebarOpen: boolean
  onToggleDesktopSidebar: () => void
  onCloseMobileSidebar: () => void
  onNewChat: () => void
  onSelectChat: (chat: ChatRecord) => void
  isPro: boolean
  smartSummaryCount: number
  reduceMotion: boolean
}

export function ChatSidebar({
  chats,
  activeChatId,
  loadingChatId,
  searchQuery,
  onSearchChange,
  desktopSidebarOpen,
  mobileSidebarOpen,
  onToggleDesktopSidebar,
  onCloseMobileSidebar,
  onNewChat,
  onSelectChat,
  isPro,
  smartSummaryCount,
  reduceMotion,
}: ChatSidebarProps) {
  const showLabels = desktopSidebarOpen || mobileSidebarOpen

  useEffect(() => {
    if (!mobileSidebarOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobileSidebar()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileSidebarOpen, onCloseMobileSidebar])

  const filteredChats = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return chats
    return chats.filter((chat) => chat.title.toLowerCase().includes(query))
  }, [chats, searchQuery])

  const groupedChats = useMemo(() => groupChatsByDate(filteredChats), [filteredChats])

  return (
    <>
      {mobileSidebarOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobileSidebar}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] md:hidden"
        />
      )}

      <aside
        aria-label="Conversation history"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 motion-reduce:transition-none md:relative",
          mobileSidebarOpen ? "w-72 translate-x-0" : "-translate-x-full md:translate-x-0",
          desktopSidebarOpen ? "md:w-72" : "md:w-20",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border p-4">
          <Button
            type="button"
            onClick={onNewChat}
            className={cn(
              "font-semibold",
              desktopSidebarOpen ? "w-full justify-start" : "w-full justify-center md:px-0",
            )}
            aria-label="Start new chat"
          >
            <Plus size={18} className={desktopSidebarOpen ? "mr-2" : ""} />
            {showLabels && <span>New chat</span>}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCloseMobileSidebar}
            aria-label="Close sidebar"
            className="shrink-0 md:hidden"
          >
            <X size={18} />
          </Button>
        </div>

        {showLabels && (
          <div className="border-b border-border/70 px-3 py-2.5">
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search chats..."
                aria-label="Search conversations"
                className="h-9 bg-background/80 pl-9 pr-8 text-xs sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-2.5 py-3">
          {chats.length === 0 ? (
            showLabels && (
              <div className="rounded-xl border border-dashed border-border bg-background/50 px-3 py-5 text-center text-xs leading-relaxed text-muted-foreground">
                No saved conversations yet. Start a new chat or choose a starter card to begin.
              </div>
            )
          ) : filteredChats.length === 0 ? (
            showLabels && (
              <div className="space-y-2 rounded-xl border border-dashed border-border bg-background/50 px-3 py-5 text-center text-xs text-muted-foreground">
                <p>No conversations match &ldquo;{searchQuery.trim()}&rdquo;.</p>
                <Button type="button" variant="outline" size="sm" onClick={() => onSearchChange("")}>
                  Clear search
                </Button>
              </div>
            )
          ) : (
            <TooltipProvider delayDuration={200}>
              <div className="space-y-4">
                {groupedChats.map((group) => (
                  <div key={group.label}>
                    {showLabels && (
                      <h2 className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {group.label}
                      </h2>
                    )}
                    <AnimatePresence initial={false}>
                      {group.chats.map((chat) => {
                        const isSelected = activeChatId === chat.id
                        const isChatLoading = loadingChatId === chat.id
                        const buttonNode = (
                          <motion.button
                            type="button"
                            key={chat.id}
                            initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                            transition={{ duration: reduceMotion ? 0 : 0.16 }}
                            onClick={() => onSelectChat(chat)}
                            aria-current={isSelected ? "page" : undefined}
                            aria-label={chat.title}
                            className={cn(
                              "mb-1 flex w-full items-center rounded-lg border px-3 py-2.5 text-left text-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              showLabels ? "justify-start" : "justify-center px-2",
                              isSelected
                                ? "border-brand-indigo-border bg-card font-semibold text-foreground shadow-xs"
                                : "border-transparent text-muted-foreground hover:bg-card/70 hover:text-foreground",
                            )}
                          >
                            <MessageSquare
                              size={16}
                              className={cn(
                                "shrink-0",
                                isSelected ? "text-brand-indigo-text" : "text-muted-foreground",
                              )}
                              aria-hidden="true"
                            />
                            {showLabels && (
                              <span className="ml-3 flex min-w-0 flex-1 items-center justify-between gap-2">
                                <span className="truncate">{chat.title}</span>
                                {isChatLoading && (
                                  <span
                                    aria-label="Generating response"
                                    className="h-2 w-2 shrink-0 rounded-full bg-primary animate-pulse motion-reduce:animate-none"
                                  />
                                )}
                              </span>
                            )}
                          </motion.button>
                        )

                        if (!showLabels) {
                          return (
                            <Tooltip key={chat.id}>
                              <TooltipTrigger asChild>{buttonNode}</TooltipTrigger>
                              <TooltipContent side="right">
                                <p className="max-w-52 truncate">{chat.title}</p>
                              </TooltipContent>
                            </Tooltip>
                          )
                        }

                        return buttonNode
                      })}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </TooltipProvider>
          )}
        </div>

        <div className="border-t border-border p-3.5">
          <div className="flex items-center justify-between gap-2">
            {showLabels && (
              <div className="min-w-0 text-xs font-medium text-muted-foreground">
                {isPro ? (
                  <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                    PRO
                  </Badge>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={14} className="shrink-0 text-brand-indigo-text" aria-hidden="true" />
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
              onClick={onToggleDesktopSidebar}
              className="hidden shrink-0 text-muted-foreground hover:text-foreground md:inline-flex"
            >
              {desktopSidebarOpen ? <SidebarCloseIcon size={18} /> : <SidebarOpenIcon size={18} />}
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
