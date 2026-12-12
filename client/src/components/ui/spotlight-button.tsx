"use client";

import type React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

type SpotlightVariantProps = VariantProps<typeof buttonVariants>;

interface SpotlightBaseProps extends SpotlightVariantProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  "aria-label"?: string;
  title?: string;
}

export function SpotlightButton({
  children,
  className,
  variant = "default",
  size = "default",
  href,
  onClick,
  type = "button",
  disabled = false,
  "aria-label": ariaLabel,
  title,
}: SpotlightBaseProps) {
  const reduceMotion = usePrefersReducedMotion();
  const [canHoverFine, setCanHoverFine] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHoverFine(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const canSpotlight = canHoverFine && !reduceMotion && !disabled;
  const isOutline = variant === "outline";

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (!canSpotlight) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    e.currentTarget.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!canSpotlight) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    e.currentTarget.style.setProperty("--spot-opacity", "1");
  };

  const resetSpotlight = (e: React.SyntheticEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--spot-opacity", "0");
  };

  const spotlightSurfaceClasses = isOutline
    ? cn(
        "hover:border-brand-indigo-border hover:bg-card hover:shadow-[0_6px_18px_rgba(79,70,229,0.10)]",
        "dark:hover:border-brand-indigo-text/55 dark:hover:bg-secondary/65 dark:hover:shadow-[0_6px_20px_rgba(129,140,248,0.16)]",
        !reduceMotion && "motion-safe:[@media(hover:hover)]:hover:-translate-y-px",
      )
    : cn(
        "hover:shadow-[0_8px_24px_rgba(79,70,229,0.28)] dark:hover:shadow-[0_8px_28px_rgba(91,82,240,0.42)]",
        !reduceMotion && "motion-safe:[@media(hover:hover)]:hover:-translate-y-0.5",
      );

  const sharedClasses = cn(
    buttonVariants({ variant, size }),
    "group group/spot relative isolate overflow-hidden",
    reduceMotion
      ? "!transition-none !transform-none hover:!translate-y-0 active:!scale-100"
      : "transition-[color,background-color,border-color,box-shadow,transform] duration-200",
    spotlightSurfaceClasses,
    disabled && "pointer-events-none opacity-50",
    className,
  );

  const innerMarkup = (
    <>
      {!isOutline && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-3 top-0 z-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-75 dark:via-indigo-100/55",
            reduceMotion
              ? "transition-none"
              : "transition-opacity duration-200 group-hover/spot:opacity-100",
          )}
        />
      )}

      {canSpotlight && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-0 opacity-[var(--spot-opacity,0)] transition-opacity duration-200",
            isOutline
              ? "bg-[radial-gradient(125px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),rgba(79,70,229,0.10),rgba(15,118,110,0.04)_50%,transparent_75%)] dark:bg-[radial-gradient(125px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),rgba(129,140,248,0.18),rgba(45,212,191,0.07)_50%,transparent_75%)]"
              : "bg-[radial-gradient(120px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),rgba(255,255,255,0.24),transparent_72%)] dark:bg-[radial-gradient(120px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),rgba(224,231,255,0.28),transparent_72%)]",
          )}
        />
      )}

      <span className="relative z-10 inline-flex items-center justify-center">
        {children}
      </span>
    </>
  );

  if (typeof href === "string") {
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        title={title}
        onClick={disabled ? (e) => e.preventDefault() : onClick}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetSpotlight}
        onPointerCancel={resetSpotlight}
        onBlur={resetSpotlight}
        className={sharedClasses}
      >
        {innerMarkup}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      onClick={onClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetSpotlight}
      onPointerCancel={resetSpotlight}
      onBlur={resetSpotlight}
      className={sharedClasses}
    >
      {innerMarkup}
    </button>
  );
}
