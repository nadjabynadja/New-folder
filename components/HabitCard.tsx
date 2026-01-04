"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Pencil, Trash2, Flame } from "lucide-react"
import { Habit } from "@/lib/types"
import { useStore } from "@/lib/store"
import { calculateStreak } from "@/lib/ai-service"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface HabitCardProps {
  habit: Habit
  onEdit: (habit: Habit) => void
}

export function HabitCard({ habit, onEdit }: HabitCardProps) {
  const { toggleCompletion, deleteHabit } = useStore()
  const [showNote, setShowNote] = useState(false)
  const today = format(new Date(), "yyyy-MM-dd")
  const todayCompletion = habit.completions.find((c) => c.date === today)
  const isCompleted = !!todayCompletion
  const currentStreak = calculateStreak(habit)

  const handleToggle = () => {
    toggleCompletion(habit.id, today)
  }

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${habit.name}"?`)) {
      deleteHabit(habit.id)
    }
  }

  const getFrequencyText = () => {
    if (habit.frequency.type === "daily") return "Daily"
    if (habit.frequency.type === "weekly")
      return `${habit.frequency.weeklyTarget}x per week`
    if (habit.frequency.type === "custom") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      const customDays =
        habit.frequency.customDays?.map((d) => days[d]).join(", ") || ""
      return customDays
    }
    return ""
  }

  return (
    <Card
      className={cn(
        "group relative overflow-hidden transition-all hover:shadow-lg",
        isCompleted && "ring-2 ring-primary/20"
      )}
    >
      <div
        className="absolute left-0 top-0 h-full w-1"
        style={{ backgroundColor: habit.color }}
      />
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{habit.name}</h3>
              {currentStreak > 0 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Flame className="h-3 w-3 text-orange-500" />
                  {currentStreak}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {habit.description}
            </p>
          </div>

          <Button
            size="icon"
            variant={isCompleted ? "default" : "outline"}
            className={cn(
              "h-10 w-10 shrink-0 transition-all",
              isCompleted && "bg-primary hover:bg-primary/90"
            )}
            onClick={handleToggle}
          >
            <Check
              className={cn(
                "h-5 w-5 transition-transform",
                isCompleted && "animate-check scale-110"
              )}
            />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <Badge
            variant="outline"
            style={{
              borderColor: habit.color,
              color: habit.color,
            }}
          >
            {habit.category}
          </Badge>
          <span className="text-muted-foreground">{getFrequencyText()}</span>
        </div>

        {todayCompletion?.note && (
          <div className="rounded-md bg-muted/50 p-2 text-sm italic">
            {todayCompletion.note}
          </div>
        )}

        <div className="flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            size="sm"
            variant="ghost"
            className="flex-1"
            onClick={() => onEdit(habit)}
          >
            <Pencil className="mr-1 h-3 w-3" />
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={handleDelete}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
