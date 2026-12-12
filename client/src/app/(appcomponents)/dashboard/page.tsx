"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import { motion } from "motion/react"
import {
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronRight,
  Clock,
  Crown,
  MessageSquare,
  Network,
  Sparkles,
} from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

interface QuickItem {
  _id?: string
  id?: string
  title?: string
  createdAt?: string
}

function formatSafeDistance(value?: string): string {
  if (!value) return ""
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ""
  return formatDistanceToNow(parsed, { addSuffix: true })
}

export default function DashboardPage() {
  const router = useRouter()
  const reduceMotion = usePrefersReducedMotion()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState("")
  const [userAvatar, setUserAvatar] = useState("")
  const [isPro, setIsPro] = useState(false)
  const [smartSummaries, setSmartSummaries] = useState(0)
  const [monthlymindMaps, setMonthlyMindMaps] = useState(0)
  const [monthlyBlogs, setMonthlyBlogs] = useState(0)
  const [loading, setLoading] = useState(true)
  const [, setBlogs] = useState<QuickItem[]>([])
  const [mindMaps, setMindMaps] = useState<QuickItem[]>([])
  const [chats, setChats] = useState<QuickItem[]>([])
  const [todos, setTodos] = useState<QuickItem[]>([])

  useEffect(() => {
    const loginStatus = localStorage.getItem("isLogin") === "true"
    setIsLoggedIn(loginStatus)

    if (!loginStatus) {
      router.push("/login")
      return
    }

    const fetchUserData = async () => {
      try {
        const userId = localStorage.getItem("userId")
        if (!userId) {
          throw new Error("User ID not found")
        }

        const response = await fetch(`https://studymate-ai-server.vercel.app/${userId}/getUser`)
        const data = await response.json()

        if (data.user) {
          setUserName(data.user.userName || "User")
          setUserAvatar(data.user.avatar || "")
          setIsPro(Boolean(data.user.isPro))
          setSmartSummaries(data.user.smartSummaries || 0)
          setMonthlyMindMaps(data.user.monthlymindMaps || 0)
          setMonthlyBlogs(data.user.monthlyBlogs || 0)
          setBlogs(Array.isArray(data.user.userBlogs) ? data.user.userBlogs : [])
          setMindMaps(Array.isArray(data.user.userMindMaps) ? data.user.userMindMaps : [])
          setChats(Array.isArray(data.user.userChats) ? data.user.userChats : [])
          setTodos(Array.isArray(data.user.userTodos) ? data.user.userTodos : [])
        }
      } catch (error) {
        console.error("Error fetching user data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("isLogin")
    localStorage.removeItem("userId")
    document.cookie = "isLogin=; path=/; max-age=0"
    router.push("/login")
  }

  if (!isLoggedIn || loading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-10 rounded-2xl border border-border bg-card p-6 md:p-8">
            <Skeleton className="mb-3 h-8 w-64" />
            <Skeleton className="mb-6 h-5 w-80 max-w-full" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-52 rounded-xl" />
            <Skeleton className="h-52 rounded-xl" />
            <Skeleton className="h-52 rounded-xl" />
            <Skeleton className="h-52 rounded-xl" />
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader userName={userName} userAvatar={userAvatar} isPro={isPro} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome & Quota Summary */}
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10"
        >
          <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] md:p-8">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                  Welcome back, {userName}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                  Continue your learning journey across chats, mind maps, and study tasks.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <UsageCard
                title="Smart Summaries"
                count={isPro ? "Unlimited" : smartSummaries}
                total={isPro ? "∞" : "5"}
                icon={<Sparkles className="h-4 w-4 text-brand-indigo-text" />}
                iconTone="bg-brand-indigo-subtle border-brand-indigo-border"
                barColor="bg-primary"
                resetInfo={isPro ? "Unlimited access" : "Resets at 4:30 AM daily"}
              />
              <UsageCard
                title="Mind Maps"
                count={isPro ? "Unlimited" : monthlymindMaps}
                total={isPro ? "∞" : "5"}
                icon={<Network className="h-4 w-4 text-brand-teal-text" />}
                iconTone="bg-brand-teal-subtle border-brand-teal-border"
                barColor="bg-brand-teal"
                resetInfo={isPro ? "Unlimited access" : "Resets monthly"}
              />
              <UsageCard
                title="AI Blogs"
                count={isPro ? "Unlimited" : monthlyBlogs}
                total={isPro ? "∞" : "5"}
                icon={<BookOpen className="h-4 w-4 text-success" />}
                iconTone="bg-success-subtle border-success-border"
                barColor="bg-success"
                resetInfo={isPro ? "Unlimited access" : "Resets monthly"}
              />
            </div>

            {!isPro && (
              <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-brand-indigo-border bg-brand-indigo-subtle/70 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-brand-indigo-border bg-card text-brand-indigo-text">
                    <Crown className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground sm:text-base">Upgrade to Pro</h2>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Unlock unlimited smart summaries, mind maps, and study publishing.
                    </p>
                  </div>
                </div>
                <Button asChild size="sm" className="shrink-0 font-semibold">
                  <Link href="/pricing">Upgrade Now</Link>
                </Button>
              </div>
            )}
          </div>
        </motion.section>

        {/* Workspace Tools */}
        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Your Tools</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              title="AI Chat Assistant"
              description="Ask questions and generate concise or smart summaries from notes."
              icon={<MessageSquare className="h-5 w-5" />}
              href="/chat"
              accent="indigo"
            />
            <FeatureCard
              title="Mind Map Generator"
              description="Turn dense topics into interactive visual concept maps."
              icon={<Network className="h-5 w-5" />}
              href="/mindmap"
              accent="teal"
              limit={isPro ? "Unlimited" : `${monthlymindMaps}/5 remaining`}
            />
            <FeatureCard
              title="Todo List"
              description="Plan daily study priorities, deadlines, and revision schedules."
              icon={<CheckSquare className="h-5 w-5" />}
              href="/todos"
              accent="teal"
            />
            <FeatureCard
              title="AI Blogs"
              description="Write, publish, and browse study articles across the community."
              icon={<BookOpen className="h-5 w-5" />}
              href="/blog"
              accent="indigo"
              limit={isPro ? "Unlimited" : `${monthlyBlogs}/5 remaining`}
            />
          </div>
        </section>

        {/* Quick Access */}
        <section>
          <h2 className="mb-5 text-xl font-semibold tracking-tight text-foreground">Quick Access</h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <QuickAccessCard
              title="Recent Chats"
              icon={<MessageSquare className="h-4 w-4 text-brand-indigo-text" />}
              items={chats}
              viewAllLink="/chat"
              emptyText="No recent chats yet"
            />
            <QuickAccessCard
              title="Recent Mind Maps"
              icon={<Network className="h-4 w-4 text-brand-teal-text" />}
              items={mindMaps}
              viewAllLink="/mindmap"
              emptyText="No mind maps yet"
            />
            <QuickAccessCard
              title="Upcoming Tasks"
              icon={<Calendar className="h-4 w-4 text-success" />}
              items={todos}
              viewAllLink="/todos"
              emptyText="No tasks created yet"
            />
          </div>
        </section>
      </main>
    </div>
  )
}

interface UsageCardProps {
  title: string
  count: string | number
  total: string | number
  icon: React.ReactNode
  iconTone: string
  barColor: string
  resetInfo: string
}

function UsageCard({ title, count, total, icon, iconTone, barColor, resetInfo }: UsageCardProps) {
  const numericTotal = Number(total)
  const numericCount = Number(count)
  const hasNumericQuota = total !== "∞" && !Number.isNaN(numericTotal) && numericTotal > 0 && !Number.isNaN(numericCount)
  const percentage = hasNumericQuota ? Math.max(0, Math.min((numericCount / numericTotal) * 100, 100)) : 100

  return (
    <div className="rounded-xl border border-border bg-secondary/45 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${iconTone}`}>{icon}</div>
      </div>

      <div className="mb-2 flex items-baseline justify-between">
        <div className="text-2xl font-bold tracking-tight text-foreground">{count}</div>
        <div className="text-xs font-medium text-muted-foreground">of {total}</div>
      </div>

      <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${percentage}%` }} />
      </div>

      <div className="flex items-center text-xs text-muted-foreground">
        <Clock className="mr-1.5 h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{resetInfo}</span>
      </div>
    </div>
  )
}

interface FeatureCardProps {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  accent: "indigo" | "teal"
  limit?: string
}

function FeatureCard({ title, description, icon, href, accent, limit }: FeatureCardProps) {
  const accentStyles =
    accent === "indigo"
      ? {
          iconWrap: "bg-brand-indigo-subtle border-brand-indigo-border text-brand-indigo-text",
          cta: "text-brand-indigo-text",
        }
      : {
          iconWrap: "bg-brand-teal-subtle border-brand-teal-border text-brand-teal-text",
          cta: "text-brand-teal-text",
        }

  return (
    <Link
      href={href}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="h-full border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
        <CardContent className="flex h-full flex-col justify-between p-6">
          <div>
            <div
              className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-200 motion-safe:group-hover:scale-105 motion-reduce:transition-none ${accentStyles.iconWrap}`}
            >
              {icon}
            </div>
            <h3 className="mb-1.5 text-lg font-semibold text-foreground">{title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>

          <div className="mt-5 pt-3">
            {limit && <div className="mb-2 text-xs font-medium text-muted-foreground">{limit}</div>}
            <div className={`inline-flex items-center text-sm font-medium ${accentStyles.cta}`}>
              <span>Open tool</span>
              <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

interface QuickAccessCardProps {
  title: string
  icon: React.ReactNode
  items: QuickItem[]
  viewAllLink: string
  emptyText: string
}

function QuickAccessCard({ title, icon, items, viewAllLink, emptyText }: QuickAccessCardProps) {
  const recentItems = [...(items || [])].slice(-3).reverse()

  return (
    <Card className="border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
      <CardContent className="p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="font-semibold text-foreground">{title}</h3>
          </div>
          <Link
            href={viewAllLink}
            className="rounded-sm text-xs font-medium text-brand-indigo-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            View all
          </Link>
        </div>

        {recentItems.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          <div className="divide-y divide-border">
            {recentItems.map((item, idx) => (
              <div
                key={item._id || item.id || `${title}-${item.createdAt || "item"}-${idx}`}
                className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
              >
                <span className="truncate font-medium text-foreground">{item.title || "Untitled"}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{formatSafeDistance(item.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
