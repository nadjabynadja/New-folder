"use client"

import { useMemo } from "react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore } from "@/lib/store"
import { format, subDays } from "date-fns"

interface ProgressChartProps {
  type: "completion-rate" | "category-breakdown"
  days?: number
}

export function ProgressChart({ type, days = 30 }: ProgressChartProps) {
  const habits = useStore((state) => state.habits)

  const completionRateData = useMemo(() => {
    const dateRange = Array.from({ length: days }, (_, i) =>
      format(subDays(new Date(), days - 1 - i), "yyyy-MM-dd")
    )

    return dateRange.map((date) => {
      let totalPossible = 0
      let totalCompleted = 0

      habits.forEach((habit) => {
        const dayOfWeek = new Date(date).getDay()

        // Check if habit should be tracked on this day
        let shouldTrack = false
        if (habit.frequency.type === "daily") {
          shouldTrack = true
          totalPossible++
        } else if (habit.frequency.type === "custom") {
          if (habit.frequency.customDays?.includes(dayOfWeek)) {
            shouldTrack = true
            totalPossible++
          }
        } else if (habit.frequency.type === "weekly") {
          // For weekly, we count all days
          shouldTrack = true
          totalPossible++
        }

        if (shouldTrack && habit.completions.some((c) => c.date === date)) {
          totalCompleted++
        }
      })

      const rate = totalPossible > 0 ? (totalCompleted / totalPossible) * 100 : 0

      return {
        date: format(new Date(date), "MMM dd"),
        completions: totalCompleted,
        rate: Math.round(rate),
      }
    })
  }, [habits, days])

  const categoryData = useMemo(() => {
    const categoryMap = new Map<string, { total: number; completed: number; color: string }>()

    habits.forEach((habit) => {
      const category = habit.category || "Uncategorized"
      if (!categoryMap.has(category)) {
        categoryMap.set(category, { total: 0, completed: 0, color: habit.color })
      }

      const data = categoryMap.get(category)!
      const last7Days = Array.from({ length: 7 }, (_, i) =>
        format(subDays(new Date(), i), "yyyy-MM-dd")
      )

      // Count completions in last 7 days
      const completions = habit.completions.filter((c) =>
        last7Days.includes(c.date)
      ).length

      data.completed += completions
      data.total += 7 // Assuming daily tracking for simplicity in chart
    })

    return Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      completions: data.completed,
      rate: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0,
      color: data.color,
    }))
  }, [habits])

  if (type === "completion-rate") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Completion Rate (Last {days} Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={completionRateData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                className="text-xs"
                tick={{ fontSize: 12 }}
              />
              <YAxis
                className="text-xs"
                tick={{ fontSize: 12 }}
                domain={[0, 100]}
                label={{ value: "% Complete", angle: -90, position: "insideLeft" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Completion Rate (%)"
                dot={{ fill: "hsl(var(--primary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    )
  }

  if (type === "category-breakdown") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Completions by Category (Last 7 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="category"
                className="text-xs"
                tick={{ fontSize: 12 }}
              />
              <YAxis className="text-xs" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                }}
              />
              <Legend />
              <Bar
                dataKey="completions"
                fill="hsl(var(--primary))"
                name="Completions"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    )
  }

  return null
}
