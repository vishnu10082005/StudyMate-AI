"use client";

import type React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  CheckSquare,
  FileText,
  Network,
  Sparkles,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { Badge } from "@/components/ui/badge";
import { SpotlightButton } from "@/components/ui/spotlight-button";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;
const tiltSpring = { stiffness: 185, damping: 24, mass: 0.6 };

interface BottomCtaSectionProps {
  isLoggedIn: boolean;
  isAuthResolved: boolean;
}

export function BottomCtaSection({
  isLoggedIn,
  isAuthResolved,
}: BottomCtaSectionProps) {
  const reduceMotion = usePrefersReducedMotion();
  const [canHoverTilt, setCanHoverTilt] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, tiltSpring);
  const smoothY = useSpring(pointerY, tiltSpring);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-3, 3]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [3, -3]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHoverTilt(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const enable3D = canHoverTilt && !reduceMotion;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enable3D) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const renderPrimaryCta = () => {
    if (!isAuthResolved) {
      return (
        <SpotlightButton
          href="/features"
          size="lg"
          className="h-11 min-w-[184px] px-7 font-semibold"
        >
          Explore Features
          <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </SpotlightButton>
      );
    }

    if (isLoggedIn) {
      return (
        <SpotlightButton
          href="/dashboard"
          size="lg"
          className="h-11 min-w-[184px] px-7 font-semibold"
        >
          Open Dashboard
          <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </SpotlightButton>
      );
    }

    return (
      <SpotlightButton
        href="/register"
        size="lg"
        className="h-11 min-w-[184px] px-7 font-semibold"
      >
        Get Started Free
        <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </SpotlightButton>
    );
  };

  return (
    <section className="bg-background py-20" aria-labelledby="closing-cta-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: easeOutSmooth }}
          className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-[0_12px_36px_rgba(24,24,27,0.05)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)]"
        >
          {/* Subtle architectural dot texture synchronized with theme border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] opacity-45"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
            {/* Editorial Copy & Session-Aware Actions */}
            <div className="lg:col-span-7 text-left">
              <Badge className="mb-4 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text font-semibold">
                Starter Plan ₹0 / forever · Pro Available
              </Badge>

              <h2
                id="closing-cta-heading"
                className="text-3xl font-bold tracking-tight text-foreground md:text-4xl"
              >
                Ready to bring calm structure to your study routine?
              </h2>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Start with AI Study Chat, Smart Summaries, visual Mind Maps, and Study Todos in one clean workspace—then upgrade only if you need unlimited capacity.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                {renderPrimaryCta()}

                <SpotlightButton
                  href="/pricing"
                  variant="outline"
                  size="lg"
                  className="h-11 px-7 font-semibold"
                >
                  View Pricing
                </SpotlightButton>

                <Link
                  href="/producttour"
                  className="inline-flex h-11 items-center justify-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  Take Product Tour →
                </Link>
              </div>
            </div>

            {/* Right Column: Compact Summary on Mobile, Lightweight CSS 3D Stack on Desktop */}
            <div className="lg:col-span-5">
              {/* Mobile Compact Capability Summary */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:hidden">
                <div className="rounded-xl border border-border bg-secondary/60 p-3.5">
                  <p className="text-xs font-semibold text-foreground">Smart Summaries</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    5/day on Starter · Unlimited Pro
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-secondary/60 p-3.5">
                  <p className="text-xs font-semibold text-foreground">AI Mind Maps</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    5/mo Starter · PNG &amp; PDF export
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-secondary/60 p-3.5">
                  <p className="text-xs font-semibold text-foreground">Chat &amp; Todos</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    A4 PDF threads &amp; priority tasks
                  </p>
                </div>
              </div>

              {/* Desktop CSS 3D Layered Workspace Stack */}
              <div
                style={{ perspective: "1000px" }}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                className="hidden lg:block"
              >
                <motion.div
                  style={
                    enable3D
                      ? {
                          rotateX,
                          rotateY,
                          transformStyle: "preserve-3d",
                        }
                      : undefined
                  }
                  className="relative space-y-3 rounded-2xl border border-border bg-background/95 p-5 shadow-[0_10px_28px_rgba(24,24,27,0.06)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
                >
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
                      StudyMate AI Workspace
                    </span>
                    <Badge variant="teal" className="text-[10px]">
                      Ready When You Are
                    </Badge>
                  </div>

                  {/* Elevated Layered Feature Strips */}
                  <div
                    style={enable3D ? { transform: "translateZ(14px)" } : undefined}
                    className="rounded-xl border border-brand-indigo-border bg-brand-indigo-subtle/70 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                        <FileText className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
                        AI Chat &amp; Smart Summaries
                      </span>
                      <span className="text-[11px] font-medium text-brand-indigo-text">
                        5/day Free
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-body">
                      Structured key points, image uploads, and A4 PDF export.
                    </p>
                  </div>

                  <div
                    style={enable3D ? { transform: "translateZ(20px)" } : undefined}
                    className="rounded-xl border border-brand-teal-border bg-brand-teal-subtle/70 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                        <Network className="h-3.5 w-3.5 text-brand-teal-text" aria-hidden="true" />
                        Interactive Mind Maps
                      </span>
                      <span className="text-[11px] font-medium text-brand-teal-text">
                        5/mo Free
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-body">
                      Auto-layout topic trees with PNG &amp; landscape PDF export.
                    </p>
                  </div>

                  <div
                    style={enable3D ? { transform: "translateZ(10px)" } : undefined}
                    className="rounded-xl border border-border bg-card p-3.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                        <CheckSquare className="h-3.5 w-3.5 text-brand-indigo-text" aria-hidden="true" />
                        Study Todos &amp; AI Blogs
                      </span>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Included
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Priority-sorted study tasks and curated community reading.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const PRODUCT_LINKS = [
  { href: "/#about", label: "About Journey" },
  { href: "/#capabilities", label: "Core Tools" },
  { href: "/#knowledge-graph", label: "3D Knowledge Graph" },
  { href: "/#features", label: "All Features" },
  { href: "/features", label: "Features Overview" },
  { href: "/producttour", label: "Product Tour" },
  { href: "/pricing", label: "Pricing" },
] as const;

const WORKSPACE_LINKS = [
  { href: "/chat", label: "AI Study Chat" },
  { href: "/mindmap", label: "Mind Map Generator" },
  { href: "/todos", label: "Study Todos" },
  { href: "/blog", label: "AI Blogs" },
  { href: "/explore", label: "Explore Community" },
] as const;

const ACCOUNT_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
] as const;

const footerLinkClass =
  "inline-flex min-h-[32px] items-center rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary";

export function HomepageFooter() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <footer className="border-t border-border bg-secondary/50 py-12 text-foreground">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: reduceMotion ? 0 : 0.24, ease: easeOutSmooth }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Presentation */}
          <div className="lg:col-span-5 space-y-3">
            <Link
              href="/#top"
              className="inline-flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
              <span>StudyMate AI</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Built by educators and technologists to turn scattered study material into clear summaries, visual mind maps, and focused daily progress.
            </p>
            <div className="pt-1">
              <Badge variant="secondary" className="text-xs font-medium">
                Starter Plan ₹0/forever · Pro Plan Available
              </Badge>
            </div>
          </div>

          {/* Product Navigation Group */}
          <nav aria-label="Product links" className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Product
            </h3>
            <ul className="space-y-1.5">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={footerLinkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Workspace Navigation Group */}
          <nav aria-label="Workspace links" className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Workspace
            </h3>
            <ul className="space-y-1.5">
              {WORKSPACE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={footerLinkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account Navigation Group */}
          <nav aria-label="Account links" className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Account
            </h3>
            <ul className="space-y-1.5">
              {ACCOUNT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={footerLinkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Baseline Bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>StudyMate AI — Calm Academic Study Workspace</p>
          <a
            href="#top"
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-sm font-medium text-foreground transition-colors hover:text-brand-indigo-text motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </motion.div>
    </footer>
  );
}
