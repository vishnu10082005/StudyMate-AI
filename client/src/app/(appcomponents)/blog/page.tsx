"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import axios from "axios"
import { FileText, Filter, Plus, Search } from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import BlogCard from "@/components/ui/blog-card"
import BlogFilter from "@/components/ui/blog-filter"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

interface UserBlog {
  _id?: string
  id?: string
  title: string
  content: string
  image?: string
  authorName: string
  authorAvatar?: string
  dateOfPost: string
  category: string
  authorId?: string
  likes?: unknown[]
}

const CATEGORY_ALIASES: Record<string, string[]> = {
  "web development": ["webdev", "web development"],
  technology: ["technology"],
  ai: ["ai"],
  database: ["database"],
  design: ["design"],
  career: ["career"],
  tutorial: ["tutorial"],
  news: ["news"],
}

export default function BlogPage() {
  const [showFilters, setShowFilters] = useState(false)
  const [blogs, setBlogs] = useState<UserBlog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>("")
  const [authReady, setAuthReady] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeFilters, setActiveFilters] = useState<{ categories: string[]; sortBy: string }>({
    categories: [],
    sortBy: "newest",
  })

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId")
    setUserId(storedUserId)
    setAuthReady(true)
  }, [])

  const getBlogs = useCallback(async () => {
    if (!userId) {
      setIsLoading(false)
      return
    }
    try {
      setIsLoading(true)
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${userId}/getBlogs`)
      setBlogs(Array.isArray(response.data.userBlogs) ? response.data.userBlogs : [])
    } catch (error) {
      console.error("Error fetching blogs:", error)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (authReady) {
      getBlogs()
    }
  }, [authReady, getBlogs])

  const filteredBlogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const matched = blogs.filter((blog) => {
      if (query) {
        const titleHit = (blog.title || "").toLowerCase().includes(query)
        const contentHit = (blog.content || "").toLowerCase().includes(query)
        if (!titleHit && !contentHit) return false
      }

      if (activeFilters.categories.length > 0) {
        const cat = (blog.category || "").toLowerCase()
        const catHit = activeFilters.categories.some((selected) => {
          const lower = selected.toLowerCase()
          const aliases = CATEGORY_ALIASES[lower] || [lower]
          return aliases.includes(cat)
        })
        if (!catHit) return false
      }

      return true
    })

    if (activeFilters.sortBy === "oldest") {
      return [...matched]
    }
    if (activeFilters.sortBy === "popular") {
      return [...matched].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))
    }
    return [...matched].reverse()
  }, [blogs, searchQuery, activeFilters])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Your Blog Posts</h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Write, review, and manage your study articles and notes.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label="Search blog posts"
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((prev) => !prev)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>

            <Button asChild className="font-semibold">
              <Link href="/blog/create">
                <Plus className="mr-2 h-4 w-4" />
                New Post
              </Link>
            </Button>
          </div>
        </div>

        {showFilters && (
          <BlogFilter
            onClose={() => setShowFilters(false)}
            onApply={(filters) => {
              setActiveFilters(filters)
              setShowFilters(false)
            }}
            onReset={() => setActiveFilters({ categories: [], sortBy: "newest" })}
          />
        )}

        {isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : filteredBlogs.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBlogs.map((blog, idx) => (
              <BlogCard key={blog._id || blog.id || `${blog.title}-${idx}`} blog={blog} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
            <h2 className="mb-1 text-lg font-semibold text-foreground">No posts found</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              {blogs.length > 0
                ? "Try adjusting your search or active filters."
                : "Write your first study blog post to build your personal knowledge archive."}
            </p>
            <Button asChild>
              <Link href="/blog/create">Create New Post</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
