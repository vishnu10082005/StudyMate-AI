"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"

export interface TodoType {
  id?: string
  title: string
  description?: string
  priority: "high" | "medium" | "low"
  category?: string
}

interface EditTodoFormProps {
  isOpen: boolean
  onClose: () => void
  formData: TodoType
  onFormUpdate: (updatedForm: TodoType) => Promise<void> | void
}

const PRIORITY_RADIO_STYLES: Record<"high" | "medium" | "low", { border: string; label: string }> = {
  high: { border: "border-destructive text-destructive-text", label: "text-destructive-text font-medium" },
  medium: { border: "border-warning text-warning", label: "text-warning font-medium" },
  low: { border: "border-success text-success", label: "text-success font-medium" },
}

export default function TodoForm({ isOpen, onClose, formData, onFormUpdate }: EditTodoFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium")
  const [category, setCategory] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setTitle(formData.title || "")
    setDescription(formData.description || "")
    setPriority(formData.priority || "medium")
    setCategory(formData.category || "")
  }, [formData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSaving) return

    const updatedTodo: TodoType = {
      ...formData,
      title,
      description,
      priority,
      category,
    }

    setIsSaving(true)
    try {
      await onFormUpdate(updatedTodo)
      onClose()
    } catch (error) {
      console.error("Error updating todo:", error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="border-border bg-card text-foreground">
        <DialogHeader>
          <DialogTitle>{formData?.id ? "Update Todo" : "Create Todo"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-todo-title">Title</Label>
            <Input
              id="edit-todo-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter todo title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-todo-description">Description</Label>
            <Textarea
              id="edit-todo-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Priority</Label>
            <RadioGroup
              value={priority}
              onValueChange={(val) => setPriority(val as "high" | "medium" | "low")}
              className="flex flex-wrap gap-4"
            >
              {(["high", "medium", "low"] as const).map((level) => (
                <div key={level} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={level}
                    id={`edit-priority-${level}`}
                    className={PRIORITY_RADIO_STYLES[level].border}
                  />
                  <Label htmlFor={`edit-priority-${level}`} className={PRIORITY_RADIO_STYLES[level].label}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-todo-category">Category</Label>
            <Input
              id="edit-todo-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Enter category"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : formData?.id ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
