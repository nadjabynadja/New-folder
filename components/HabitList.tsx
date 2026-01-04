"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { HabitCard } from "./HabitCard"
import { HabitForm } from "./HabitForm"
import { useStore } from "@/lib/store"
import { Habit } from "@/lib/types"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function HabitList() {
  const habits = useStore((state) => state.habits)
  const categories = useStore((state) => state.categories)
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>("all")

  const filteredHabits =
    filterCategory === "all"
      ? habits
      : habits.filter((h) => h.category === filterCategory)

  const handleEditHabit = (habit: Habit) => {
    setSelectedHabit(habit)
    setFormOpen(true)
  }

  const handleCreateNew = () => {
    setSelectedHabit(null)
    setFormOpen(true)
  }

  const handleCloseForm = () => {
    setFormOpen(false)
    setSelectedHabit(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold">Your Habits</h2>
          <span className="text-muted-foreground">
            ({filteredHabits.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.name} value={cat.name}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={handleCreateNew}>
            <Plus className="mr-2 h-4 w-4" />
            New Habit
          </Button>
        </div>
      </div>

      {filteredHabits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            {habits.length === 0
              ? "No habits yet"
              : "No habits in this category"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {habits.length === 0
              ? "Create your first habit to start tracking your progress"
              : "Try selecting a different category or create a new habit"}
          </p>
          {habits.length === 0 && (
            <Button onClick={handleCreateNew} className="mt-4">
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Habit
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredHabits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} onEdit={handleEditHabit} />
          ))}
        </div>
      )}

      <HabitForm
        open={formOpen}
        onOpenChange={handleCloseForm}
        habit={selectedHabit}
      />
    </div>
  )
}
