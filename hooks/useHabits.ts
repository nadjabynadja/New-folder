import { useMemo } from 'react'
import { useStore } from '@/lib/store'
import { Habit, HabitStats, CategoryStats } from '@/lib/types'
import { calculateStreak, getLongestStreak } from '@/lib/ai-service'
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns'

export function useHabits() {
  const habits = useStore((state) => state.habits)
  const addHabit = useStore((state) => state.addHabit)
  const updateHabit = useStore((state) => state.updateHabit)
  const deleteHabit = useStore((state) => state.deleteHabit)
  const toggleCompletion = useStore((state) => state.toggleCompletion)

  return {
    habits,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleCompletion,
  }
}

export function useHabitStats(): HabitStats {
  const habits = useStore((state) => state.habits)

  return useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const last7Days = Array.from({ length: 7 }, (_, i) =>
      format(subDays(new Date(), i), 'yyyy-MM-dd')
    )
    const last30Days = Array.from({ length: 30 }, (_, i) =>
      format(subDays(new Date(), i), 'yyyy-MM-dd')
    )

    const weekStart = format(startOfWeek(new Date()), 'yyyy-MM-dd')
    const weekEnd = format(endOfWeek(new Date()), 'yyyy-MM-dd')

    let completionsToday = 0
    let completionsThisWeek = 0
    let totalPossibleLast30 = 0
    let totalCompletionsLast30 = 0
    let activeStreaks = 0
    let longestStreak = 0

    habits.forEach((habit) => {
      // Today's completions
      if (habit.completions.some((c) => c.date === today)) {
        completionsToday++
      }

      // This week's completions
      const weekCompletions = habit.completions.filter(
        (c) => c.date >= weekStart && c.date <= weekEnd
      )
      completionsThisWeek += weekCompletions.length

      // Last 30 days completion rate
      const completions30 = habit.completions.filter((c) =>
        last30Days.includes(c.date)
      )
      totalCompletionsLast30 += completions30.length

      // Calculate possible completions based on frequency
      if (habit.frequency.type === 'daily') {
        totalPossibleLast30 += 30
      } else if (habit.frequency.type === 'weekly' && habit.frequency.weeklyTarget) {
        totalPossibleLast30 += habit.frequency.weeklyTarget * 4 // ~4 weeks
      } else if (habit.frequency.type === 'custom' && habit.frequency.customDays) {
        // Count how many custom days in last 30 days
        const customDaysCount = last30Days.filter((date) => {
          const dayOfWeek = new Date(date).getDay()
          return habit.frequency.customDays?.includes(dayOfWeek)
        }).length
        totalPossibleLast30 += customDaysCount
      }

      // Active streaks
      const currentStreak = calculateStreak(habit)
      if (currentStreak > 0) {
        activeStreaks++
      }

      // Longest streak across all habits
      const habitLongestStreak = getLongestStreak(habit)
      if (habitLongestStreak > longestStreak) {
        longestStreak = habitLongestStreak
      }
    })

    const completionRate =
      totalPossibleLast30 > 0
        ? Math.round((totalCompletionsLast30 / totalPossibleLast30) * 100)
        : 0

    return {
      totalHabits: habits.length,
      completionRate,
      activeStreaks,
      longestStreak,
      completionsToday,
      completionsThisWeek,
    }
  }, [habits])
}

export function useCategoryStats(): CategoryStats[] {
  const habits = useStore((state) => state.habits)
  const categories = useStore((state) => state.categories)

  return useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) =>
      format(subDays(new Date(), i), 'yyyy-MM-dd')
    )

    const categoryMap = new Map<string, CategoryStats>()

    habits.forEach((habit) => {
      const category = habit.category || 'Uncategorized'
      const color = habit.color || '#6b7280'

      if (!categoryMap.has(category)) {
        categoryMap.set(category, {
          category,
          color,
          count: 0,
          completionRate: 0,
        })
      }

      const stats = categoryMap.get(category)!
      stats.count++

      // Calculate completion rate for this habit in last 30 days
      const completions = habit.completions.filter((c) =>
        last30Days.includes(c.date)
      ).length

      let possible = 30 // Default for daily
      if (habit.frequency.type === 'weekly' && habit.frequency.weeklyTarget) {
        possible = habit.frequency.weeklyTarget * 4
      } else if (
        habit.frequency.type === 'custom' &&
        habit.frequency.customDays
      ) {
        possible = last30Days.filter((date) => {
          const dayOfWeek = new Date(date).getDay()
          return habit.frequency.customDays?.includes(dayOfWeek)
        }).length
      }

      stats.completionRate += possible > 0 ? (completions / possible) * 100 : 0
    })

    // Average the completion rates
    return Array.from(categoryMap.values()).map((stats) => ({
      ...stats,
      completionRate: Math.round(stats.completionRate / stats.count),
    }))
  }, [habits, categories])
}

export function useHabitById(id: string): Habit | undefined {
  const habits = useStore((state) => state.habits)
  return useMemo(() => habits.find((h) => h.id === id), [habits, id])
}

export function useTodayCompletions(): { habitId: string; completed: boolean }[] {
  const habits = useStore((state) => state.habits)
  const today = format(new Date(), 'yyyy-MM-dd')

  return useMemo(() => {
    return habits.map((habit) => ({
      habitId: habit.id,
      completed: habit.completions.some((c) => c.date === today),
    }))
  }, [habits, today])
}
