import Link from "next/link"

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 font-medium text-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
          <span>StudyMate AI</span>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/features"
            className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          >
            Features
          </Link>
          <Link
            href="/pricing"
            className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          >
            Pricing
          </Link>
          <Link
            href="/producttour"
            className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          >
            Product Tour
          </Link>
          <Link
            href="/explore"
            className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          >
            Explore
          </Link>
        </div>
      </div>
    </footer>
  )
}
