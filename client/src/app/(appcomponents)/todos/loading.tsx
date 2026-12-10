import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border bg-background/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Skeleton className="mb-2 h-8 w-40" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <Skeleton className="mb-6 h-52 w-full rounded-xl" />
        <Skeleton className="mb-4 h-11 w-full rounded-xl" />

        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
