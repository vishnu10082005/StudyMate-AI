"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import axios from "axios"
import { ArrowLeft, ImageIcon, Save, Upload, X } from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { supabase } from "@/lib/supabaseClient"

export default function CreateBlogPage() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [category, setCategory] = useState("")
  const [image, setImage] = useState("")
  const [readTime, setReadTime] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    return () => {
      if (image.startsWith("blob:")) {
        URL.revokeObjectURL(image)
      }
    }
  }, [image])

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload a valid image file.",
        variant: "destructive",
      })
      return
    }

    const blobPreview = URL.createObjectURL(file)
    setImage(blobPreview)
    setIsUploading(true)

    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `uploads/${fileName}`

    try {
      const { error } = await supabase.storage
        .from("summerize")
        .upload(filePath, file, { cacheControl: "3600", upsert: false })

      if (error) {
        console.error("Upload Error:", error)
        setImage("")
        toast({
          title: "Upload failed",
          description: "Failed to upload featured image. Please try again.",
          variant: "destructive",
        })
        return
      }

      const { data: urlData } = supabase.storage.from("summerize").getPublicUrl(filePath)
      setImage(urlData.publicUrl)
    } finally {
      setIsUploading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    await uploadFile(e.target.files[0])
    e.target.value = ""
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) {
      await uploadFile(droppedFile)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting || isUploading) return

    const id = localStorage.getItem("userId")
    if (!id) {
      toast({
        title: "Sign in required",
        description: "Please log in before publishing a blog post.",
        variant: "destructive",
      })
      router.push("/login")
      return
    }

    setIsSubmitting(true)
    try {
      await axios.post(`https://studymate-ai-server.vercel.app/${id}/postBlog`, {
        title,
        content,
        image,
        readTime,
        category,
      })
      toast({
        title: "Success",
        description: "Blog Posted Successfully",
        variant: "success",
      })
      router.push("/blog")
    } catch (error) {
      toast({
        title: "Failed",
        description: "Error in posting blog, please try again.",
        variant: "destructive",
      })
      console.error("Error posting blog:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <Button type="button" variant="ghost" className="mb-5 text-muted-foreground" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Posts
        </Button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Create New Blog Post</h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            Share structured explanations, study summaries, and insights with the community.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="mb-6 border-border bg-card shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
            <CardContent className="space-y-6 p-6">
              <div className="space-y-2">
                <Label htmlFor="post-title">Post Title</Label>
                <Input
                  id="post-title"
                  placeholder="Enter a descriptive title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="post-category">Category</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger id="post-category" className="w-full bg-card">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="ai">AI</SelectItem>
                    <SelectItem value="webdev">Web Development</SelectItem>
                    <SelectItem value="database">Database</SelectItem>
                    <SelectItem value="design">Design</SelectItem>
                    <SelectItem value="career">Career</SelectItem>
                    <SelectItem value="tutorial">Tutorial</SelectItem>
                    <SelectItem value="news">News</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Featured Image (optional)</Label>

                {image ? (
                  <div className="relative mt-2 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-secondary">
                    <Image src={image} alt="Featured post preview" fill unoptimized className="object-cover" />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      aria-label="Remove featured image"
                      className="absolute right-3 top-3 h-8 w-8"
                      onClick={() => setImage("")}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    className="mt-2 rounded-xl border-2 border-dashed border-border bg-secondary/35 p-8 text-center transition-colors hover:border-primary/40"
                  >
                    <ImageIcon className="mx-auto mb-3 h-9 w-9 text-muted-foreground" aria-hidden="true" />
                    <p className="mb-4 text-sm text-muted-foreground">Drag and drop an image here, or browse files</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      aria-label="Upload featured blog image"
                      onChange={handleImageUpload}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      {isUploading ? "Uploading..." : "Upload Image"}
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="post-content">Content</Label>
                <Textarea
                  id="post-content"
                  placeholder="Write your study article or notes here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[280px]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="post-read-time">Estimated Read Time</Label>
                <Input
                  id="post-read-time"
                  placeholder="e.g., 5 min"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  className="w-36"
                  required
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || isUploading} className="font-semibold">
              <Save className="mr-2 h-4 w-4" />
              {isSubmitting ? "Publishing..." : "Publish Post"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  )
}
