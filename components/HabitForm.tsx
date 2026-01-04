"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Habit, HabitFormData } from "@/lib/types"
import { useStore } from "@/lib/store"
import { toast } from "@/hooks/use-toast"

interface HabitFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  habit?: Habit | null
}

const COLORS = [
  { name: "Blue", value: "#3b82f6" },
  { name: "Green", value: "#10b981" },
  { name: "Purple", value: "#8b5cf6" },
  { name: "Orange", value: "#f59e0b" },
  { name: "Pink", value: "#ec4899" },
  { name: "Red", value: "#ef4444" },
  { name: "Cyan", value: "#06b6d4" },
  { name: "Indigo", value: "#6366f1" },
]

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function HabitForm({ open, onOpenChange, habit }: HabitFormProps) {
  const { addHabit, updateHabit, categories, addCategory } = useStore()

  const [formData, setFormData] = useState<HabitFormData>({
    name: "",
    description: "",
    category: "Health",
    color: "#3b82f6",
    frequency: { type: "daily" },
    targetStreak: undefined,
  })

  const [newCategory, setNewCategory] = useState("")
  const [customDays, setCustomDays] = useState<number[]>([])
  const [weeklyTarget, setWeeklyTarget] = useState(3)

  useEffect(() => {
    if (habit) {
      setFormData({
        name: habit.name,
        description: habit.description,
        category: habit.category,
        color: habit.color,
        frequency: habit.frequency,
        targetStreak: habit.targetStreak,
      })
      if (habit.frequency.type === "custom") {
        setCustomDays(habit.frequency.customDays || [])
      }
      if (habit.frequency.type === "weekly") {
        setWeeklyTarget(habit.frequency.weeklyTarget || 3)
      }
    } else {
      // Reset form
      setFormData({
        name: "",
        description: "",
        category: "Health",
        color: "#3b82f6",
        frequency: { type: "daily" },
        targetStreak: undefined,
      })
      setCustomDays([])
      setWeeklyTarget(3)
    }
  }, [habit, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a habit name",
        variant: "destructive",
      })
      return
    }

    let frequency = formData.frequency

    if (frequency.type === "weekly") {
      frequency = { type: "weekly", weeklyTarget }
    } else if (frequency.type === "custom") {
      if (customDays.length === 0) {
        toast({
          title: "Validation Error",
          description: "Please select at least one day",
          variant: "destructive",
        })
        return
      }
      frequency = { type: "custom", customDays }
    }

    const habitData = {
      ...formData,
      frequency,
    }

    if (habit) {
      updateHabit(habit.id, habitData)
      toast({
        title: "Habit Updated",
        description: `"${formData.name}" has been updated successfully.`,
      })
    } else {
      addHabit(habitData)
      toast({
        title: "Habit Created",
        description: `"${formData.name}" has been added to your tracker.`,
      })
    }

    onOpenChange(false)
  }

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      addCategory({ name: newCategory.trim(), color: formData.color })
      setFormData({ ...formData, category: newCategory.trim() })
      setNewCategory("")
    }
  }

  const toggleDay = (day: number) => {
    setCustomDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{habit ? "Edit Habit" : "Create New Habit"}</DialogTitle>
            <DialogDescription>
              {habit
                ? "Update your habit details below."
                : "Add a new habit to track your progress."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Habit Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Morning Exercise"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Why is this habit important to you?"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.name} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                    <SelectItem value="_new">+ Add New Category</SelectItem>
                  </SelectContent>
                </Select>
                {formData.category === "_new" && (
                  <div className="flex gap-2">
                    <Input
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Category name"
                    />
                    <Button type="button" onClick={handleAddCategory}>
                      Add
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="color">Color</Label>
                <Select
                  value={formData.color}
                  onValueChange={(value) =>
                    setFormData({ ...formData, color: value })
                  }
                >
                  <SelectTrigger id="color">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COLORS.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: color.value }}
                          />
                          {color.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select
                value={formData.frequency.type}
                onValueChange={(value: "daily" | "weekly" | "custom") =>
                  setFormData({
                    ...formData,
                    frequency: { type: value },
                  })
                }
              >
                <SelectTrigger id="frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly (X times)</SelectItem>
                  <SelectItem value="custom">Specific Days</SelectItem>
                </SelectContent>
              </Select>

              {formData.frequency.type === "weekly" && (
                <div className="flex items-center gap-2">
                  <Label htmlFor="weekly-target">Times per week:</Label>
                  <Input
                    id="weekly-target"
                    type="number"
                    min="1"
                    max="7"
                    value={weeklyTarget}
                    onChange={(e) => setWeeklyTarget(Number(e.target.value))}
                    className="w-20"
                  />
                </div>
              )}

              {formData.frequency.type === "custom" && (
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((day, index) => (
                    <Button
                      key={day}
                      type="button"
                      variant={customDays.includes(index) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleDay(index)}
                    >
                      {day}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="target-streak">Target Streak (optional)</Label>
              <Input
                id="target-streak"
                type="number"
                min="1"
                value={formData.targetStreak || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    targetStreak: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                placeholder="e.g., 30 days"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{habit ? "Update" : "Create"} Habit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
