import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AppState, Habit, Category } from './types'

const DEFAULT_CATEGORIES: Category[] = [
  { name: 'Health', color: '#10b981' },
  { name: 'Productivity', color: '#3b82f6' },
  { name: 'Wellness', color: '#8b5cf6' },
  { name: 'Learning', color: '#f59e0b' },
]

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      habits: [],
      categories: DEFAULT_CATEGORIES,
      theme: 'system',

      // Habit actions
      addHabit: (habitData) => {
        const newHabit: Habit = {
          ...habitData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          completions: [],
        }
        set((state) => ({
          habits: [...state.habits, newHabit],
        }))
      },

      updateHabit: (id, updates) => {
        set((state) => ({
          habits: state.habits.map((habit) =>
            habit.id === id ? { ...habit, ...updates } : habit
          ),
        }))
      },

      deleteHabit: (id) => {
        set((state) => ({
          habits: state.habits.filter((habit) => habit.id !== id),
        }))
      },

      // Completion actions
      toggleCompletion: (habitId, date, note) => {
        set((state) => ({
          habits: state.habits.map((habit) => {
            if (habit.id !== habitId) return habit

            const existingIndex = habit.completions.findIndex(
              (c) => c.date === date
            )

            if (existingIndex >= 0) {
              // Toggle off
              return {
                ...habit,
                completions: habit.completions.filter((c) => c.date !== date),
              }
            } else {
              // Toggle on
              return {
                ...habit,
                completions: [
                  ...habit.completions,
                  { date, completed: true, note },
                ],
              }
            }
          }),
        }))
      },

      addCompletionNote: (habitId, date, note) => {
        set((state) => ({
          habits: state.habits.map((habit) => {
            if (habit.id !== habitId) return habit

            return {
              ...habit,
              completions: habit.completions.map((c) =>
                c.date === date ? { ...c, note } : c
              ),
            }
          }),
        }))
      },

      // Category actions
      addCategory: (category) => {
        set((state) => {
          // Check if category already exists
          if (state.categories.some((c) => c.name === category.name)) {
            return state
          }
          return {
            categories: [...state.categories, category],
          }
        })
      },

      updateCategory: (oldName, newCategory) => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.name === oldName ? newCategory : c
          ),
          // Update habits that use this category
          habits: state.habits.map((h) =>
            h.category === oldName
              ? { ...h, category: newCategory.name, color: newCategory.color }
              : h
          ),
        }))
      },

      deleteCategory: (name) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.name !== name),
          // Optionally reassign habits to a default category
          habits: state.habits.map((h) =>
            h.category === name ? { ...h, category: 'Uncategorized' } : h
          ),
        }))
      },

      // Theme actions
      setTheme: (theme) => {
        set({ theme })
      },

      // Data management
      exportData: () => {
        const state = get()
        const data = {
          habits: state.habits,
          categories: state.categories,
          exportedAt: new Date().toISOString(),
          version: '1.0.0',
        }
        return JSON.stringify(data, null, 2)
      },

      importData: (jsonData) => {
        try {
          const data = JSON.parse(jsonData)
          if (data.habits && Array.isArray(data.habits)) {
            set({
              habits: data.habits,
              categories: data.categories || DEFAULT_CATEGORIES,
            })
          }
        } catch (error) {
          console.error('Failed to import data:', error)
          throw new Error('Invalid data format')
        }
      },

      clearAllData: () => {
        set({
          habits: [],
          categories: DEFAULT_CATEGORIES,
        })
      },
    }),
    {
      name: 'habit-tracker-storage',
      version: 1,
    }
  )
)
