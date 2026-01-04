"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore } from "@/lib/store"
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns"
import { cn } from "@/lib/utils"

export function ProgressCalendar() {
  const habits = useStore((state) => state.habits)

  const heatmapData = useMemo(() => {
    const today = new Date()
    const monthStart = startOfMonth(today)
    const monthEnd = endOfMonth(today)
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

    return days.map((day) => {
      const dateStr = format(day, "yyyy-MM-dd")
      let completions = 0
      let possible = 0

      habits.forEach((habit) => {
        const dayOfWeek = day.getDay()

        // Check if habit should be tracked on this day
        let shouldTrack = false
        if (habit.frequency.type === "daily") {
          shouldTrack = true
          possible++
        } else if (habit.frequency.type === "custom") {
          if (habit.frequency.customDays?.includes(dayOfWeek)) {
            shouldTrack = true
            possible++
          }
        } else if (habit.frequency.type === "weekly") {
          shouldTrack = true
          possible++
        }

        if (shouldTrack && habit.completions.some((c) => c.date === dateStr)) {
          completions++
        }
      })

      const rate = possible > 0 ? (completions / possible) * 100 : 0

      return {
        date: day,
        dateStr,
        completions,
        possible,
        rate,
      }
    })
  }, [habits])

  const getIntensityClass = (rate: number) => {
    if (rate === 0) return "bg-muted"
    if (rate <= 25) return "bg-primary/20"
    if (rate <= 50) return "bg-primary/40"
    if (rate <= 75) return "bg-primary/60"
    return "bg-primary"
  }

  // Group by weeks for display
  const weeks: typeof heatmapData[][] = []
  let currentWeek: typeof heatmapData = []

  heatmapData.forEach((day, index) => {
    if (index === 0 && day.date.getDay() !== 0) {
      // Add empty cells for days before month starts
      for (let i = 0; i < day.date.getDay(); i++) {
        currentWeek.push({
          date: new Date(0),
          dateStr: "",
          completions: 0,
          possible: 0,
          rate: 0,
        })
      }
    }

    currentWeek.push(day)

    if (day.date.getDay() === 6 || index === heatmapData.length - 1) {
      weeks.push([...currentWeek])
      currentWeek = []
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {format(heatmapData[0]?.date || new Date(), "MMMM yyyy")} Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="space-y-1">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7 gap-1">
                {week.map((day, dayIndex) => {
                  if (!day.dateStr) {
                    return <div key={dayIndex} className="aspect-square" />
                  }

                  const isToday =
                    format(day.date, "yyyy-MM-dd") ===
                    format(new Date(), "yyyy-MM-dd")

                  return (
                    <div
                      key={dayIndex}
                      className={cn(
                        "group relative aspect-square rounded-md transition-all hover:ring-2 hover:ring-primary cursor-pointer",
                        getIntensityClass(day.rate),
                        isToday && "ring-2 ring-offset-2 ring-primary"
                      )}
                      title={`${format(day.date, "MMM dd")}: ${day.completions}/${day.possible} completed`}
                    >
                      <div className="flex h-full items-center justify-center text-[10px] font-medium">
                        {format(day.date, "d")}
                      </div>

                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md group-hover:block">
                        <div className="whitespace-nowrap">
                          {format(day.date, "MMM dd, yyyy")}
                        </div>
                        <div className="whitespace-nowrap">
                          {day.completions}/{day.possible} completed ({Math.round(day.rate)}%)
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-end gap-2 text-xs text-muted-foreground">
            <span>Less</span>
            <div className="flex gap-1">
              <div className="h-4 w-4 rounded-sm bg-muted" />
              <div className="h-4 w-4 rounded-sm bg-primary/20" />
              <div className="h-4 w-4 rounded-sm bg-primary/40" />
              <div className="h-4 w-4 rounded-sm bg-primary/60" />
              <div className="h-4 w-4 rounded-sm bg-primary" />
            </div>
            <span>More</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
