"use client"

import type * as React from "react"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import axios from "axios"
import { motion } from "motion/react"
import { ArrowRight, Eye, EyeOff, FileImage, FileText, Lock, Mail, Upload, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { supabase } from "@/lib/supabaseClient"

export default function RegisterPage() {
  const [userName, setUserName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [avatar, setAvatar] = useState("")
  const [coverImage, setCoverImg] = useState("")
  const [bio, setBio] = useState("")
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [uploadingField, setUploadingField] = useState<"avatar" | "cover" | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { toast } = useToast()
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview)
      if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview)
    }
  }, [avatarPreview, coverPreview])

  const handleImageChangeAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a valid image file.",
        variant: "destructive",
      })
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setAvatarPreview(previewUrl)
    setUploadingField("avatar")

    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `uploads/${fileName}`

    try {
      const { error } = await supabase.storage
        .from("StudyMate")
        .upload(filePath, file, { cacheControl: "3600", upsert: false })

      if (error) {
        console.error("Upload Error:", error)
        setAvatarPreview(null)
        toast({
          title: "Avatar upload failed",
          description: "Please try choosing the image again.",
          variant: "destructive",
        })
        return
      }

      const { data: urlData } = supabase.storage.from("StudyMate").getPublicUrl(filePath)
      setAvatar(urlData.publicUrl)
    } finally {
      setUploadingField(null)
    }
  }

  const handleImageChangeCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a valid image file.",
        variant: "destructive",
      })
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setCoverPreview(previewUrl)
    setUploadingField("cover")

    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `uploads/${fileName}`

    try {
      const { error } = await supabase.storage.from("StudyMate").upload(filePath, file)

      if (error) {
        console.error("Upload Error:", error)
        setCoverPreview(null)
        toast({
          title: "Cover upload failed",
          description: "Please try choosing the image again.",
          variant: "destructive",
        })
        return
      }

      const { data: urlData } = supabase.storage.from("StudyMate").getPublicUrl(filePath)
      setCoverImg(urlData.publicUrl)
    } finally {
      setUploadingField(null)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading || uploadingField) return
    setIsLoading(true)

    try {
      const response = await axios.post("https://studymate-ai-server.vercel.app/auth/register", {
        userName,
        email,
        password,
        avatar,
        coverImage,
        bio,
        name,
      })

      localStorage.setItem("isLogin", "true")
      localStorage.setItem("userId", response.data.user._id)
      document.cookie = "isLogin=true; path=/"

      toast({
        title: "Registered Successfully",
        description: "Your StudyMate AI account is ready.",
        variant: "success",
      })

      router.push("/dashboard")
    } catch (error: unknown) {
      const apiError = (error as { response?: { data?: { error?: string } } })?.response?.data?.error
      const errorMessage = apiError || "Something went wrong!"

      toast({
        title: "Registration Failed",
        description: errorMessage,
        variant: "destructive",
      })

      console.error("Registration Error:", errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(79,70,229,0.06),transparent)] dark:bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(129,140,248,0.12),transparent)]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
          <span>StudyMate AI</span>
        </Link>
        <Button asChild variant="ghost" size="sm">
          <Link href="/login">Sign in</Link>
        </Button>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16 pt-2">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-3xl"
        >
          <Card className="border-border bg-card shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)]">
            <CardHeader className="space-y-1.5 pb-2 text-center">
              <CardTitle className="text-2xl font-bold tracking-tight text-foreground">Create your account</CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                Join StudyMate AI and organize your coursework, summaries, and study goals
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-4">
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        autoComplete="name"
                        placeholder="Alex Rivera"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="username" className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Username
                      </Label>
                      <Input
                        id="username"
                        autoComplete="username"
                        placeholder="alexrivera"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="alex@university.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Lock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Create a strong password"
                          className="pr-10"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Profile Picture
                      </Label>
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          ref={avatarInputRef}
                          id="avatar"
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleImageChangeAvatar}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={uploadingField === "avatar"}
                          onClick={() => avatarInputRef.current?.click()}
                        >
                          <Upload className="mr-2 h-4 w-4" />
                          {uploadingField === "avatar" ? "Uploading..." : "Upload Avatar"}
                        </Button>

                        {avatarPreview && (
                          <div className="relative h-12 w-12 overflow-hidden rounded-full border border-border bg-secondary">
                            <Image
                              src={avatarPreview}
                              alt="Avatar preview"
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <FileImage className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Cover Image
                      </Label>
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          ref={coverInputRef}
                          id="coverImage"
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleImageChangeCoverImage}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={uploadingField === "cover"}
                          onClick={() => coverInputRef.current?.click()}
                        >
                          <Upload className="mr-2 h-4 w-4" />
                          {uploadingField === "cover" ? "Uploading..." : "Upload Cover"}
                        </Button>

                        {coverPreview && (
                          <div className="relative h-12 w-24 overflow-hidden rounded-lg border border-border bg-secondary">
                            <Image
                              src={coverPreview}
                              alt="Cover preview"
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio" className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Bio
                      </Label>
                      <Textarea
                        id="bio"
                        rows={4}
                        placeholder="Share what you're studying or researching..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="group w-full font-semibold"
                  disabled={isLoading || uploadingField !== null}
                >
                  {isLoading ? "Creating Account..." : "Create Account"}
                  {!isLoading && (
                    <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex justify-center border-t border-border pt-5">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-brand-indigo-text hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
