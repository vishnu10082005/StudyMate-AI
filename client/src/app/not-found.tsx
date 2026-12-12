"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "motion/react"
import { ArrowLeft, Compass, Home } from "lucide-react"
import { PublicHeader } from "@/components/layout/public-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

export default function NotFound() {
  const pathname = usePathname()
  const router = useRouter()
  const reduceMotion = usePrefersReducedMotion()

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicHeader />

      <main className="relative flex flex-1 items-center justify-center px-4 py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_40%,rgba(79,70,229,0.05),transparent)] dark:bg-[radial-gradient(ellipse_60%_45%_at_50%_40%,rgba(129,140,248,0.12),transparent)]"
        />

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-md"
        >
          <Card className="border-border bg-card shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)]">
            <CardContent className="p-8 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                <Compass className="h-7 w-7" aria-hidden="true" />
              </div>

              <Badge className="mb-3 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                Error 404
              </Badge>

              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Page not found</h1>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                We could not find{" "}
                <code className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                  {pathname}
                </code>{" "}
                in this workspace.
              </p>

              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Go Back
                </Button>
                <Button asChild>
                  <Link href="/">
                    <Home className="mr-2 h-4 w-4" />
                    Return Home
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
