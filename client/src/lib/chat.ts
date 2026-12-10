export type ChatMessage = {
  id?: string
  role: "user" | "bot"
  content?: string
  image?: string
  timestamp?: Date | string
}

export type ChatRecord = {
  id: string
  _id?: string
  title: string
  createdAt?: string
  messages: ChatMessage[]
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
