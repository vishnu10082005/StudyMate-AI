"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import axios from "axios"
import {
  FileText,
  Flag,
  Grid3X3,
  Heart,
  List,
  Loader2,
  MessageSquare,
  Share2,
  User,
  Users,
} from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Badge } from "@/components/ui/badge"
import BlogCard from "@/components/ui/blog-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/use-toast"
import UserAvatar from "@/components/ui/useAvatar"

interface Blog {
  _id: string
  id?: string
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
  authorId: string
}

interface UserProfile {
  _id: string
  name?: string
  userName: string
  email?: string
  bio?: string
  avatar?: string
  coverImage?: string
  joinDate?: string
  registeredAt?: Date
  userBlogs?: Blog[]
  followers?: string[]
  following?: string[]
  likes?: string[]
}

export default function UserProfilePage() {
  const router = useRouter()
  const params = useParams<{ username: string }>()
  const username = params.username as string
  const { toast } = useToast()
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [isFollowing, setIsFollowing] = useState(false)
  const [isLoadingFollow, setIsLoadingFollow] = useState(false)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [profileUser, setProfileUser] = useState<UserProfile | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    setCurrentUserId(localStorage.getItem("userId"))
  }, [])

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!username) return

      setLoadingProfile(true)
      try {
        const response = await axios.get(`https://studymate-ai-server.vercel.app/${username}/viewProfile`)

        if (response.data && response.data.user) {
          const userData = response.data.user as UserProfile

          if (currentUserId && Array.isArray(userData.followers)) {
            setIsFollowing(userData.followers.includes(currentUserId))
          }

          setProfileUser(userData)

          if (Array.isArray(userData.userBlogs)) {
            setBlogs(
              userData.userBlogs.map((blog) => ({
                ...blog,
                authorName: userData.name || userData.userName,
                authorAvatar: userData.avatar,
              })),
            )
          }
        }
      } catch (error) {
        console.error("Error fetching user profile:", error)
        toast({
          title: "Error",
          description: "Failed to load user profile. Please try again later.",
          variant: "destructive",
        })
      } finally {
        setLoadingProfile(false)
      }
    }

    if (username) {
      fetchUserProfile()
    }
  }, [username, currentUserId, toast])

  const handleFollowToggle = async () => {
    if (!currentUserId || !profileUser?._id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to follow users.",
        variant: "destructive",
      })
      return
    }

    setIsLoadingFollow(true)
    try {
      const endpoint = isFollowing ? "unfollow" : "follow"
      const response = await axios.put(`https://studymate-ai-server.vercel.app/${profileUser._id}/${endpoint}`, {
        followerId: currentUserId,
      })

      if (response.data.success) {
        setIsFollowing(!isFollowing)

        if (profileUser.followers) {
          const updatedFollowers = isFollowing
            ? profileUser.followers.filter((id) => id !== currentUserId)
            : [...profileUser.followers, currentUserId]

          setProfileUser({
            ...profileUser,
            followers: updatedFollowers,
          })
        }

        toast({
          title: isFollowing ? "Unfollowed" : "Following",
          description: isFollowing
            ? `You have unfollowed ${profileUser.name || profileUser.userName}`
            : `You are now following ${profileUser.name || profileUser.userName}`,
        })
      }
    } catch (error) {
      console.error("Error following/unfollowing user:", error)
      toast({
        title: "Error",
        description: "Failed to update follow status. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoadingFollow(false)
    }
  }

  const handleShareProfile = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast({
        title: "Link Copied",
        description: "Profile link copied to clipboard.",
      })
    } catch {
      toast({
        title: "Copy Failed",
        description: "Unable to copy the URL automatically.",
        variant: "destructive",
      })
    }
  }

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <Skeleton className="h-56 w-full rounded-none" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="-mt-16 mb-8 flex flex-col gap-6 md:flex-row md:items-end">
            <Skeleton className="h-32 w-32 rounded-full border-4 border-background" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-14 w-full max-w-xl" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <main className="flex items-center justify-center px-4 py-20">
          <Card className="max-w-md border-border bg-card shadow-sm">
            <CardContent className="p-8 text-center">
              <User className="mx-auto mb-4 h-12 w-12 text-muted-foreground" aria-hidden="true" />
              <h1 className="mb-2 text-2xl font-bold text-foreground">User Not Found</h1>
              <p className="mb-6 text-sm text-muted-foreground">
                The user you&apos;re looking for doesn&apos;t exist or could not be loaded.
              </p>
              <Button type="button" onClick={() => router.push("/")}>
                Return Home
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  const stats = {
    posts: profileUser.userBlogs?.length || 0,
    followers: profileUser.followers?.length || 0,
    following: profileUser.following?.length || 0,
    likes: profileUser.likes?.length || 0,
  }

  const formatStat = (num: number) => (num >= 1000 ? `${(num / 1000).toFixed(1)}K` : num.toString())

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />

      {/* Cover Banner */}
      <div className="relative h-52 w-full overflow-hidden border-b border-border bg-gradient-to-br from-brand-indigo-subtle via-secondary to-brand-teal-subtle sm:h-64">
        {profileUser.coverImage && (
          <Image src={profileUser.coverImage} alt="Profile cover" fill unoptimized className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/85" />
      </div>

      <main className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-start gap-6 md:flex-row md:items-end">
          <UserAvatar
            user={profileUser}
            size="xl"
            className="border-4 border-background shadow-[0_6px_20px_rgba(24,24,27,0.08)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
          />

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {profileUser.name || profileUser.userName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              @{profileUser.userName} · {profileUser.joinDate || "Member"}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-body sm:text-base">
              {profileUser.bio || "No bio available"}
            </p>

            <div className="mt-4 flex flex-wrap gap-6 text-sm">
              <div>
                <span className="font-bold text-foreground">{formatStat(stats.posts)}</span>
                <span className="ml-1.5 text-muted-foreground">Posts</span>
              </div>
              <div>
                <span className="font-bold text-foreground">{formatStat(stats.followers)}</span>
                <span className="ml-1.5 text-muted-foreground">Followers</span>
              </div>
              <div>
                <span className="font-bold text-foreground">{formatStat(stats.following)}</span>
                <span className="ml-1.5 text-muted-foreground">Following</span>
              </div>
              <div>
                <span className="font-bold text-foreground">{formatStat(stats.likes)}</span>
                <span className="ml-1.5 text-muted-foreground">Likes</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {currentUserId && currentUserId !== profileUser._id && (
              <>
                <Button
                  type="button"
                  variant={isFollowing ? "outline" : "default"}
                  onClick={handleFollowToggle}
                  disabled={isLoadingFollow}
                >
                  {isLoadingFollow ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />
                      Processing
                    </>
                  ) : isFollowing ? (
                    <>
                      <Users className="mr-2 h-4 w-4" />
                      Following
                    </>
                  ) : (
                    <>
                      <User className="mr-2 h-4 w-4" />
                      Follow
                    </>
                  )}
                </Button>

                <Button type="button" variant="outline" disabled title="Direct messaging coming soon">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Message
                </Button>
              </>
            )}

            <Button type="button" variant="outline" size="icon" aria-label="Share profile" onClick={handleShareProfile}>
              <Share2 className="h-4 w-4" />
            </Button>

            {currentUserId && currentUserId !== profileUser._id && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Report user"
                onClick={() => {
                  toast({
                    title: "Report User",
                    description: "Report functionality will be implemented soon.",
                  })
                }}
              >
                <Flag className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="posts">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <TabsList className="bg-secondary p-1">
              <TabsTrigger value="posts">Posts</TabsTrigger>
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
            {blogs.length > 0 ? (
              viewMode === "grid" ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {blogs.map((blog) => (
                    <BlogCard key={blog._id || blog.id} blog={blog} />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {blogs.map((blog) => {
                    const postId = blog._id || blog.id || ""
                    return (
                      <Link
                        key={postId}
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
                                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                                  <span
                                    className="inline-flex items-center gap-1"
                                    aria-label={`${blog.likes?.length || 0} likes`}
                                  >
                                    <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                                    {blog.likes?.length || 0}
                                  </span>
                                  <span
                                    className="inline-flex items-center gap-1"
                                    aria-label={`${blog.comments?.length || 0} comments`}
                                  >
                                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                                    {blog.comments?.length || 0}
                                  </span>
                                </div>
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
                  <p className="text-sm text-muted-foreground">
                    {profileUser.name || profileUser.userName} hasn&apos;t published any posts yet.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
