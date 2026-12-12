"use client"

import { useState } from "react"
import { Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"

interface BlogFilterProps {
  onClose?: () => void
  onApply?: (filters: { categories: string[]; sortBy: string }) => void
  onReset?: () => void
}

const CATEGORIES = ["Technology", "AI", "Web Development", "Database", "Design", "Career", "Tutorial", "News"]

export default function BlogFilter({ onClose, onApply, onReset }: BlogFilterProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [sortBy, setSortBy] = useState("newest")

  const handleCategoryChange = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  const handleReset = () => {
    setSelectedCategories([])
    setSortBy("newest")
    onReset?.()
  }

  const handleApply = () => {
    onApply?.({ categories: selectedCategories, sortBy })
  }

  return (
    <Card className="mb-6 border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">Filter Posts</h3>
          {onClose && (
            <Button type="button" variant="ghost" size="icon" aria-label="Close filters" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">Categories</h4>
            <div className="grid grid-cols-2 gap-2.5">
              {CATEGORIES.map((category) => (
                <div key={category} className="flex items-center">
                  <Checkbox
                    id={`blog-filter-cat-${category}`}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => handleCategoryChange(category)}
                  />
                  <Label
                    htmlFor={`blog-filter-cat-${category}`}
                    className="ml-2 cursor-pointer text-sm font-normal text-foreground"
                  >
                    {category}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">Sort By</h4>
            <RadioGroup value={sortBy} onValueChange={setSortBy} className="space-y-2.5">
              <div className="flex items-center">
                <RadioGroupItem value="newest" id="blog-sort-newest" />
                <Label htmlFor="blog-sort-newest" className="ml-2 cursor-pointer text-sm font-normal text-foreground">
                  Newest First
                </Label>
              </div>
              <div className="flex items-center">
                <RadioGroupItem value="oldest" id="blog-sort-oldest" />
                <Label htmlFor="blog-sort-oldest" className="ml-2 cursor-pointer text-sm font-normal text-foreground">
                  Oldest First
                </Label>
              </div>
              <div className="flex items-center">
                <RadioGroupItem value="popular" id="blog-sort-popular" />
                <Label htmlFor="blog-sort-popular" className="ml-2 cursor-pointer text-sm font-normal text-foreground">
                  Most Popular
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <Separator className="my-5" />

        <div className="flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" onClick={handleReset}>
            Reset Filters
          </Button>
          <Button type="button" onClick={handleApply}>
            <Check className="mr-2 h-4 w-4" />
            Apply Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
