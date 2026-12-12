"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import axios from "axios"
import { FileImage, FileText, Upload, User, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { supabase } from "@/lib/supabaseClient"

export interface ProfileBlogItem {
  _id?: string
  id?: string
  title: string
  content: string
  image?: string
  authorName: string
  authorAvatar?: string
  dateOfPost: string
  category: string
  likes: unknown[]
  comments: unknown[]
  readTime: string
  authorId: string
}

export interface UserType {
  _id?: string
  name?: string
  userName?: string
  bio?: string
  avatar?: string
  coverImage?: string
  joinDate?: string
  isPro?: boolean
  userBlogs?: ProfileBlogItem[]
  followers?: unknown[]
  following?: unknown[]
  likes?: string[]
}

interface UpdatedUser {
  name?: string
  userName?: string
  email?: string
  bio?: string
  avatar?: string
  coverImage?: string
}

interface EditProfileModalProps {
  isOpen: boolean
  onClose: () => void
  userData: UserType
  onProfileUpdate: (updatedUser: UserType) => void
}

export default function EditProfileModal({ isOpen, onClose, userData, onProfileUpdate }: EditProfileModalProps) {
  const [name, setName] = useState(userData.name || "")
  const [userName, setUserName] = useState(userData.userName || "")
  const [bio, setBio] = useState(userData.bio || "")
  const [avatar, setAvatar] = useState(userData.avatar || "")
  const [coverImage, setCoverImage] = useState(userData.coverImage || "")
  const [avatarPreview, setAvatarPreview] = useState<string | null>(userData.avatar || null)
  const [coverPreview, setCoverPreview] = useState<string | null>(userData.coverImage || null)
  const [isLoading, setIsLoading] = useState(false)
  const [uploadingField, setUploadingField] = useState<"avatar" | "cover" | null>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    setName(userData.name || "")
    setUserName(userData.userName || "")
    setBio(userData.bio || "")
    setAvatar(userData.avatar || "")
    setCoverImage(userData.coverImage || "")
    setAvatarPreview(userData.avatar || null)
    setCoverPreview(userData.coverImage || null)
  }, [userData])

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
        title: "Invalid file",
        description: "Please upload a valid image file.",
        variant: "destructive",
      })
      return
    }

    setAvatarPreview(URL.createObjectURL(file))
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
        setAvatarPreview(avatar || null)
        toast({
          title: "Avatar upload failed",
          description: "Please try again.",
          variant: "destructive",
        })
        return
      }

      const { data: urlData } = supabase.storage.from("StudyMate").getPublicUrl(filePath)
      setAvatar(urlData.publicUrl)
    } finally {
      setUploadingField(null)
      e.target.value = ""
    }
  }

  const handleImageChangeCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload a valid image file.",
        variant: "destructive",
      })
      return
    }

    setCoverPreview(URL.createObjectURL(file))
    setUploadingField("cover")

    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `uploads/${fileName}`

    try {
      const { error } = await supabase.storage
        .from("StudyMate")
        .upload(filePath, file, { cacheControl: "3600", upsert: false })

      if (error) {
        console.error("Upload Error:", error)
        setCoverPreview(coverImage || null)
        toast({
          title: "Cover upload failed",
          description: "Please try again.",
          variant: "destructive",
        })
        return
      }

      const { data: urlData } = supabase.storage.from("StudyMate").getPublicUrl(filePath)
      setCoverImage(urlData.publicUrl)
    } finally {
      setUploadingField(null)
      e.target.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading || uploadingField) return

    const id = localStorage.getItem("userId")
    if (!id) return

    setIsLoading(true)
    try {
      const updateData: UpdatedUser = {
        name,
        userName,
        bio,
        avatar,
        coverImage,
      }

      await axios.put(`https://studymate-ai-server.vercel.app/${id}/editedProfile`, {
        name,
        userName,
        bio,
        avatar,
        coverImage,
      })

      onProfileUpdate({
        ...userData,
        ...updateData,
      })

      toast({
        title: "Profile updated",
        description: "Your profile changes have been saved.",
        variant: "success",
      })
      onClose()
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Update failed",
        description: "Could not save profile changes. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-border bg-card text-foreground">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-foreground">Edit Profile</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Update your public name, username, images, and bio.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-2 space-y-5">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-profile-name" className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Full Name
              </Label>
              <Input
                id="edit-profile-name"
                placeholder="Alex Rivera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-profile-username" className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Username
              </Label>
              <Input
                id="edit-profile-username"
                placeholder="alexrivera"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Profile Picture
              </Label>
              <div className="flex flex-wrap items-center gap-4">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-label="Upload new profile picture"
                  onChange={handleImageChangeAvatar}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploadingField === "avatar"}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {uploadingField === "avatar" ? "Uploading..." : "Change Avatar"}
                </Button>

                {avatarPreview && (
                  <div className="relative h-16 w-16 overflow-hidden rounded-full border border-border bg-secondary">
                    <Image src={avatarPreview} alt="Avatar preview" fill unoptimized className="object-cover" />
                    <button
                      type="button"
                      aria-label="Remove profile picture"
                      onClick={() => {
                        setAvatarPreview(null)
                        setAvatar("")
                      }}
                      className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-foreground/80 text-background shadow-xs transition-colors hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <FileImage className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Cover Image
              </Label>
              <div className="flex flex-wrap items-center gap-4">
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-label="Upload new cover image"
                  onChange={handleImageChangeCoverImage}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploadingField === "cover"}
                  onClick={() => coverInputRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {uploadingField === "cover" ? "Uploading..." : "Change Cover"}
                </Button>

                {coverPreview && (
                  <div className="relative h-16 w-32 overflow-hidden rounded-lg border border-border bg-secondary">
                    <Image src={coverPreview} alt="Cover preview" fill unoptimized className="object-cover" />
                    <button
                      type="button"
                      aria-label="Remove cover image"
                      onClick={() => {
                        setCoverPreview(null)
                        setCoverImage("")
                      }}
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-foreground/80 text-background shadow-xs transition-colors hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-profile-bio" className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Bio
              </Label>
              <Textarea
                id="edit-profile-bio"
                rows={4}
                placeholder="Tell others what subjects or research you focus on..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || uploadingField !== null}>
              {isLoading ? "Saving Changes..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
