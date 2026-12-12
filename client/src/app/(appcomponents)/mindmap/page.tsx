"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { format } from "date-fns"
import { motion } from "motion/react"
import { BrainCircuit, Calendar, ChevronRight, Clock, Crown, Grid, List, Search, Sparkles, Tag } from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MultiStepLoader as Loader } from "@/components/ui/multi-step-loader"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

interface MindMapDataPayload {
  nodes?: unknown[]
  edges?: unknown[]
}

interface MindMap {
  _id: string
  title: string
  mindMaps: MindMapDataPayload
  createdAt: string
}

interface UserType {
  _id?: string
  name?: string
  userName?: string
  avatar?: string
  monthlymindMaps: number
  isPro: boolean
}

const LOADING_STATES = [
  { text: "Analyzing your topic..." },
  { text: "Identifying key concepts..." },
  { text: "Mapping relationships..." },
  { text: "Structuring the hierarchy..." },
  { text: "Organizing visual layout..." },
  { text: "Finalizing your mind map..." },
]

const ACCENT_STRIPE_COLORS = ["bg-primary", "bg-brand-teal", "bg-chart-3"]

function getAccentBarClass(title: string): string {
  const sum = title.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return ACCENT_STRIPE_COLORS[sum % ACCENT_STRIPE_COLORS.length]
}

function formatDate(dateString: string): string {
  try {
    return format(new Date(dateString), "MMM d, yyyy")
  } catch {
    return "Unknown date"
  }
}

function getNodeCount(mindMapData?: MindMapDataPayload): number {
  return Array.isArray(mindMapData?.nodes) ? mindMapData.nodes.length : 0
}

function getEdgeCount(mindMapData?: MindMapDataPayload): number {
  return Array.isArray(mindMapData?.edges) ? mindMapData.edges.length : 0
}

export default function MindMapGenerator() {
  const [content, setContent] = useState("")
  const [title, setTitle] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [mindMaps, setMindMaps] = useState<MindMap[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUserLoading, setIsUserLoading] = useState(true)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [userId, setUserId] = useState<string | null>("")
  const [user, setUser] = useState<UserType | null>(null)
  const router = useRouter()
  const { toast } = useToast()
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId")
    setUserId(storedUserId)
    if (!storedUserId) {
      setIsUserLoading(false)
    }
  }, [])

  const fetchUser = useCallback(async () => {
    if (!userId) return
    try {
      setIsUserLoading(true)
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${userId}/getUser`)
      setUser(response.data.user)
    } catch (err) {
      console.error("Error fetching user data:", err)
    } finally {
      setIsUserLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (userId) {
      fetchUser()
    }
  }, [userId, fetchUser])

  useEffect(() => {
    const fetchMindMaps = async () => {
      try {
        setIsLoading(true)
        const storedId = localStorage.getItem("userId")
        if (!storedId) {
          setIsLoading(false)
          return
        }

        const response = await axios.get(`https://studymate-ai-server.vercel.app/${storedId}/getAllMindMaps`)
        if (response.data && Array.isArray(response.data.allMindMaps)) {
          setMindMaps(response.data.allMindMaps)
        }
      } catch (err) {
        console.error("Error fetching mind maps:", err)
        toast({
          title: "Could not load mind maps",
          description: "Please try refreshing the page.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchMindMaps()
  }, [toast])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) {
      setError("Please enter a topic for your mind map")
      return
    }
    setError("")
    setLoading(true)

    try {
      const activeUserId = localStorage.getItem("userId")
      if (!activeUserId) {
        throw new Error("User ID not found. Please log in again.")
      }

      const response = await axios.post(`https://studymate-ai-server.vercel.app/${activeUserId}/mindMap`, {
        content,
        title: title.trim() || content.trim(),
      })

      toast({
        title: "MindMap Generated",
        description: "Opening your visual mind map...",
        variant: "success",
      })

      const currentMindMap = response.data.currentMindMap as MindMap | undefined
      if (currentMindMap) {
        localStorage.setItem("mindMapData", JSON.stringify(currentMindMap))
        setMindMaps((prev) => [currentMindMap, ...prev])
        router.push(`/mindmap/output/${currentMindMap._id}`)
      }
    } catch (err) {
      console.error("Error generating mind map:", err)
      setError(err instanceof Error ? err.message : "Something went wrong")
      localStorage.setItem("mindMapData", "")
      toast({
        title: "Generation failed",
        description: "Unable to generate mind map right now. Please try again shortly.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredMindMaps = mindMaps.filter((mindMap) => {
    const searchLower = searchQuery.toLowerCase()
    return (mindMap.title || "").toLowerCase().includes(searchLower)
  })

  const recentMindMaps = [...filteredMindMaps].slice(-5).reverse()
  const outOfFreeQuota = !isUserLoading && user && !user.isPro && (user.monthlymindMaps ?? 0) <= 0

  const openMindMap = (mindMap: MindMap) => {
    localStorage.setItem("mindMapData", JSON.stringify(mindMap))
    router.push(`/mindmap/output/${mindMap._id}`)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader userName={user?.userName} userAvatar={user?.avatar} isPro={user?.isPro} />
      <Loader loadingStates={LOADING_STATES} loading={loading} duration={2000} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row">
          {/* Generator Sidebar Card */}
          <div className="md:w-1/3">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="md:sticky md:top-24"
            >
              <Card className="border-border bg-card shadow-[0_4px_20px_rgba(24,24,27,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                <CardHeader className="space-y-2 text-center">
                  <div className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-xl border border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                    <BrainCircuit className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
                    Mind Map Generator
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    Turn any concept or study chapter into an organized visual diagram.
                  </CardDescription>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="content" className="text-sm font-medium text-foreground">
                        Topic
                      </Label>
                      <Textarea
                        id="content"
                        placeholder="e.g., Operating Systems Scheduling, Cellular Respiration, React Hooks"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="title" className="text-sm font-medium text-foreground">
                        Title (optional)
                      </Label>
                      <Input
                        id="title"
                        placeholder="Custom label for your saved map"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                    {error && (
                      <p role="alert" className="text-sm font-medium text-destructive-text">
                        {error}
                      </p>
                    )}
                  </CardContent>

                  <CardFooter className="pt-2">
                    {outOfFreeQuota ? (
                      <Button
                        type="button"
                        className="w-full font-semibold"
                        onClick={() => router.push("/pricing")}
                      >
                        <Crown className="mr-2 h-4 w-4" />
                        Monthly Limit Reached — Upgrade to Pro
                      </Button>
                    ) : (
                      <Button type="submit" className="w-full font-semibold" disabled={loading || isUserLoading}>
                        <Sparkles className="mr-2 h-4 w-4" />
                        {loading ? "Generating..." : "Generate Mind Map"}
                      </Button>
                    )}
                  </CardFooter>
                </form>
              </Card>
            </motion.div>
          </div>

          {/* Mind Map Library */}
          <div className="md:w-2/3">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Your Mind Maps</h1>
              <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                Browse, revisit, and export your generated visual study maps.
              </p>
            </div>

            <div className="mb-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  placeholder="Search mind maps..."
                  aria-label="Search mind maps"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={viewMode === "grid" ? "default" : "outline"}
                  size="icon"
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  onClick={() => setViewMode("grid")}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant={viewMode === "list" ? "default" : "outline"}
                  size="icon"
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Tabs defaultValue="all" className="mb-6">
              <TabsList className="bg-secondary p-1">
                <TabsTrigger value="all">All Mind Maps</TabsTrigger>
                <TabsTrigger value="recent">Recent</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4">
                {isLoading ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-48 rounded-xl" />
                    ))}
                  </div>
                ) : filteredMindMaps.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
                    <BrainCircuit className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                    <h2 className="mb-1 text-lg font-semibold text-foreground">No mind maps found</h2>
                    <p className="text-sm text-muted-foreground">
                      {searchQuery ? "No mind maps match your search query." : "Generate your first mind map to get started."}
                    </p>
                  </div>
                ) : viewMode === "grid" ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredMindMaps.map((mindMap) => (
                      <MindMapCard key={mindMap._id} mindMap={mindMap} onOpen={openMindMap} />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredMindMaps.map((mindMap) => (
                      <MindMapListItem key={mindMap._id} mindMap={mindMap} onOpen={openMindMap} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="recent" className="mt-4">
                {isLoading ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-48 rounded-xl" />
                    ))}
                  </div>
                ) : recentMindMaps.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
                    <Clock className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                    <h2 className="mb-1 text-lg font-semibold text-foreground">No recent mind maps</h2>
                    <p className="text-sm text-muted-foreground">Generated mind maps will appear here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {recentMindMaps.map((mindMap) => (
                      <MindMapCard key={mindMap._id} mindMap={mindMap} onOpen={openMindMap} />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  )
}

function MindMapCard({ mindMap, onOpen }: { mindMap: MindMap; onOpen: (map: MindMap) => void }) {
  const accentBar = getAccentBarClass(mindMap.title || "")
  const formattedDate = formatDate(mindMap.createdAt)
  const nodeCount = getNodeCount(mindMap.mindMaps)
  const edgeCount = getEdgeCount(mindMap.mindMaps)

  return (
    <Card className="group h-full overflow-hidden border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      <div className={`h-1.5 w-full ${accentBar}`} />
      <CardContent className="flex h-full flex-col justify-between p-5">
        <div>
          <h3 className="mb-2 line-clamp-1 text-lg font-semibold text-foreground">{mindMap.title}</h3>

          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {formattedDate}
            </span>
            <span className="inline-flex items-center gap-1">
              <Tag className="h-3 w-3" aria-hidden="true" />
              {nodeCount} nodes
            </span>
            <span className="inline-flex items-center gap-1">
              <Tag className="h-3 w-3" aria-hidden="true" />
              {edgeCount} edges
            </span>
          </div>

          {/* Subtle CSS dot-grid preview well */}
          <div className="relative mb-4 h-24 w-full overflow-hidden rounded-lg border border-border bg-secondary/45 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:14px_14px]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-brand-indigo-text shadow-xs">
                <BrainCircuit className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => onOpen(mindMap)}>
          View Mind Map
          <ChevronRight className="ml-1.5 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  )
}

function MindMapListItem({ mindMap, onOpen }: { mindMap: MindMap; onOpen: (map: MindMap) => void }) {
  const accentBar = getAccentBarClass(mindMap.title || "")
  const formattedDate = formatDate(mindMap.createdAt)
  const nodeCount = getNodeCount(mindMap.mindMaps)

  return (
    <button
      type="button"
      onClick={() => onOpen(mindMap)}
      className="group block w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="overflow-hidden border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow,transform] duration-150 group-hover:border-primary/35 group-hover:shadow-sm motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none">
        <div className="flex items-center p-4">
          <div className={`mr-4 w-1 self-stretch rounded-full ${accentBar}`} />

          <div className="min-w-0 flex-1">
            <h3 className="mb-1 truncate text-base font-semibold text-foreground">{mindMap.title}</h3>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {formattedDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Tag className="h-3 w-3" aria-hidden="true" />
                {nodeCount} nodes
              </span>
            </div>
          </div>

          <ChevronRight
            className="ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:text-brand-indigo-text motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </div>
      </Card>
    </button>
  )
}
