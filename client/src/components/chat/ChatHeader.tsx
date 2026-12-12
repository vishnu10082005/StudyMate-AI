"use client"

import Link from "next/link"
import { Crown, DownloadIcon, Home, Menu } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import UserAvatar from "@/components/ui/useAvatar"

interface ChatHeaderProps {
  currentTitle: string | null
  hasMessages: boolean
  isGeneratingPDF: boolean
  isPro: boolean
  userName: string
  userAvatar: string
  onOpenMobileSidebar: () => void
  onDownloadPDF: () => void
}

export function ChatHeader({
  currentTitle,
  hasMessages,
  isGeneratingPDF,
  isPro,
  userName,
  userAvatar,
  onOpenMobileSidebar,
  onDownloadPDF,
}: ChatHeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:gap-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Open chat history"
          onClick={onOpenMobileSidebar}
          className="h-9 w-9 shrink-0 md:hidden"
        >
          <Menu size={18} />
        </Button>
        <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
          {currentTitle || "AI Study Chat"}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        {hasMessages && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Download chat as PDF"
                  onClick={onDownloadPDF}
                  disabled={isGeneratingPDF || !hasMessages}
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
          <Badge className="hidden border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text sm:inline-flex">
            <Crown className="mr-1 h-3 w-3" /> PRO
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="hidden border-brand-indigo-border bg-brand-indigo-subtle/70 text-brand-indigo-text sm:inline-flex"
          >
            <Link href="/pricing" className="inline-flex items-center">
              <Crown className="mr-1 h-3 w-3" /> Upgrade
            </Link>
          </Badge>
        )}

        <ThemeToggle variant="dropdown" />

        <Link
          href="/profile"
          aria-label="Open profile"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 py-1 pl-1 pr-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-2.5"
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
  )
}
