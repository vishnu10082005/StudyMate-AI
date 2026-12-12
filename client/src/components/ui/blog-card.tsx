"use client"

import Image from "next/image"
import Link from "next/link"
import { Calendar, FileText, Tag } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import UserAvatar from "./useAvatar"

interface BlogCardProps {
  blog: {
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
  }
}

export default function BlogCard({ blog }: BlogCardProps) {
  const blogId = blog._id || blog.id || ""

  return (
    <Link
      href={`/blog/${blogId}`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="flex h-full flex-col overflow-hidden border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-secondary/45">
          {blog.image ? (
            <Image
              src={blog.image}
              alt={blog.title}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.02] motion-reduce:transition-none"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-indigo-subtle via-secondary to-brand-teal-subtle">
              <FileText className="h-8 w-8 text-brand-indigo-text/60" aria-hidden="true" />
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
              <Tag className="mr-1 h-3 w-3" aria-hidden="true" />
              {blog.category || "Article"}
            </Badge>
            <span className="inline-flex items-center text-xs text-muted-foreground">
              <Calendar className="mr-1 h-3 w-3" aria-hidden="true" />
              {blog.dateOfPost}
            </span>
          </div>

          <h3 className="mb-2 line-clamp-2 text-lg font-semibold leading-snug text-foreground group-hover:text-brand-indigo-text transition-colors motion-reduce:transition-none">
            {blog.title}
          </h3>
          <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">{blog.content}</p>

          <div className="mt-auto flex items-center gap-2.5 border-t border-border/70 pt-3">
            <UserAvatar avatar={blog.authorAvatar} user={{ name: blog.authorName }} size="sm" />
            <span className="truncate text-sm font-medium text-foreground">{blog.authorName}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
