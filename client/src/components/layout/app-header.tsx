"use client"

import { useEffect, useId, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { Crown, LogOut, Menu, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import UserAvatar from "@/components/ui/useAvatar"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

const WORKSPACE_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/chat", label: "AI Chat" },
  { href: "/todos", label: "Todos" },
  { href: "/mindmap", label: "MindMap" },
  { href: "/blog", label: "Blog" },
  { href: "/explore", label: "Explore" },
]

interface AppHeaderProps {
  userName?: string
  userAvatar?: string
  isPro?: boolean
  onLogout?: () => void
}

export function AppHeader({ userName, userAvatar, isPro, onLogout }: AppHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const reduceMotion = usePrefersReducedMotion()
  const mobileMenuId = useId()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const [storedAuth, setStoredAuth] = useState(false)

  useEffect(() => {
    setHasMounted(true)
    setStoredAuth(localStorage.getItem("isLogin") === "true")
  }, [])

  const handleLogout = () => {
    if (onLogout) {
      onLogout()
      return
    }
    localStorage.removeItem("isLogin")
    localStorage.removeItem("userId")
    document.cookie = "isLogin=; path=/; max-age=0"
    setStoredAuth(false)
    setIsMenuOpen(false)
    router.push("/login")
  }

  return (
    <header className="sticky top-0 left-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
            <span>StudyMate AI</span>
          </Link>

          <nav aria-label="Workspace navigation" className="hidden items-center gap-1 lg:flex">
            {WORKSPACE_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive
                      ? "bg-brand-indigo-subtle text-brand-indigo-text font-semibold"
                      : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle variant="dropdown" />
          {isPro && (
            <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
              <Crown className="mr-1 h-3 w-3" /> PRO
            </Badge>
          )}
          {hasMounted && storedAuth ? (
            <>
              <Link
                href="/profile"
                aria-label="Open profile"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-sm font-medium text-foreground shadow-xs transition-[border-color,background-color,box-shadow,transform] duration-150 hover:bg-secondary motion-safe:hover:-translate-y-px motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <UserAvatar avatar={userAvatar} user={{ name: userName || "Profile" }} size="sm" />
                <span className="max-w-[110px] truncate">{userName || "Profile"}</span>
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                aria-label="Log out"
                className="text-muted-foreground hover:bg-destructive-subtle hover:text-destructive-text"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            hasMounted && (
              <Button asChild size="sm">
                <Link href="/login">Login</Link>
              </Button>
            )
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={isMenuOpen ? "Close workspace menu" : "Open workspace menu"}
          aria-expanded={isMenuOpen}
          aria-controls={mobileMenuId}
          className="h-10 w-10 rounded-lg bg-card lg:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {isMenuOpen && (
          <motion.div
            id={mobileMenuId}
            key="app-mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-card shadow-md lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col space-y-1.5 px-4 py-4 text-sm font-medium">
              {WORKSPACE_NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                      isActive
                        ? "bg-brand-indigo-subtle text-brand-indigo-text font-semibold"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
              <div className="space-y-2 border-t border-border pt-3">
                <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Appearance
                </p>
                <ThemeToggle variant="segmented" />
              </div>
              {hasMounted && (
                <div className="flex flex-col gap-2 border-t border-border pt-3">
                  {storedAuth ? (
                    <>
                      <Link
                        href="/profile"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-foreground hover:bg-secondary"
                      >
                        <UserAvatar avatar={userAvatar} user={{ name: userName || "Profile" }} size="sm" />
                        <span>{userName || "Profile"}</span>
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full border-destructive-border bg-destructive-subtle text-destructive-text hover:bg-destructive-subtle/80 hover:text-destructive-text"
                        onClick={handleLogout}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Log out
                      </Button>
                    </>
                  ) : (
                    <Button asChild className="w-full">
                      <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                        Login
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

