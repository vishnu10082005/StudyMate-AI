export type AllowedChatImageMimeType = "image/png" | "image/jpeg" | "image/webp"

export interface PendingChatAttachment {
  id: string
  file: File
  name: string
  size: number
  mimeType: AllowedChatImageMimeType
  previewUrl: string
  uploadedUrl: string | null
}

export interface ChatRetryPayload {
  content: string
  summaryType: "normal" | "smart"
  attachment: PendingChatAttachment | null
  ownerChatId: string
  targetTitle: string | null
}

export type ChatMessage = {
  id?: string
  role: "user" | "bot"
  content?: string
  image?: string
  timestamp?: Date | string
  status?: "sent" | "error" | "cancelled"
  retryPayload?: ChatRetryPayload
}

export type ChatRecord = {
  id: string
  _id?: string
  title: string
  createdAt?: string
  messages: ChatMessage[]
}

export const DEFAULT_CHAT_API_BASE_URL = "https://studymate-ai-server.vercel.app"
export const MAX_CHAT_IMAGE_BYTES = 5 * 1024 * 1024
export const ALLOWED_CHAT_IMAGE_MIME_TYPES: readonly AllowedChatImageMimeType[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
]

export function getChatApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim()
  if (!configured) return DEFAULT_CHAT_API_BASE_URL
  return configured.replace(/\/+$/, "")
}

export function validateChatImageFile(
  file: File,
): { ok: true; mimeType: AllowedChatImageMimeType } | { ok: false; error: string } {
  const normalizedType = file.type.toLowerCase()
  const lowerName = file.name.toLowerCase()

  if (normalizedType === "image/svg+xml" || lowerName.endsWith(".svg")) {
    return {
      ok: false,
      error: "SVG images are not allowed. Please upload a PNG, JPEG, or WebP image.",
    }
  }

  if (!ALLOWED_CHAT_IMAGE_MIME_TYPES.includes(normalizedType as AllowedChatImageMimeType)) {
    return {
      ok: false,
      error: "Unsupported file type. Only PNG, JPEG, and WebP images are supported.",
    }
  }

  if (file.size > MAX_CHAT_IMAGE_BYTES) {
    return {
      ok: false,
      error: "Image exceeds the 5 MB size limit. Please choose a smaller file.",
    }
  }

  return {
    ok: true,
    mimeType: normalizedType as AllowedChatImageMimeType,
  }
}

export function formatAttachmentSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB"
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function deriveNewChatTitle(prompt: string, existingChats: ChatRecord[]): string {
  const cleaned = prompt.replace(/\s+/g, " ").trim()
  const base = cleaned
    ? cleaned.length > 44
      ? `${cleaned.slice(0, 41).trimEnd()}...`
      : cleaned
    : "New Summary"

  const existingTitles = new Set(existingChats.map((chat) => chat.title.trim().toLowerCase()))
  if (!existingTitles.has(base.toLowerCase())) {
    return base
  }

  let suffix = 2
  while (existingTitles.has(`${base} (${suffix})`.toLowerCase())) {
    suffix += 1
  }
  return `${base} (${suffix})`
}

export type ChatDateGroupLabel = "Today" | "Previous 7 Days" | "Older"

export interface ChatDateGroup {
  label: ChatDateGroupLabel
  chats: ChatRecord[]
}

export function groupChatsByDate(chats: ChatRecord[], now = new Date()): ChatDateGroup[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const sevenDaysAgo = startOfToday - 7 * 24 * 60 * 60 * 1000

  const buckets: Record<ChatDateGroupLabel, ChatRecord[]> = {
    Today: [],
    "Previous 7 Days": [],
    Older: [],
  }

  for (const chat of chats) {
    if (!chat.createdAt) {
      buckets.Older.push(chat)
      continue
    }

    const parsed = new Date(chat.createdAt).getTime()
    if (Number.isNaN(parsed)) {
      buckets.Older.push(chat)
    } else if (parsed >= startOfToday) {
      buckets.Today.push(chat)
    } else if (parsed >= sevenDaysAgo) {
      buckets["Previous 7 Days"].push(chat)
    } else {
      buckets.Older.push(chat)
    }
  }

  const orderedLabels: ChatDateGroupLabel[] = ["Today", "Previous 7 Days", "Older"]
  return orderedLabels
    .filter((label) => buckets[label].length > 0)
    .map((label) => ({ label, chats: buckets[label] }))
}

const ALLOWED_MARKDOWN_PROTOCOLS = new Set(["http:", "https:", "mailto:"])

/**
 * Validates Markdown link/URL destinations strictly against `http:`, `https:`,
 * and `mailto:`. Rejects relative paths, protocol-relative URLs, malformed inputs,
 * and unsafe schemes such as `javascript:`, `data:`, or `vbscript:`.
 */
export function sanitizeMarkdownHref(rawUrl: string): string {
  if (typeof rawUrl !== "string") return ""
  const cleaned = rawUrl.replace(/[\u0000-\u001F\u007F]/g, "").trim()
  if (!cleaned || cleaned.startsWith("//") || cleaned.startsWith("/") || cleaned.startsWith("#")) {
    return ""
  }

  try {
    const parsed = new URL(cleaned)
    if (!ALLOWED_MARKDOWN_PROTOCOLS.has(parsed.protocol)) {
      return ""
    }
    if ((parsed.protocol === "http:" || parsed.protocol === "https:") && !parsed.hostname) {
      return ""
    }
    if (parsed.protocol === "mailto:") {
      const target = cleaned.slice("mailto:".length).trim()
      if (!target) return ""
      return cleaned
    }
    return parsed.href
  } catch {
    return ""
  }
}

export async function copyTextToClipboard(
  text: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!text) {
    return { ok: false, error: "There is no text available to copy." }
  }

  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.writeText !== "function"
  ) {
    return {
      ok: false,
      error: "Clipboard access is unavailable in this browser context.",
    }
  }

  try {
    await navigator.clipboard.writeText(text)
    return { ok: true }
  } catch (error) {
    const message =
      error instanceof DOMException && error.name === "NotAllowedError"
        ? "Clipboard permission was denied. Please copy manually or allow clipboard access."
        : "Could not copy text to your clipboard. Please try again."
    return { ok: false, error: message }
  }
}

/**
 * Extracts the complete code content from the full Markdown source starting at
 * a HAST block offset so Copy Code always copies complete code even if
 * progressive visual reveal is still in progress.
 */
export function extractCompleteCodeAtOffset(
  fullMarkdown: string,
  startOffset: number | undefined,
  fallbackText: string,
): string {
  if (
    typeof startOffset !== "number" ||
    startOffset < 0 ||
    startOffset >= fullMarkdown.length
  ) {
    return fallbackText
  }

  const tail = fullMarkdown.slice(startOffset)
  const lines = tail.split(/\r?\n/)
  const firstLine = lines[0] ?? ""
  const fenceMatch = firstLine.match(/^[ \t]{0,3}(`{3,}|~{3,})([^\r\n]*)$/)

  if (fenceMatch) {
    const fenceToken = fenceMatch[1]
    const fenceChar = fenceToken[0]
    const fenceLen = fenceToken.length
    const closingRegex = new RegExp(`^[ \\t]{0,3}${fenceChar}{${fenceLen},}[ \\t]*$`)
    const bodyLines: string[] = []

    for (let i = 1; i < lines.length; i += 1) {
      if (closingRegex.test(lines[i])) {
        break
      }
      bodyLines.push(lines[i])
    }

    return bodyLines.join("\n")
  }

  const indentMatch = firstLine.match(/^(?: {4}|\t)/)
  if (indentMatch) {
    const bodyLines: string[] = []
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i]
      if (/^(?: {4}|\t)/.test(line)) {
        bodyLines.push(line.replace(/^(?: {4}|\t)/, ""))
      } else if (line.trim() === "" && i + 1 < lines.length && /^(?: {4}|\t)/.test(lines[i + 1])) {
        bodyLines.push("")
      } else {
        break
      }
    }
    return bodyLines.join("\n").replace(/\n+$/, "")
  }

  return fallbackText
}

type RawChatRecord = {
  _id?: unknown
  id?: unknown
  title?: unknown
  createdAt?: unknown
  messages?: unknown
}

function hashStableString(input: string): string {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

export function normalizeMessages(rawMessages: unknown, chatId: string): ChatMessage[] {
  if (!Array.isArray(rawMessages)) return []
  return rawMessages
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item, position) => {
      const role: "user" | "bot" = item.role === "user" ? "user" : "bot"
      const content = typeof item.content === "string" ? item.content : undefined
      const image = typeof item.image === "string" ? item.image : undefined
      const timestamp =
        typeof item.timestamp === "string" || item.timestamp instanceof Date ? item.timestamp : undefined
      const rawMsgId =
        typeof item._id === "string" && item._id.trim()
          ? item._id.trim()
          : typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `${chatId}-msg-${position}-${hashStableString(`${role}:${content ?? ""}:${String(timestamp ?? "")}`)}`

      return {
        id: rawMsgId,
        role,
        content,
        image,
        timestamp,
      }
    })
}

/**
 * Normalizes chat documents returned by MongoDB (`_id` on `TitleSchema` subdocuments)
 * so React list keys are always non-empty, deterministic, and unique without using
 * array indexes, `Math.random()`, or render-time generated IDs.
 */
export function normalizeChats(rawChats: unknown): ChatRecord[] {
  if (!Array.isArray(rawChats)) return []

  const seenIds = new Set<string>()
  const normalized: ChatRecord[] = []

  for (const entry of rawChats) {
    if (!entry || typeof entry !== "object") continue
    const raw = entry as RawChatRecord

    const title = typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : "Untitled Chat"
    const createdAt =
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : raw.createdAt instanceof Date
          ? raw.createdAt.toISOString()
          : ""

    const candidateMongoId =
      typeof raw._id === "string" && raw._id.trim()
        ? raw._id.trim()
        : raw._id && typeof raw._id === "object" && "toString" in raw._id
          ? String(raw._id).trim()
          : ""
    const candidateId = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : ""

    let baseId = candidateMongoId || candidateId
    if (!baseId || baseId === "[object Object]") {
      const rawMsgs = Array.isArray(raw.messages) ? raw.messages : []
      const firstMsg = rawMsgs[0] && typeof rawMsgs[0] === "object" ? JSON.stringify(rawMsgs[0]) : ""
      baseId = `legacy-${hashStableString(`${createdAt}::${title}::${rawMsgs.length}::${firstMsg}`)}`
    }

    if (seenIds.has(baseId)) {
      if (candidateMongoId && candidateMongoId === baseId) {
        continue
      }
      let suffix = 2
      while (seenIds.has(`${baseId}-${suffix}`)) {
        suffix += 1
      }
      baseId = `${baseId}-${suffix}`
    }

    seenIds.add(baseId)
    normalized.push({
      id: baseId,
      _id: candidateMongoId && candidateMongoId !== "[object Object]" ? candidateMongoId : undefined,
      title,
      createdAt: createdAt || undefined,
      messages: normalizeMessages(raw.messages, baseId),
    })
  }

  return normalized
}
