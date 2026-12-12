"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useEdgesState,
  useNodesState,
} from "reactflow"
import "reactflow/dist/style.css"
import "./mindmap-flow.css"
import DomToImage from "dom-to-image"
import jsPDF from "jspdf"
import { ArrowLeft, Download, Loader2 } from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import getLayoutedElements from "./dagreLayout"

export default function MindMap() {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [title, setTitle] = useState("")
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"

  const defaultEdgeOptions = useMemo(
    () => ({
      style: { stroke: isDark ? "#64748B" : "#94A3B8", strokeWidth: 1.75 },
    }),
    [isDark],
  )

  const miniMapStyle = useMemo(
    () => ({
      backgroundColor: "var(--card)",
      border: "1px solid var(--border)",
      borderRadius: 8,
    }),
    [],
  )

  const controlsStyle = useMemo(
    () => ({
      backgroundColor: "var(--card)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      boxShadow: isDark ? "0 2px 8px rgba(0, 0, 0, 0.35)" : "0 1px 2px rgba(24, 24, 27, 0.04)",
    }),
    [isDark],
  )

  useEffect(() => {
    const storedData = localStorage.getItem("mindMapData")
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData)
        setTitle(parsedData.title || "Mind Map")

        const rawNodes = parsedData?.mindMaps?.nodes || []
        const rawEdges = parsedData?.mindMaps?.edges || []
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(rawNodes, rawEdges)
        setNodes(layoutedNodes)
        setEdges(layoutedEdges)
      } catch (err) {
        console.error("Error parsing mind map data:", err)
      }
    }
    setIsLoading(false)
  }, [setNodes, setEdges])

  const captureLightDiagram = async (wrapper: HTMLDivElement) => {
    wrapper.setAttribute("data-export-light", "true")
    try {
      return await DomToImage.toPng(wrapper, { bgcolor: "#FAF8F5" })
    } finally {
      wrapper.removeAttribute("data-export-light")
    }
  }

  const downloadPDF = async () => {
    const wrapper = reactFlowWrapper.current
    if (!wrapper || isExporting) return
    setIsExporting(true)
    try {
      const imgData = await captureLightDiagram(wrapper)
      const pdf = new jsPDF("landscape", "mm", "a4")
      const maxPdfWidth = 277
      const maxPdfHeight = 190
      const aspect = wrapper.clientHeight / Math.max(wrapper.clientWidth, 1)
      let imgWidth = maxPdfWidth
      let imgHeight = imgWidth * aspect
      if (imgHeight > maxPdfHeight) {
        imgHeight = maxPdfHeight
        imgWidth = imgHeight / Math.max(aspect, 0.01)
      }
      pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight)
      pdf.save(`${title || "mindmap"}.pdf`)
    } catch (error) {
      console.error("Error generating PDF:", error)
      toast({
        title: "Export failed",
        description: "Unable to export mind map as PDF.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const saveAsImage = async () => {
    const wrapper = reactFlowWrapper.current
    if (!wrapper || isExporting) return
    setIsExporting(true)
    try {
      const imgData = await captureLightDiagram(wrapper)
      const link = document.createElement("a")
      link.href = imgData
      link.download = `${title || "mindmap"}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Error saving image:", error)
      toast({
        title: "Export failed",
        description: "Unable to save mind map image.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const goBack = () => {
    router.push("/mindmap")
  }

  if (isLoading) {
    return (
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        <AppHeader />
        <div className="flex flex-1 flex-col items-center justify-center p-6">
          <Loader2 className="h-10 w-10 animate-spin text-brand-indigo-text motion-reduce:animate-none" aria-hidden="true" />
          <p className="mt-4 text-sm font-medium text-muted-foreground">Loading your mind map...</p>
        </div>
      </div>
    )
  }

  if (!edges.length && !nodes.length) {
    return (
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        <AppHeader />
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
            <h1 className="mb-2 text-xl font-bold text-foreground">No Mind Map Data Found</h1>
            <p className="mb-6 text-sm text-muted-foreground">
              Select a saved mind map from your library or generate a new one to view it here.
            </p>
            <Button type="button" onClick={goBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Mind Map Generator
            </Button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <AppHeader />

      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button type="button" variant="outline" size="sm" onClick={goBack}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Generator
            </Button>
            <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">{title || "Mind Map"}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={saveAsImage} disabled={isExporting}>
              <Download className="mr-1.5 h-4 w-4" />
              PNG
            </Button>
            <Button type="button" size="sm" onClick={downloadPDF} disabled={isExporting}>
              <Download className="mr-1.5 h-4 w-4" />
              PDF
            </Button>
          </div>
        </div>
      </div>

      <main className="flex-1 p-4 sm:p-6">
        <div
          ref={reactFlowWrapper}
          className="mindmap-flow mx-auto h-[calc(100dvh-10.5rem)] min-h-[460px] w-full max-w-7xl overflow-hidden rounded-2xl border border-border bg-background shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            defaultEdgeOptions={defaultEdgeOptions}
            fitView
          >
            <MiniMap
              nodeColor={isDark ? "#818CF8" : "#4F46E5"}
              maskColor={isDark ? "rgba(17, 17, 20, 0.78)" : "rgba(250, 248, 245, 0.78)"}
              style={miniMapStyle}
            />
            <Controls style={controlsStyle} />
            <Background
              variant={BackgroundVariant.Dots}
              color={isDark ? "#353542" : "#CFC9BE"}
              gap={20}
              size={1.25}
            />
          </ReactFlow>
        </div>
      </main>
    </div>
  )
}
