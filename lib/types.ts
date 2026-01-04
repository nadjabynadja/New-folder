// Habit frequency configuration
export interface HabitFrequency {
  type: 'daily' | 'weekly' | 'custom'
  weeklyTarget?: number // For weekly: how many times per week (e.g., 3)
  customDays?: number[] // For custom: specific days [0=Sun, 1=Mon, ..., 6=Sat]
}

// Completion record for a specific date
export interface CompletionRecord {
  date: string // ISO date string (YYYY-MM-DD)
  completed: boolean
  note?: string // Optional user note about the completion
}

// Main Habit interface
export interface Habit {
  id: string
  name: string
  description: string
  category: string // User-defined category (Health, Productivity, etc.)
  color: string // Hex color for visual distinction
  frequency: HabitFrequency
  targetStreak?: number // Optional goal streak
  createdAt: string // ISO date string
  completions: CompletionRecord[]
}

// Category definition
export interface Category {
  name: string
  color: string
}

// Streak information
export interface StreakInfo {
  current: number
  longest: number
}

// Statistics for dashboard
export interface HabitStats {
  totalHabits: number
  completionRate: number // 0-100
  activeStreaks: number
  longestStreak: number
  completionsToday: number
  completionsThisWeek: number
}

// Chart data point
export interface ChartDataPoint {
  date: string
  completions: number
  rate?: number
}

// Category stats for breakdown
export interface CategoryStats {
  category: string
  color: string
  count: number
  completionRate: number
}

// AI Coach message
export interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

// App State (Zustand store)
export interface AppState {
  // State
  habits: Habit[]
  categories: Category[]
  theme: 'light' | 'dark' | 'system'

  // Habit actions
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => void
  updateHabit: (id: string, updates: Partial<Habit>) => void
  deleteHabit: (id: string) => void

  // Completion actions
  toggleCompletion: (habitId: string, date: string, note?: string) => void
  addCompletionNote: (habitId: string, date: string, note: string) => void

  // Category actions
  addCategory: (category: Category) => void
  updateCategory: (oldName: string, newCategory: Category) => void
  deleteCategory: (name: string) => void

  // Theme actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void

  // Data management
  exportData: () => string
  importData: (data: string) => void
  clearAllData: () => void
}

// Form data for creating/editing habits
export interface HabitFormData {
  name: string
  description: string
  category: string
  color: string
  frequency: HabitFrequency
  targetStreak?: number
}
