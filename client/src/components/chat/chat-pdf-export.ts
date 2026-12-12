"use client"

const LIGHT_EXPORT_VARS: Record<string, string> = {
  "--background": "#FAF8F5",
  "--foreground": "#18181B",
  "--ink-body": "#27272A",
  "--card": "#FFFFFF",
  "--card-foreground": "#27272A",
  "--secondary": "#F3EFEA",
  "--secondary-foreground": "#18181B",
  "--muted": "#F3EFEA",
  "--muted-foreground": "#6B6860",
  "--border": "#E6E2DA",
  "--primary": "#4F46E5",
  "--primary-foreground": "#FFFFFF",
  "--brand-indigo-text": "#4F46E5",
  "--brand-indigo-subtle": "#EEF2FF",
  "--brand-indigo-border": "#C7D2FE",
  "--brand-teal-text": "#0F766E",
  "--brand-teal-subtle": "#F0FDFA",
  "--brand-teal-border": "#99F6E4",
  "--color-background": "#FAF8F5",
  "--color-foreground": "#18181B",
  "--color-ink-body": "#27272A",
  "--color-card": "#FFFFFF",
  "--color-card-foreground": "#27272A",
  "--color-secondary": "#F3EFEA",
  "--color-muted-foreground": "#6B6860",
  "--color-border": "#E6E2DA",
  "--color-primary": "#4F46E5",
  "--color-primary-foreground": "#FFFFFF",
  "--color-brand-indigo-text": "#4F46E5",
  "--color-brand-indigo-subtle": "#EEF2FF",
  "--color-brand-indigo-border": "#C7D2FE",
  "--color-brand-teal-text": "#0F766E",
  "--color-brand-teal-subtle": "#F0FDFA",
  "--color-brand-teal-border": "#99F6E4",
}

interface ExportChatToPDFOptions {
  elementId?: string
  title?: string | null
}

/**
 * Dynamically imports `html2canvas` and `jsPDF` on demand and exports the chat
 * canvas using explicit light-paper design tokens regardless of the active UI theme.
 */
export async function exportChatToPDF({
  elementId = "chat-box",
  title,
}: ExportChatToPDFOptions): Promise<void> {
  const chatElement = document.getElementById(elementId)
  if (!chatElement) {
    throw new Error("Chat container not found for PDF export.")
  }

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ])

  let sanitizedChat: HTMLDivElement | null = null

  try {
    sanitizedChat = document.createElement("div")
    sanitizedChat.style.position = "absolute"
    sanitizedChat.style.left = "-9999px"
    sanitizedChat.style.width = "210mm"
    sanitizedChat.style.background = "#FAF8F5"
    sanitizedChat.style.color = "#18181B"
    sanitizedChat.style.colorScheme = "light"
    sanitizedChat.style.padding = "20px"

    for (const [token, val] of Object.entries(LIGHT_EXPORT_VARS)) {
      sanitizedChat.style.setProperty(token, val)
    }
    document.body.appendChild(sanitizedChat)

    const messageContainer = chatElement.firstElementChild || chatElement
    Array.from(messageContainer.children).forEach((message) => {
      if ((message as HTMLElement).hasAttribute("data-ignore-pdf")) return

      const clone = message.cloneNode(true) as HTMLElement
      clone.querySelectorAll("[data-ignore-pdf]").forEach((ignoredEl) => ignoredEl.remove())
      clone.querySelectorAll<HTMLElement>("[data-pdf-unclamp]").forEach((clampedEl) => {
        const classesToRemove = Array.from(clampedEl.classList).filter((cls) =>
          cls.startsWith("line-clamp-"),
        )
        if (classesToRemove.length > 0) {
          clampedEl.classList.remove(...classesToRemove)
        }
        clampedEl.style.display = "block"
        clampedEl.style.overflow = "visible"
        clampedEl.style.webkitLineClamp = "unset"
      })

      if (!clone.textContent?.trim() && !clone.querySelector("img")) return
      clone.removeAttribute("style")

      const simpleMessage = document.createElement("div")
      simpleMessage.style.margin = "10px 0"
      simpleMessage.style.padding = "12px"
      simpleMessage.style.background = "#FFFFFF"
      simpleMessage.style.border = "1px solid #E6E2DA"
      simpleMessage.style.borderRadius = "10px"
      simpleMessage.style.color = "#18181B"
      simpleMessage.innerHTML = clone.innerHTML
      sanitizedChat?.appendChild(simpleMessage)
    })

    const pdf = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    })

    const canvas = await html2canvas(sanitizedChat, {
      scale: 2,
      logging: false,
      backgroundColor: "#FAF8F5",
      ignoreElements: (element) =>
        element.tagName === "SCRIPT" ||
        element.tagName === "LINK" ||
        element.hasAttribute("data-ignore-pdf"),
    })

    const imgData = canvas.toDataURL("image/png")
    const imgWidth = pdf.internal.pageSize.getWidth() - 20
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    const pageHeight = pdf.internal.pageSize.getHeight()

    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(16)
    pdf.setTextColor(24, 24, 27)
    pdf.text(title || "Chat History", 10, 12)

    let heightLeft = imgHeight
    let yOffset = 20

    pdf.addImage(imgData, "PNG", 10, yOffset, imgWidth, imgHeight, undefined, "FAST")
    heightLeft -= pageHeight - yOffset

    while (heightLeft > 0) {
      yOffset = heightLeft - imgHeight + 10
      pdf.addPage()
      pdf.addImage(imgData, "PNG", 10, yOffset, imgWidth, imgHeight, undefined, "FAST")
      heightLeft -= pageHeight
    }

    pdf.save(`Chat_History_${new Date().toISOString().slice(0, 10)}.pdf`)
  } finally {
    if (sanitizedChat && sanitizedChat.parentNode) {
      sanitizedChat.parentNode.removeChild(sanitizedChat)
    }
  }
}
