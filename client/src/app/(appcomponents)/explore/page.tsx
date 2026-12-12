"use client"

import type React from "react"
import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import axios from "axios"
import {
  ChevronDown,
  Clock,
  FileText,
  Filter,
  Grid3X3,
  Heart,
  List,
  MessageSquare,
  Search,
  SlidersHorizontal,
  TrendingUp,
  X,
} from "lucide-react"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { Badge } from "@/components/ui/badge"
import BlogCard from "@/components/ui/blog-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import UserInitial from "@/components/ui/user-initial"

interface Blog {
  _id: string
  title: string
  content: string
  image?: string
  authorName: string
  authorAvatar?: string
  dateOfPost: string
  category: string
  likes?: unknown[]
  comments?: unknown[]
  readTime?: string
  authorId?: string
}

const FALLBACK_CATEGORIES = [
  { name: "Technology", count: 0 },
  { name: "AI", count: 0 },
  { name: "Web Development", count: 0 },
  { name: "Database", count: 0 },
  { name: "Design", count: 0 },
  { name: "Career", count: 0 },
  { name: "Tutorial", count: 0 },
  { name: "News", count: 0 },
]

function normalizeCategoryKey(category: string): string {
  const lower = (category || "").trim().toLowerCase()
  if (lower === "webdev" || lower === "web development") return "web development"
  return lower
}

const PAGE_SIZE = 9

function ExploreContent() {
  const searchParams = useSearchParams()
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [isLoading, setIsLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [sortBy, setSortBy] = useState("newest")
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [allPosts, setAllPosts] = useState<Blog[]>([])
  const [uniqueCategories, setUniqueCategories] = useState<{ name: string; count: number }[]>([])

  const fetchAllBlogs = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await axios.get("https://studymate-ai-server.vercel.app/getAllBlogs")
      const blogs: Blog[] = Array.isArray(response.data?.blogs) ? response.data.blogs : []
      setAllPosts(blogs)

      const categoryMap = blogs.reduce((acc: Record<string, { label: string; count: number }>, blog: Blog) => {
        if (blog.category) {
          const key = normalizeCategoryKey(blog.category)
          if (!acc[key]) {
            acc[key] = { label: blog.category, count: 0 }
          }
          acc[key].count += 1
        }
        return acc
      }, {})

      setUniqueCategories(Object.values(categoryMap).map((entry) => ({ name: entry.label, count: entry.count })))
    } catch (error) {
      console.error("Error fetching blogs:", error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAllBlogs()
  }, [fetchAllBlogs])

  useEffect(() => {
    const category = searchParams.get("category")
    if (category) {
      setSelectedCategories([category])
    }
  }, [searchParams])

  const toggleCategory = (category: string) => {
    setVisibleCount(PAGE_SIZE)
    const key = normalizeCategoryKey(category)
    setSelectedCategories((prev) =>
      prev.some((c) => normalizeCategoryKey(c) === key)
        ? prev.filter((c) => normalizeCategoryKey(c) !== key)
        : [...prev, category],
    )
  }

  const setSingleCategory = (category: string) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedCategories([category])
  }

  const clearFilters = () => {
    setSelectedCategories([])
    setSortBy("newest")
    setSearchQuery("")
    setVisibleCount(PAGE_SIZE)
  }

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return allPosts
      .filter((post) => {
        if (query && !post.title?.toLowerCase().includes(query) && !post.content?.toLowerCase().includes(query)) {
          return false
        }
        if (selectedCategories.length > 0) {
          const postCatKey = normalizeCategoryKey(post.category || "")
          const matchesCat = selectedCategories.some((cat) => normalizeCategoryKey(cat) === postCatKey)
          if (!matchesCat) return false
        }
        return true
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "newest":
            return new Date(b.dateOfPost).getTime() - new Date(a.dateOfPost).getTime()
          case "oldest":
            return new Date(a.dateOfPost).getTime() - new Date(b.dateOfPost).getTime()
          case "popular":
            return (b.likes?.length || 0) - (a.likes?.length || 0)
          case "comments":
            return (b.comments?.length || 0) - (a.comments?.length || 0)
          default:
            return 0
        }
      })
  }, [allPosts, searchQuery, selectedCategories, sortBy])

  const displayedPosts = filteredPosts.slice(0, visibleCount)
  const categories = uniqueCategories.length > 0 ? uniqueCategories : FALLBACK_CATEGORIES

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Explore Community</h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Discover study notes, guides, and tutorials shared by the StudyMate AI community.
            </p>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full flex-col gap-2 sm:flex-row md:w-auto"
          >
            <div className="relative flex-1 sm:w-64 lg:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label="Search community posts"
                placeholder="Search posts..."
                className="w-full pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
          </form>
        </div>

        {(selectedCategories.length > 0 || sortBy !== "newest") && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {selectedCategories.map((category) => (
              <Badge
                key={category}
                className="flex items-center gap-1 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text"
              >
                <span>{category}</span>
                <button
                  type="button"
                  aria-label={`Remove ${category} filter`}
                  onClick={() => toggleCategory(category)}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {sortBy !== "newest" && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <span>Sort: {sortBy}</span>
                <button
                  type="button"
                  aria-label="Reset sort order"
                  onClick={() => setSortBy("newest")}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={clearFilters}>
              Clear all
            </Button>
          </div>
        )}

        {showFilters && (
          <Card className="mb-6 border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center text-base font-semibold text-foreground">
                  <SlidersHorizontal className="mr-2 h-4 w-4 text-brand-indigo-text" aria-hidden="true" />
                  Filter Posts
                </h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close filter drawer"
                  onClick={() => setShowFilters(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-foreground">Categories</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((category) => {
                      const active = selectedCategories.some(
                        (c) => normalizeCategoryKey(c) === normalizeCategoryKey(category.name),
                      )
                      return (
                        <Button
                          key={category.name}
                          type="button"
                          variant={active ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleCategory(category.name)}
                          className="h-9 justify-between px-3 text-xs"
                        >
                          <span className="truncate">{category.name}</span>
                          <span className="ml-2 text-xs opacity-75">{category.count}</span>
                        </Button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-foreground">Sort By</h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      { id: "newest", label: "Newest First", icon: Clock },
                      { id: "oldest", label: "Oldest First", icon: Clock },
                      { id: "popular", label: "Most Popular", icon: TrendingUp },
                      { id: "comments", label: "Most Discussed", icon: MessageSquare },
                    ].map((opt) => {
                      const Icon = opt.icon
                      const isActive = sortBy === opt.id
                      return (
                        <Button
                          key={opt.id}
                          type="button"
                          variant={isActive ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSortBy(opt.id)}
                          className="justify-start"
                        >
                          <Icon className="mr-2 h-4 w-4" />
                          {opt.label}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
                <Button type="button" onClick={() => setShowFilters(false)}>
                  Apply Filters
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Topic Strip */}
        <div className="hide-scrollbar mb-6 flex overflow-x-auto pb-2">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={selectedCategories.length === 0 ? "default" : "outline"}
              size="sm"
              className="whitespace-nowrap"
              onClick={() => {
                setSelectedCategories([])
                setVisibleCount(PAGE_SIZE)
              }}
            >
              All Topics
            </Button>
            {categories.slice(0, 7).map((category) => {
              const active = selectedCategories.some(
                (c) => normalizeCategoryKey(c) === normalizeCategoryKey(category.name),
              )
              return (
                <Button
                  key={category.name}
                  type="button"
                  variant={active ? "default" : "outline"}
                  size="sm"
                  className="whitespace-nowrap"
                  onClick={() => setSingleCategory(category.name)}
                >
                  {category.name}
                </Button>
              )
            })}
            {categories.length > 7 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" size="sm" className="whitespace-nowrap">
                    More
                    <ChevronDown className="ml-1 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {categories.slice(7).map((category) => (
                    <DropdownMenuItem key={category.name} onClick={() => setSingleCategory(category.name)}>
                      {category.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Result Count, Sort & Layout Switch */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            {isLoading ? "Loading posts..." : `Showing ${displayedPosts.length} of ${filteredPosts.length} posts`}
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                  {sortBy === "newest" && (
                    <>
                      <Clock className="mr-1.5 h-4 w-4" />
                      Newest
                    </>
                  )}
                  {sortBy === "oldest" && (
                    <>
                      <Clock className="mr-1.5 h-4 w-4" />
                      Oldest
                    </>
                  )}
                  {sortBy === "popular" && (
                    <>
                      <TrendingUp className="mr-1.5 h-4 w-4" />
                      Popular
                    </>
                  )}
                  {sortBy === "comments" && (
                    <>
                      <MessageSquare className="mr-1.5 h-4 w-4" />
                      Most Discussed
                    </>
                  )}
                  <ChevronDown className="ml-1.5 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setSortBy("newest")}>
                  <Clock className="mr-2 h-4 w-4" />
                  Newest First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("oldest")}>
                  <Clock className="mr-2 h-4 w-4" />
                  Oldest First
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setSortBy("popular")}>
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Most Popular
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("comments")}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Most Discussed
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex gap-1">
              <Button
                type="button"
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="h-4 w-4" />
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
        </div>

        {/* Feed Content */}
        {isLoading ? (
          <div className={viewMode === "grid" ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" : "space-y-4"}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className={viewMode === "grid" ? "h-80 rounded-xl" : "h-32 rounded-xl"} />
            ))}
          </div>
        ) : displayedPosts.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedPosts.map((post) => (
                <BlogCard key={post._id} blog={post} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {displayedPosts.map((post) => (
                <Link
                  key={post._id}
                  href={`/blog/${post._id}`}
                  className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Card className="border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow] duration-150 group-hover:border-primary/35 group-hover:shadow-sm motion-reduce:transition-none">
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg border border-border bg-secondary/45 sm:h-24 sm:w-32">
                          {post.image ? (
                            <Image src={post.image} alt={post.title} fill unoptimized className="object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-brand-indigo-subtle/60">
                              <FileText className="h-6 w-6 text-brand-indigo-text/60" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text text-xs">
                              {post.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{post.dateOfPost}</span>
                            {post.readTime && <span className="text-xs text-muted-foreground">{post.readTime}</span>}
                          </div>
                          <h2 className="mb-1 truncate text-lg font-semibold text-foreground transition-colors group-hover:text-brand-indigo-text motion-reduce:transition-none">
                            {post.title}
                          </h2>
                          <p className="line-clamp-2 text-sm text-muted-foreground">{post.content}</p>

                          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <UserInitial name={post.authorName} size="sm" className="h-5 w-5 text-[10px]" />
                              <span className="font-medium text-foreground">{post.authorName}</span>
                            </div>
                            <span className="inline-flex items-center gap-1" aria-label={`${post.likes?.length || 0} likes`}>
                              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                              {post.likes?.length || 0}
                            </span>
                            <span
                              className="inline-flex items-center gap-1"
                              aria-label={`${post.comments?.length || 0} comments`}
                            >
                              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                              {post.comments?.length || 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )
        ) : (
          <Card className="border-dashed border-border bg-card py-0">
            <CardContent className="px-6 py-14 text-center">
              <Search className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
              <h2 className="mb-1 text-lg font-semibold text-foreground">No posts found</h2>
              <p className="mb-6 text-sm text-muted-foreground">Try adjusting your search or filter criteria.</p>
              <Button type="button" onClick={clearFilters}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && visibleCount < filteredPosts.length && (
          <div className="mt-8 text-center">
            <Button
              type="button"
              variant="outline"
              className="px-8"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            >
              Load More ({filteredPosts.length - visibleCount} remaining)
            </Button>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  )
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ExploreContent />
    </Suspense>
  )
}
