"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import axios from "axios"
import {
  CheckSquare,
  Edit,
  FileText,
  Grid3X3,
  LayoutDashboard,
  List,
  LogOut,
  Map,
  MessageSquare,
} from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Badge } from "@/components/ui/badge"
import BlogCard from "@/components/ui/blog-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import EditProfileModal, { type UserType } from "@/components/ui/edit-profile-model"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import UserAvatar from "@/components/ui/useAvatar"

function formatCount(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
  return String(value)
}

export default function ProfilePage() {
  const router = useRouter()
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [userId, setUserId] = useState<string | null>("")
  const [user, setUser] = useState<UserType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [likes, setLikes] = useState(0)

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId")
    setUserId(storedUserId)
    if (!storedUserId) {
      setIsLoading(false)
    }
  }, [])

  const fetchUser = useCallback(async () => {
    if (!userId) return
    try {
      setIsLoading(true)
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${userId}/getUser`)
      const fetchedUser = response.data?.user as UserType | undefined
      if (fetchedUser) {
        setUser(fetchedUser)
        const totalLikes = Array.isArray(fetchedUser.likes)
          ? fetchedUser.likes.reduce((total: number, like) => total + (Array.isArray(like) ? like.length : 1), 0)
          : 0
        setLikes(totalLikes)
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (userId) {
      fetchUser()
    }
  }, [userId, fetchUser])

  const handleProfileUpdate = (updatedUser: UserType) => {
    setUser(updatedUser)
    fetchUser()
  }

  const handleLogout = () => {
    localStorage.removeItem("isLogin")
    localStorage.removeItem("userId")
    document.cookie = "isLogin=; path=/; max-age=0"
    router.push("/")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <Skeleton className="h-56 w-full rounded-none" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="-mt-16 mb-8 flex flex-col gap-5 md:flex-row md:items-end">
            <Skeleton className="h-32 w-32 rounded-full border-4 border-background" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-12 w-full max-w-xl" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  const postCount = user?.userBlogs?.length || 0
  const followerCount = user?.followers?.length || 0
  const followingCount = user?.following?.length || 0

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader
        userName={user?.userName}
        userAvatar={user?.avatar}
        isPro={user?.isPro}
        onLogout={handleLogout}
      />

      {/* Profile Banner */}
      <div className="relative h-52 w-full overflow-hidden border-b border-border bg-gradient-to-br from-brand-indigo-subtle via-secondary to-brand-teal-subtle sm:h-64">
        {user?.coverImage && (
          <Image src={user.coverImage} alt="Profile cover" fill unoptimized className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/85" />
      </div>

      <main className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        {/* Identity Header */}
        <div className="mb-8 flex flex-col items-start gap-6 md:flex-row md:items-end">
          <UserAvatar
            user={user || {}}
            size="xl"
            className="border-4 border-background shadow-[0_6px_20px_rgba(24,24,27,0.08)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
          />

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {user?.name || user?.userName || "Profile"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              @{user?.userName || "user"} {user?.joinDate ? `· ${user.joinDate}` : ""}
            </p>
            {user?.bio && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-body sm:text-base">{user.bio}</p>}

            <div className="mt-4 flex flex-wrap gap-6 text-sm">
              <div>
                <span className="font-bold text-foreground">{formatCount(postCount)}</span>
                <span className="ml-1.5 text-muted-foreground">Posts</span>
              </div>
              <div>
                <span className="font-bold text-foreground">{formatCount(followerCount)}</span>
                <span className="ml-1.5 text-muted-foreground">Followers</span>
              </div>
              <div>
                <span className="font-bold text-foreground">{formatCount(followingCount)}</span>
                <span className="ml-1.5 text-muted-foreground">Following</span>
              </div>
              <div>
                <span className="font-bold text-foreground">{formatCount(likes)}</span>
                <span className="ml-1.5 text-muted-foreground">Likes</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="border-destructive-border bg-destructive-subtle/60 text-destructive-text hover:bg-destructive-subtle hover:text-destructive-text"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </Button>
          </div>
        </div>

        {/* Workspace Quick Links */}
        <Card className="mb-8 border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
          <CardContent className="p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  href: "/chat",
                  title: "Previous Chats",
                  subtitle: "View your AI history",
                  icon: MessageSquare,
                  tone: "border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text",
                },
                {
                  href: "/mindmap",
                  title: "Mind Maps",
                  subtitle: "Open visual study maps",
                  icon: Map,
                  tone: "border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text",
                },
                {
                  href: "/todos",
                  title: "Todo Lists",
                  subtitle: "Manage study tasks",
                  icon: CheckSquare,
                  tone: "border-brand-teal-border bg-brand-teal-subtle text-brand-teal-text",
                },
                {
                  href: "/blog",
                  title: "My Blogs",
                  subtitle: "Manage published articles",
                  icon: FileText,
                  tone: "border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text",
                },
              ].map((shortcut) => {
                const Icon = shortcut.icon
                return (
                  <Link
                    key={shortcut.href}
                    href={shortcut.href}
                    className="group flex items-center gap-3.5 rounded-xl border border-border bg-secondary/40 p-4 transition-[border-color,background-color,box-shadow,transform] duration-150 hover:border-primary/35 hover:bg-card hover:shadow-xs motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${shortcut.tone}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{shortcut.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{shortcut.subtitle}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <Tabs defaultValue="posts">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <TabsList className="bg-secondary p-1">
              <TabsTrigger value="posts">Posts</TabsTrigger>
              <TabsTrigger value="liked">Liked</TabsTrigger>
              <TabsTrigger value="Saved Posts">Saved Posts</TabsTrigger>
            </TabsList>

            <div className="flex gap-1.5">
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

          <TabsContent value="posts">
            {user?.userBlogs && user.userBlogs.length > 0 ? (
              viewMode === "grid" ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {user.userBlogs.map((blog, idx) => (
                    <BlogCard key={blog._id || blog.id || idx} blog={blog} />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {user.userBlogs.map((blog, idx) => {
                    const postId = blog._id || blog.id || ""
                    return (
                      <Link
                        key={postId || idx}
                        href={`/blog/${postId}`}
                        className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Card className="border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow] duration-150 group-hover:border-primary/35 group-hover:shadow-sm motion-reduce:transition-none">
                          <CardContent className="p-4 sm:p-5">
                            <div className="flex flex-col gap-4 sm:flex-row">
                              <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-lg border border-border bg-secondary/45 sm:h-24 sm:w-28">
                                {blog.image ? (
                                  <Image src={blog.image} alt={blog.title} fill unoptimized className="object-cover" />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-brand-indigo-subtle/60">
                                    <FileText className="h-6 w-6 text-brand-indigo-text/60" aria-hidden="true" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                                  <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text text-xs">
                                    {blog.category}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">{blog.dateOfPost}</span>
                                </div>
                                <h2 className="mb-1 truncate text-lg font-semibold text-foreground transition-colors group-hover:text-brand-indigo-text motion-reduce:transition-none">
                                  {blog.title}
                                </h2>
                                <p className="line-clamp-2 text-sm text-muted-foreground">{blog.content}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    )
                  })}
                </div>
              )
            ) : (
              <Card className="border-dashed border-border bg-card py-0">
                <CardContent className="px-6 py-12 text-center">
                  <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                  <h2 className="mb-1 text-lg font-semibold text-foreground">No posts yet</h2>
                  <p className="mb-6 text-sm text-muted-foreground">Write your first study blog post to share here.</p>
                  <Button asChild>
                    <Link href="/blog/create">Create New Post</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="liked">
            <Card className="border-dashed border-border bg-card py-0">
              <CardContent className="px-6 py-12 text-center">
                <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                <h2 className="mb-1 text-lg font-semibold text-foreground">No liked posts yet</h2>
                <p className="mb-6 text-sm text-muted-foreground">Like community articles to access them quickly.</p>
                <Button asChild>
                  <Link href="/explore">Browse Explore</Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="Saved Posts">
            <Card className="border-dashed border-border bg-card py-0">
              <CardContent className="px-6 py-12 text-center">
                <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                <h2 className="mb-1 text-lg font-semibold text-foreground">No saved posts yet</h2>
                <p className="mb-6 text-sm text-muted-foreground">Bookmark articles while reading to organize your shelf.</p>
                <Button asChild>
                  <Link href="/explore">Browse Explore</Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          userData={user || {}}
          onProfileUpdate={handleProfileUpdate}
        />
      </main>
    </div>
  )
}
