import { cn } from "@/lib/utils"

interface UserInitialProps {
  name?: string | null
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-lg",
  xl: "h-32 w-32 text-4xl",
}

export default function UserInitial({ name, size = "md", className = "" }: UserInitialProps) {
  const safeName = typeof name === "string" && name.trim() ? name.trim() : "User"
  const initials = safeName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "U"

  return (
    <div
      role="img"
      aria-label={safeName}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-brand-indigo-border bg-brand-indigo-subtle font-semibold text-brand-indigo-text",
        sizeClasses[size],
        className,
      )}
    >
      {initials}
    </div>
  )
}

