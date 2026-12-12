"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CircleUser,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

interface HomepageNavbarProps {
  isLoggedIn: boolean;
  isAuthResolved: boolean;
  isScrolled: boolean;
  onLogout: () => void;
}

const DESKTOP_NAV_LINKS = [
  { href: "#about", label: "Journey" },
  { href: "#capabilities", label: "Tools" },
  { href: "#knowledge-graph", label: "3D Graph" },
  { href: "/pricing", label: "Pricing" },
  { href: "/explore", label: "Explore" },
] as const;

const MOBILE_SECTION_LINKS = [
  { href: "#about", label: "Company Journey" },
  { href: "#capabilities", label: "Core Tools" },
  { href: "#knowledge-graph", label: "3D Knowledge Graph" },
  { href: "#features", label: "More Features" },
] as const;

const MOBILE_PAGE_LINKS = [
  { href: "/pricing", label: "Pricing" },
  { href: "/features", label: "Features Overview" },
  { href: "/producttour", label: "Product Tour" },
  { href: "/blog", label: "AI Blogs" },
  { href: "/explore", label: "Explore Community" },
] as const;

export function HomepageNavbar({
  isLoggedIn,
  isAuthResolved,
  isScrolled,
  onLogout,
}: HomepageNavbarProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const reduceMotion = usePrefersReducedMotion();

  // Close mobile/tablet drawer automatically if viewport widens to desktop (lg: 1024px)
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsDrawerOpen(false);
      }
    };
    mq.addEventListener("change", handleViewportChange);
    return () => mq.removeEventListener("change", handleViewportChange);
  }, []);

  const handleCloseDrawer = () => setIsDrawerOpen(false);

  const handleDrawerLogout = () => {
    onLogout();
    setIsDrawerOpen(false);
  };

  return (
    <header className="pointer-events-none sticky top-3 z-50 w-full px-3 sm:top-4 sm:px-5 lg:px-6">
      <div
        className={`group/capsule pointer-events-auto relative mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 overflow-hidden rounded-full border px-3.5 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-200 motion-reduce:transition-none sm:px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-2 xl:gap-4 ${
          isScrolled
            ? "border-border/90 bg-card/95 supports-[backdrop-filter:blur(1px)]:bg-card/84 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_10px_30px_rgba(24,24,27,0.09)] dark:border-white/[0.14] dark:bg-card/95 dark:supports-[backdrop-filter:blur(1px)]:bg-card/78 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_34px_rgba(0,0,0,0.48),0_0_24px_rgba(91,82,240,0.10)]"
            : "border-border/75 bg-background/95 supports-[backdrop-filter:blur(1px)]:bg-background/70 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_20px_rgba(24,24,27,0.05)] dark:border-white/[0.11] dark:bg-card/92 dark:supports-[backdrop-filter:blur(1px)]:bg-card/58 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_4px_22px_rgba(0,0,0,0.34),0_0_20px_rgba(91,82,240,0.08)]"
        } [@media(hover:hover)]:hover:border-brand-indigo-border/85 [@media(hover:hover)]:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_10px_30px_rgba(79,70,229,0.10),0_2px_10px_rgba(15,118,110,0.06)] focus-within:border-brand-indigo-border/85 dark:[@media(hover:hover)]:hover:border-white/25 dark:[@media(hover:hover)]:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_36px_rgba(0,0,0,0.52),0_0_28px_rgba(129,140,248,0.16)] dark:focus-within:border-white/25`}
      >
        {/* Fine optical glass-light top edge reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.9)_28%,rgba(79,70,229,0.22)_50%,rgba(255,255,255,0.9)_72%,transparent)] opacity-85 transition-opacity duration-200 motion-reduce:transition-none group-hover/capsule:opacity-100 group-focus-within/capsule:opacity-100 dark:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.34)_28%,rgba(129,140,248,0.45)_50%,rgba(45,212,191,0.28)_66%,transparent)]"
        />

        {/* Gentle frosted-glass hover / focus-within sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(115deg,rgba(255,255,255,0.28)_0%,rgba(79,70,229,0.04)_48%,rgba(15,118,110,0.04)_100%)] opacity-0 transition-opacity duration-200 motion-reduce:transition-none [@media(hover:hover)]:group-hover/capsule:opacity-100 group-focus-within/capsule:opacity-100 dark:bg-[linear-gradient(115deg,rgba(255,255,255,0.07)_0%,rgba(129,140,248,0.09)_50%,rgba(45,212,191,0.06)_100%)]"
        />

        {/* Left: Brand Wordmark */}
        <div className="relative z-10 flex min-w-0 items-center justify-start">
          <Link
            href="#top"
            className="inline-flex shrink-0 items-center gap-2 rounded-full py-1 pl-0.5 pr-2 text-sm font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:gap-2.5 sm:text-base"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text shadow-2xs"
              aria-hidden="true"
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="truncate">StudyMate AI</span>
          </Link>
        </div>

        {/* Center: Encapsulated Desktop Navigation Capsule (shown at lg >= 1024px) */}
        <nav
          aria-label="Primary navigation"
          className="relative z-10 hidden items-center justify-center lg:flex"
        >
          <div className="flex items-center gap-0.5 rounded-full border border-border/65 bg-secondary/45 p-1 supports-[backdrop-filter:blur(1px)]:bg-secondary/40 dark:border-white/[0.08] dark:bg-secondary/45">
            {DESKTOP_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-medium text-muted-foreground transition-[color,background-color,box-shadow] duration-150 hover:bg-card/90 hover:text-foreground hover:shadow-[0_1px_4px_rgba(24,24,27,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] motion-reduce:transition-none focus-visible:bg-card/90 focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background dark:hover:bg-card/85 dark:hover:shadow-[0_1px_6px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.12)] xl:px-3.5 xl:text-sm"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* Right: Desktop ThemeToggle & Account Actions (minmax(0,1fr) keeps center pill fixed across auth states) */}
        <div className="relative z-10 hidden min-w-0 items-center justify-end gap-1.5 lg:flex xl:gap-2">
          <ThemeToggle variant="dropdown" className="rounded-full" />
          {!isAuthResolved ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 rounded-full px-3.5 font-medium xl:px-4"
            >
              <Link href="/features">Explore Features</Link>
            </Button>
          ) : isLoggedIn ? (
            <>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-9 rounded-full px-3 font-medium xl:px-3.5"
              >
                <Link href="/dashboard">
                  <LayoutDashboard className="mr-1.5 h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
                  Dashboard
                </Link>
              </Button>
              <Link
                href="/profile"
                aria-label="Open profile"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs transition-[color,background-color,border-color,box-shadow,transform] duration-150 hover:bg-secondary motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <CircleUser className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onLogout}
                aria-label="Log out"
                className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:bg-destructive-subtle hover:text-destructive-text"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-2.5 font-medium xl:px-3.5">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm" className="group h-9 rounded-full px-3 font-semibold xl:px-4">
                <Link href="/register">
                  Get Started Free
                  <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                </Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile / Tablet Navigation Drawer (< lg: 1024px) */}
        <div className="relative z-10 flex shrink-0 items-center lg:hidden">
          <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open navigation menu"
                className="h-11 w-11 rounded-full bg-card/90"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="right"
              className={`w-[min(88vw,360px)] overflow-y-auto p-0 ${
                reduceMotion ? "!animate-none !transition-none !duration-0" : ""
              }`}
            >
              <SheetHeader className="border-b border-border bg-secondary/45 px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text"
                    aria-hidden="true"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span>StudyMate AI</span>
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Navigate homepage sections, StudyMate AI pages, and account options.
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col justify-between gap-6 p-5">
                <nav aria-label="Mobile navigation" className="space-y-6">
                  <div>
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      On This Page
                    </p>
                    <ul className="space-y-1">
                      {MOBILE_SECTION_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={handleCloseDrawer}
                            className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Explore StudyMate AI
                    </p>
                    <ul className="space-y-1">
                      {MOBILE_PAGE_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={handleCloseDrawer}
                            className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </nav>

                {/* Mobile Theme & Account Actions */}
                <div className="space-y-4 border-t border-border pt-4">
                  <div className="space-y-2">
                    <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Appearance
                    </p>
                    <ThemeToggle variant="segmented" />
                  </div>
                  {!isAuthResolved ? (
                    <Button asChild variant="outline" className="min-h-[44px] w-full font-medium">
                      <Link href="/features" onClick={handleCloseDrawer}>
                        Explore Features
                      </Link>
                    </Button>
                  ) : isLoggedIn ? (
                    <div className="space-y-2.5">
                      <Button asChild className="min-h-[44px] w-full font-semibold">
                        <Link href="/dashboard" onClick={handleCloseDrawer}>
                          <LayoutDashboard className="mr-2 h-4 w-4" aria-hidden="true" />
                          Open Dashboard
                        </Link>
                      </Button>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Button asChild variant="outline" className="min-h-[44px] font-medium">
                          <Link href="/profile" onClick={handleCloseDrawer}>
                            <CircleUser className="mr-1.5 h-4 w-4" aria-hidden="true" />
                            Profile
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleDrawerLogout}
                          className="min-h-[44px] border-destructive-border bg-destructive-subtle text-destructive-text hover:bg-destructive-subtle/80 hover:text-destructive-text"
                        >
                          <LogOut className="mr-1.5 h-4 w-4" aria-hidden="true" />
                          Logout
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <Button asChild className="min-h-[44px] w-full font-semibold">
                        <Link href="/register" onClick={handleCloseDrawer}>
                          Get Started Free
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="min-h-[44px] w-full font-medium">
                        <Link href="/login" onClick={handleCloseDrawer}>
                          Sign In
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
