"use client"

import { useEffect, useId, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { CircleUser, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

const PUBLIC_NAV_ITEMS = [
  { href: "/#about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/producttour", label: "Product Tour" },
  { href: "/explore", label: "Explore" },
]

export function PublicHeader() {
  const pathname = usePathname()
  const reduceMotion = usePrefersReducedMotion()
  const mobileNavId = useId()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    setHasMounted(true)
    setIsLoggedIn(localStorage.getItem("isLogin") === "true")
  }, [])

  return (
    <header className="sticky top-0 left-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
          <span>StudyMate AI</span>
        </Link>

        <nav aria-label="Public navigation" className="hidden items-center gap-7 text-sm font-medium md:flex">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isActive ? "text-brand-indigo-text font-semibold" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden min-w-[140px] items-center justify-end gap-2.5 md:flex">
          <ThemeToggle variant="dropdown" />
          {hasMounted &&
            (isLoggedIn ? (
              <>
                <Button asChild variant="outline" size="sm" className="font-medium">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
                <Link
                  href="/profile"
                  aria-label="Profile"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-secondary text-foreground transition-[color,background-color,border-color,box-shadow,transform] duration-150 hover:bg-accent hover:shadow-sm motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <CircleUser className="h-5 w-5" />
                </Link>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="font-medium">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="px-4 font-medium">
                  <Link href="/register">Get Started</Link>
                </Button>
              </>
            ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls={mobileNavId}
          className="h-10 w-10 rounded-lg bg-card md:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {isMenuOpen && (
          <motion.div
            id={mobileNavId}
            key="public-mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-card shadow-md md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col space-y-1.5 px-4 py-4 text-sm font-medium">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                    pathname === item.href
                      ? "bg-brand-indigo-subtle text-brand-indigo-text font-semibold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <div className="space-y-2 border-t border-border pt-3">
                <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Appearance
                </p>
                <ThemeToggle variant="segmented" />
              </div>
              {hasMounted && (
                <div className="flex flex-col gap-2 border-t border-border pt-3">
                  {isLoggedIn ? (
                    <Button asChild className="w-full">
                      <Link href="/dashboard" onClick={() => setIsMenuOpen(false)}>
                        Open Dashboard
                      </Link>
                    </Button>
                  ) : (
                    <>
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                          Login
                        </Link>
                      </Button>
                      <Button asChild className="w-full">
                        <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                          Get Started Free
                        </Link>
                      </Button>
                    </>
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

