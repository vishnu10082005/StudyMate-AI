"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Monitor, Moon, Sun, SunMoon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeOptionValue = (typeof THEME_OPTIONS)[number]["value"];

interface ThemeToggleProps {
  variant?: "dropdown" | "segmented";
  className?: string;
}

function isThemeOption(value: string | undefined): value is ThemeOptionValue {
  return value === "light" || value === "dark" || value === "system";
}

export function ThemeToggle({
  variant = "dropdown",
  className,
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeTheme: ThemeOptionValue | undefined =
    mounted && isThemeOption(theme) ? theme : undefined;

  if (variant === "segmented") {
    const handleKeyDown = (
      e: React.KeyboardEvent<HTMLButtonElement>,
      index: number
    ) => {
      let nextIndex: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        nextIndex = (index + 1) % THEME_OPTIONS.length;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        nextIndex = (index - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
      } else if (e.key === "Home") {
        nextIndex = 0;
      } else if (e.key === "End") {
        nextIndex = THEME_OPTIONS.length - 1;
      }

      if (nextIndex !== null) {
        e.preventDefault();
        const option = THEME_OPTIONS[nextIndex];
        if (option) {
          setTheme(option.value);
          radioRefs.current[nextIndex]?.focus();
        }
      }
    };

    const currentFocusIndex = activeTheme
      ? THEME_OPTIONS.findIndex((o) => o.value === activeTheme)
      : 0;

    return (
      <div
        role="radiogroup"
        aria-label="Color theme"
        className={cn(
          "grid grid-cols-3 gap-1 rounded-xl border border-border bg-secondary/75 p-1",
          className
        )}
      >
        {THEME_OPTIONS.map((option, index) => {
          const Icon = option.icon;
          const isSelected = activeTheme === option.value;
          return (
            <button
              key={option.value}
              ref={(el) => {
                radioRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={mounted ? isSelected : false}
              tabIndex={index === (currentFocusIndex >= 0 ? currentFocusIndex : 0) ? 0 : -1}
              onClick={() => setTheme(option.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-secondary",
                isSelected
                  ? "border-border bg-card text-foreground shadow-2xs"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const activeOption = activeTheme
    ? THEME_OPTIONS.find((item) => item.value === activeTheme)
    : undefined;
  const TriggerIcon = activeOption ? activeOption.icon : SunMoon;

  const ariaLabel = activeOption
    ? `Theme: ${activeOption.label}${
        activeOption.value === "system" && resolvedTheme
          ? ` (${resolvedTheme})`
          : ""
      }`
    : "Color theme";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={ariaLabel}
          title={ariaLabel}
          className={cn(
            "h-9 w-9 shrink-0 rounded-lg bg-card text-foreground",
            className
          )}
        >
          <TriggerIcon className="h-4 w-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground">
          Appearance
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={activeTheme ?? ""}
          onValueChange={(value) => {
            if (isThemeOption(value)) {
              setTheme(value);
            }
          }}
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <DropdownMenuRadioItem
                key={option.value}
                value={option.value}
                className="cursor-pointer"
              >
                <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <span>{option.label}</span>
                {option.value === "system" && mounted && resolvedTheme && (
                  <span className="ml-auto text-[10px] capitalize text-muted-foreground">
                    {resolvedTheme}
                  </span>
                )}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
