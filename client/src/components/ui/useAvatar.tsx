"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

type SizeKey = "sm" | "md" | "lg" | "xl"

const sizeClasses: Record<SizeKey, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-32 w-32 text-3xl",
}

interface UserAvatarProps {
  user?: {
    avatar?: string
    name?: string
    userName?: string
  }
  avatar?: string
  size?: SizeKey
  className?: string
}

const UserAvatar = ({ user, avatar, size = "md", className = "" }: UserAvatarProps) => {
  const avatarSize = sizeClasses[size]
  const finalAvatar = avatar || user?.avatar
  const displayName = user?.name || user?.userName || "User"
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [finalAvatar])

  const showImage = Boolean(finalAvatar && !imgError)

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full border border-border bg-secondary",
        avatarSize,
        className,
      )}
    >
      {showImage ? (
        <Image
          src={finalAvatar!}
          alt={`${displayName}'s avatar`}
          fill
          unoptimized
          sizes="128px"
          onError={() => setImgError(true)}
          className="object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={`${displayName}'s avatar`}
          className="flex h-full w-full items-center justify-center rounded-full bg-brand-indigo-subtle font-semibold text-brand-indigo-text"
        >
          {displayName.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  )
}

export default UserAvatar

