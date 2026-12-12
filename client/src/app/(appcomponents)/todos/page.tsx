"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckCircle, Edit2Icon, PlusCircle, Trash2, XCircle } from "lucide-react"
import { AppHeader } from "@/components/layout/app-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import TodoForm from "@/components/ui/todo-form"
import { useToast } from "@/components/ui/use-toast"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { type Todo, todoService } from "@/services/todo-service"

interface TodoType {
  id?: string
  title: string
  description?: string
  priority: "high" | "medium" | "low"
  category?: string
}

const PRIORITY_BADGE_STYLES: Record<string, string> = {
  high: "border-destructive-border bg-destructive-subtle text-destructive-text",
  medium: "border-warning-border bg-warning-subtle text-warning",
  low: "border-success-border bg-success-subtle text-success",
}

const PRIORITY_BUTTON_STYLES: Record<"low" | "medium" | "high", string> = {
  low: "border-success-border bg-success-subtle text-success hover:bg-success-subtle/90",
  medium: "border-warning-border bg-warning-subtle text-warning hover:bg-warning-subtle/90",
  high: "border-destructive-border bg-destructive-subtle text-destructive-text hover:bg-destructive-subtle/90",
}

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [newTodoTitle, setNewTodoTitle] = useState("")
  const [newTodoDescription, setNewTodoDescription] = useState("")
  const [newTodoPriority, setNewTodoPriority] = useState<"high" | "medium" | "low">("medium")
  const [activeTab, setActiveTab] = useState("all")
  const [selectedTodos, setSelectedTodos] = useState<string[]>([])
  const [userId, setCurrentUserId] = useState("")
  const [authReady, setAuthReady] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedTodo, setSelectedTodo] = useState<TodoType | null>(null)
  const reduceMotion = usePrefersReducedMotion()
  const { toast } = useToast()

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId")
    setCurrentUserId(storedUserId || "")
    setAuthReady(true)
  }, [])

  useEffect(() => {
    if (!authReady) return
    if (!userId) {
      setIsLoading(false)
      return
    }

    const fetchTodos = async () => {
      try {
        setIsLoading(true)
        const todosData = await todoService.getTodos(userId)
        setTodos(Array.isArray(todosData) ? todosData : [])
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load todos. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchTodos()
  }, [authReady, userId, toast])

  const filteredTodos = todos.filter((todo) => {
    if (activeTab === "all") return true
    if (activeTab === "active") return !todo.completed
    if (activeTab === "completed") return todo.completed
    if (activeTab === "high") return todo.priority === "high"
    if (activeTab === "medium") return todo.priority === "medium"
    if (activeTab === "low") return todo.priority === "low"
    return true
  })

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newTodoTitle.trim()) {
      toast({
        title: "Error",
        description: "Todo title cannot be empty",
        variant: "destructive",
      })
      return
    }

    try {
      const newTodo = await todoService.createTodo(userId, {
        title: newTodoTitle,
        description: newTodoDescription,
        priority: newTodoPriority,
      })

      setTodos((prevTodos) => [...prevTodos, newTodo])
      setNewTodoTitle("")
      setNewTodoDescription("")
      setNewTodoPriority("medium")

      toast({
        title: "Success",
        description: "Todo created successfully!",
        variant: "success",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create todo. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleToggleTodo = async (todoId: string) => {
    try {
      const updatedTodo = await todoService.toggleTodoStatus(userId, todoId)
      setTodos((prevTodos) => prevTodos.map((t) => (t._id === todoId ? updatedTodo : t)))

      toast({
        title: "Success",
        description: `Todo marked as ${updatedTodo.completed ? "completed" : "active"}!`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update todo status. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteTodo = async (todoId: string) => {
    try {
      await todoService.deleteTodo(userId, todoId)
      setTodos((prevTodos) => prevTodos.filter((t) => t._id !== todoId))
      setSelectedTodos((prev) => prev.filter((id) => id !== todoId))

      toast({
        title: "Success",
        description: "Todo deleted successfully!",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete todo. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteSelected = async () => {
    if (selectedTodos.length === 0) return

    try {
      const count = selectedTodos.length
      await todoService.deleteMultipleTodos(userId, selectedTodos)
      setTodos((prevTodos) => prevTodos.filter((t) => !selectedTodos.includes(t._id)))
      setSelectedTodos([])

      toast({
        title: "Success",
        description: `${count} todos deleted successfully!`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete todos. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleSelect = (todoId: string) => {
    setSelectedTodos((prev) => (prev.includes(todoId) ? prev.filter((id) => id !== todoId) : [...prev, todoId]))
  }

  const handleFormUpdate = async (updatedTodo: TodoType) => {
    try {
      if (updatedTodo.id) {
        const updated = await todoService.updateTodo(userId, updatedTodo.id, {
          title: updatedTodo.title,
          description: updatedTodo.description,
          priority: updatedTodo.priority,
          category: updatedTodo.category,
        })

        setTodos((prevTodos) => prevTodos.map((t) => (t._id === updatedTodo.id ? { ...t, ...updated } : t)))

        toast({
          title: "Success",
          description: "Todo updated successfully!",
          variant: "success",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update todo. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleEditTodo = (todo: Todo) => {
    setSelectedTodo({
      id: todo._id,
      title: todo.title,
      description: todo.description || "",
      priority: todo.priority as "high" | "medium" | "low",
      category: todo.category || "",
    })
    setIsEditModalOpen(true)
  }

  const activeCount = todos.filter((t) => !t.completed).length
  const completedCount = todos.filter((t) => t.completed).length

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">My Todos</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Organize study tasks, exam prep milestones, and daily priorities.
            </p>
          </div>
          {!isLoading && todos.length > 0 && (
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="rounded-full border border-border bg-card px-3 py-1">{activeCount} active</span>
              <span className="rounded-full border border-border bg-card px-3 py-1">{completedCount} completed</span>
            </div>
          )}
        </div>

        {/* Add Todo Card */}
        <Card className="mb-6 border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
          <CardContent className="p-5 sm:p-6">
            <form onSubmit={handleCreateTodo} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="new-todo-title" className="text-sm font-medium text-foreground">
                  Task title
                </Label>
                <Input
                  id="new-todo-title"
                  value={newTodoTitle}
                  onChange={(e) => setNewTodoTitle(e.target.value)}
                  placeholder="What needs to be studied or completed?"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor="new-todo-description" className="text-sm font-medium text-foreground">
                    Notes (optional)
                  </Label>
                  <Textarea
                    id="new-todo-description"
                    value={newTodoDescription}
                    onChange={(e) => setNewTodoDescription(e.target.value)}
                    placeholder="Add chapters, deadlines, or key topics..."
                    className="min-h-[84px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-foreground">Priority</Label>
                  <div className="grid grid-cols-3 gap-2" role="group" aria-label="Task priority">
                    {(["low", "medium", "high"] as const).map((level) => {
                      const isActive = newTodoPriority === level
                      return (
                        <Button
                          key={level}
                          type="button"
                          variant="outline"
                          aria-pressed={isActive}
                          className={
                            isActive
                              ? PRIORITY_BUTTON_STYLES[level]
                              : "bg-card text-muted-foreground hover:text-foreground"
                          }
                          onClick={() => setNewTodoPriority(level)}
                        >
                          {level === "medium" ? "Med" : level.charAt(0).toUpperCase() + level.slice(1)}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full font-semibold">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Todo
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Todo List Card */}
        <Card className="border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-5">
              <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-xl bg-secondary p-1 sm:grid-cols-6">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="active">Active</TabsTrigger>
                  <TabsTrigger value="completed">Done</TabsTrigger>
                  <TabsTrigger value="high">High</TabsTrigger>
                  <TabsTrigger value="medium">Medium</TabsTrigger>
                  <TabsTrigger value="low">Low</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {selectedTodos.length > 0 && (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-destructive-border bg-destructive-subtle/60 px-4 py-2.5">
                <span className="text-sm font-medium text-destructive-text">{selectedTodos.length} tasks selected</span>
                <Button type="button" variant="destructive" size="sm" onClick={handleDeleteSelected}>
                  Delete Selected
                </Button>
              </div>
            )}

            {isLoading ? (
              <div className="space-y-3 py-2">
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/35 px-4 py-12 text-center">
                <CheckCircle className="mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                <h2 className="text-base font-semibold text-foreground">No todos found</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activeTab === "all"
                    ? "Add a study task above to get organized."
                    : "No tasks match this filter right now."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {filteredTodos.map((todo) => (
                    <motion.div
                      key={todo._id}
                      layout={!reduceMotion}
                      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                      transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className={`rounded-xl border border-border bg-card p-4 transition-[border-color,opacity,box-shadow] duration-150 hover:border-border/80 hover:shadow-xs motion-reduce:transition-none ${
                        todo.completed ? "bg-secondary/40 opacity-75" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={selectedTodos.includes(todo._id)}
                          onCheckedChange={() => handleSelect(todo._id)}
                          aria-label={`Select "${todo.title}"`}
                          className="mt-1 cursor-pointer"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3
                                className={`font-semibold ${
                                  todo.completed ? "line-through text-muted-foreground" : "text-foreground"
                                }`}
                              >
                                {todo.title}
                              </h3>
                              {todo.description && (
                                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                  {todo.description}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={todo.completed ? `Mark "${todo.title}" active` : `Complete "${todo.title}"`}
                                onClick={() => handleToggleTodo(todo._id)}
                                className="h-8 w-8 text-muted-foreground hover:text-brand-indigo-text"
                              >
                                {todo.completed ? (
                                  <XCircle className="h-4 w-4" />
                                ) : (
                                  <CheckCircle className="h-4 w-4" />
                                )}
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Edit "${todo.title}"`}
                                onClick={() => handleEditTodo(todo)}
                                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              >
                                <Edit2Icon className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete "${todo.title}"`}
                                onClick={() => handleDeleteTodo(todo._id)}
                                className="h-8 w-8 text-muted-foreground hover:bg-destructive-subtle hover:text-destructive-text"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <Badge className={PRIORITY_BADGE_STYLES[todo.priority] || ""}>{todo.priority}</Badge>
                            {todo.category && <Badge variant="outline">{todo.category}</Badge>}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <TodoForm
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        formData={
          selectedTodo || {
            title: "",
            description: "",
            priority: "medium",
            category: "",
          }
        }
        onFormUpdate={handleFormUpdate}
      />
    </div>
  )
}
