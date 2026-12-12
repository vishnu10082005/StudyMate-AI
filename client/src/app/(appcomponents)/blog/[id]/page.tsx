"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import axios from "axios"
import { formatDistanceToNow } from "date-fns"
import { ArrowLeft, Bookmark, Calendar, Heart, Loader2, MessageSquare, Share2, Tag, User, Users } from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import UserAvatar from "@/components/ui/useAvatar"
import { useToast } from "@/components/ui/use-toast"

interface Blog {
  _id?: string
  id?: string
  title: string
  content: string
  image?: string
  authorName: string
  authorId: string
  authorImage?: string
  dateOfPost: string
  category: string
  likes: string[]
  comments: Comment[]
  readTime: string
  authorBio?: string
}

interface UserType {
  _id?: string
  name?: string
  userName?: string
  bio?: string
  avatar?: string
  followers?: string[]
  likes?: string[]
}

interface Comment {
  _id?: string
  commenterId: string
  content: string
  createdAt: string
  commenterUserName?: string
  commenterAvatar?: string
}

export default function BlogPostPage() {
  const router = useRouter()
  const [liked, setLiked] = useState(false)
  const [bookmarked, setBookmarked] = useState(false)
  const [userName, setUserName] = useState("")
  const [author, setAuthor] = useState<UserType | null>(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [isLoadingFollow, setIsLoadingFollow] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isCurrentUserAuthor, setIsCurrentUserAuthor] = useState(false)
  const [commentContent, setCommentContent] = useState("")
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [user, setUser] = useState<UserType>({})
  const [blog, setBlog] = useState<Blog | null>(null)

  const { id } = useParams<{ id: string }>()
  const { toast } = useToast()

  useEffect(() => {
    setCurrentUserId(localStorage.getItem("userId"))
  }, [])

  const fetchAuthor = useCallback(async () => {
    if (!userName) return
    try {
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${userName}/viewProfile`)
      const authorData = response.data.user
      setAuthor(authorData)

      if (currentUserId && authorData?._id) {
        setIsCurrentUserAuthor(currentUserId === authorData._id)
      }

      if (currentUserId && Array.isArray(authorData?.followers)) {
        setIsFollowing(authorData.followers.includes(currentUserId))
      }
    } catch (error) {
      console.error("Error fetching author:", error)
    }
  }, [userName, currentUserId])

  useEffect(() => {
    if (userName) {
      fetchAuthor()
    }
  }, [userName, fetchAuthor])

  const fetchUser = useCallback(async () => {
    if (!currentUserId) return
    try {
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${currentUserId}/getUser`)
      if (response.data.user) {
        setUser(response.data.user)
      }
    } catch (error) {
      console.error("Error fetching user:", error)
    }
  }, [currentUserId])

  useEffect(() => {
    if (currentUserId) {
      fetchUser()
    }
  }, [currentUserId, fetchUser])

  const fetchSingleBlog = useCallback(async () => {
    if (!id) return
    try {
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${id}/getSingleBlog`)
      const blogData = response.data.blogs
      setBlog(blogData)
      setUserName(blogData.authorName)

      if (currentUserId && Array.isArray(blogData?.likes)) {
        setLiked(blogData.likes.includes(currentUserId))
      }
    } catch (error) {
      console.error("Error fetching blog:", error)
    }
  }, [id, currentUserId])

  useEffect(() => {
    if (id) {
      fetchSingleBlog()
    }
  }, [id, fetchSingleBlog])

  const handleFollowToggle = async () => {
    if (!currentUserId || !author?._id) {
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
      const response = await axios.post(`https://studymate-ai-server.vercel.app/users/${author._id}/${endpoint}`, {
        followerId: currentUserId,
      })

      if (response.data.success) {
        setIsFollowing(!isFollowing)
        toast({
          title: isFollowing ? "Unfollowed" : "Following",
          description: isFollowing
            ? `You have unfollowed ${author.name || author.userName}`
            : `You are now following ${author.name || author.userName}`,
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

  const handleLikeToggle = async () => {
    if (!currentUserId || !blog?._id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to like posts.",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await axios.put(`https://studymate-ai-server.vercel.app/${blog._id}/toggle-like`, {
        likerId: currentUserId,
      })

      if (response.data.success) {
        toast({
          title: response.data.isLiked ? "Liked" : "Removed like",
          description: response.data.isLiked ? "Thanks for appreciating this post!" : "Like removed.",
          variant: response.data.isLiked ? "success" : "default",
        })
        setLiked(!liked)
        setBlog((prevBlog) => {
          if (!prevBlog) return null
          const existingLikes = Array.isArray(prevBlog.likes) ? prevBlog.likes : []
          const updatedLikes = liked
            ? existingLikes.filter((entry) => entry !== currentUserId)
            : [...existingLikes, currentUserId]
          return { ...prevBlog, likes: updatedLikes }
        })
      }
    } catch (error) {
      console.error("Error liking/unliking post:", error)
      toast({
        title: "Error",
        description: "Failed to update like status. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleAddComment = async () => {
    if (!currentUserId || !blog?._id || !commentContent.trim()) {
      toast({
        title: "Cannot Add Comment",
        description: currentUserId ? "Please enter a comment." : "Please log in to comment.",
        variant: "destructive",
      })
      return
    }

    setIsSubmittingComment(true)
    try {
      const response = await axios.put(`https://studymate-ai-server.vercel.app/${blog.authorId}/add-comment/${blog._id}`, {
        commenterId: currentUserId,
        content: commentContent,
      })

      if (response.data.success) {
        setCommentContent("")
        await fetchSingleBlog()
        toast({
          title: "Comment Added",
          description: "Your comment has been published.",
          variant: "success",
        })
      }
    } catch (error) {
      console.error("Error adding comment:", error)
      toast({
        title: "Error",
        description: "Failed to add comment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast({
        title: "Link Copied",
        description: "Post link copied to clipboard.",
      })
    } catch {
      toast({
        title: "Copy Failed",
        description: "Unable to copy the URL automatically.",
        variant: "destructive",
      })
    }
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <Skeleton className="mb-6 h-8 w-36" />
          <Skeleton className="mb-4 h-10 w-5/6" />
          <Skeleton className="mb-8 h-6 w-48" />
          <Skeleton className="mb-8 h-72 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </main>
      </div>
    )
  }

  const paragraphs = (blog.content || "").split("\n\n").filter(Boolean)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <Button type="button" variant="ghost" className="mb-6 text-muted-foreground" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to blogs
        </Button>

        <article>
          <header className="mb-8">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
                <Tag className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                {blog.category}
              </Badge>
              <span className="inline-flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {blog.dateOfPost}
              </span>
              {blog.readTime && <span className="text-sm text-muted-foreground">{blog.readTime}</span>}
            </div>

            <h1 className="mb-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{blog.title}</h1>

            <div className="flex items-center gap-3">
              <UserAvatar user={author || { name: blog.authorName, avatar: blog.authorImage }} size="sm" />
              <div>
                <Link
                  href={`/profile/${blog.authorName}`}
                  className="font-semibold text-foreground hover:text-brand-indigo-text hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {blog.authorName}
                </Link>
                <div className="text-xs text-muted-foreground">Author</div>
              </div>
            </div>
          </header>

          {blog.image && (
            <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-secondary">
              <Image src={blog.image} alt={blog.title} fill unoptimized className="object-cover" />
            </div>
          )}

          {/* Editorial Reading Body */}
          <div className="space-y-5 text-base leading-8 text-ink-body sm:text-[17px]">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </article>

        {/* Engagement Bar */}
        <div className="mt-10 flex items-center justify-between border-y border-border py-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              aria-label={liked ? "Unlike post" : "Like post"}
              aria-pressed={liked}
              className={liked ? "text-destructive-text hover:text-destructive-text" : "text-muted-foreground"}
              onClick={handleLikeToggle}
            >
              <Heart className={`mr-1.5 h-5 w-5 ${liked ? "fill-current" : ""}`} />
              <span>{blog.likes?.length || 0}</span>
            </Button>
            <div className="inline-flex items-center px-3 py-1.5 text-sm text-muted-foreground">
              <MessageSquare className="mr-1.5 h-5 w-5" aria-hidden="true" />
              <span>{blog.comments?.length || 0}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button type="button" variant="ghost" size="icon" aria-label="Copy post link" onClick={handleShare}>
              <Share2 className="h-5 w-5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark post"}
              aria-pressed={bookmarked}
              className={bookmarked ? "text-brand-indigo-text" : "text-muted-foreground"}
              onClick={() => setBookmarked((prev) => !prev)}
            >
              <Bookmark className={`h-5 w-5 ${bookmarked ? "fill-current" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Author Card */}
        <Card className="mt-10 border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
            <UserAvatar user={author || { name: blog.authorName }} size="lg" />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold text-foreground">About {blog.authorName}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {author?.bio || blog.authorBio || "No author bio available."}
              </p>
            </div>
            {!isCurrentUserAuthor && (
              <Button
                type="button"
                variant={isFollowing ? "outline" : "default"}
                onClick={handleFollowToggle}
                disabled={isLoadingFollow}
                className="shrink-0"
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
                    Follow Author
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Comments */}
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold tracking-tight text-foreground">
            Comments ({blog.comments?.length || 0})
          </h2>

          {currentUserId && (
            <Card className="mb-6 border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <UserAvatar user={{ avatar: user.avatar, name: user.name || user.userName || "You" }} size="sm" />
                  <div className="flex-1 space-y-3">
                    <Label htmlFor="blog-comment-input" className="sr-only">
                      Add a comment
                    </Label>
                    <Textarea
                      id="blog-comment-input"
                      placeholder="Share a thoughtful note or question..."
                      className="min-h-[96px]"
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                    />
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        onClick={handleAddComment}
                        disabled={isSubmittingComment || !commentContent.trim()}
                      >
                        {isSubmittingComment ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />
                            Posting...
                          </>
                        ) : (
                          "Post Comment"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {!blog.comments || blog.comments.length === 0 ? (
            <Card className="border-dashed border-border bg-card py-0">
              <CardContent className="px-6 py-10 text-center">
                <MessageSquare className="mx-auto mb-3 h-9 w-9 text-muted-foreground" aria-hidden="true" />
                <h3 className="text-base font-semibold text-foreground">No comments yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">Be the first to share your thoughts on this post.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {blog.comments
                .slice()
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((comment, index) => {
                  const commentDate = new Date(comment.createdAt)
                  const timeAgo = Number.isNaN(commentDate.getTime())
                    ? "Recently"
                    : formatDistanceToNow(commentDate, { addSuffix: true })
                  const isOwnComment = comment.commenterId === currentUserId
                  const commenterProfileHref = isOwnComment
                    ? "/profile"
                    : `/profile/${comment.commenterUserName || ""}`

                  return (
                    <Card
                      key={comment._id || `${comment.commenterId}-${comment.createdAt}-${index}`}
                      className="border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
                    >
                      <CardContent className="flex items-start gap-3 p-4 sm:p-5">
                        <UserAvatar
                          user={{
                            avatar: comment.commenterAvatar,
                            name: isOwnComment ? "You" : comment.commenterUserName || "Member",
                          }}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-baseline gap-2">
                            <Link
                              href={commenterProfileHref}
                              className="text-sm font-semibold text-foreground hover:text-brand-indigo-text hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {isOwnComment ? "YOU" : comment.commenterUserName || "Member"}
                            </Link>
                            <span className="text-xs text-muted-foreground">{timeAgo}</span>
                          </div>
                          <p className="text-sm leading-relaxed text-ink-body">{comment.content}</p>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
