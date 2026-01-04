"use client"

import { Header } from "@/components/Header"
import { StatsCard } from "@/components/StatsCard"
import { HabitList } from "@/components/HabitList"
import { ProgressChart } from "@/components/ProgressChart"
import { ProgressCalendar } from "@/components/ProgressCalendar"
import { AICoach } from "@/components/AICoach"
import { useHabitStats, useCategoryStats } from "@/hooks/useHabits"
import { useStore } from "@/lib/store"
import {
  Target,
  TrendingUp,
  Flame,
  Trophy,
  Download,
  Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"

export default function HomePage() {
  const stats = useHabitStats()
  const categoryStats = useCategoryStats()
  const { exportData, importData } = useStore()

  const handleExport = () => {
    try {
      const data = exportData()
      const blob = new Blob([data], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `habit-tracker-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast({
        title: "Data Exported",
        description: "Your habit data has been downloaded successfully.",
      })
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleImport = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "application/json"
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          const text = await file.text()
          importData(text)
          toast({
            title: "Data Imported",
            description: "Your habit data has been restored successfully.",
          })
        } catch (error) {
          toast({
            title: "Import Failed",
            description: "Invalid data format. Please check the file and try again.",
            variant: "destructive",
          })
        }
      }
    }
    input.click()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <Header />

      <main className="container py-8 space-y-8">
        {/* Hero Stats Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
              <p className="text-muted-foreground">
                Track your progress and build lasting habits
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Export Data
              </Button>
              <Button variant="outline" size="sm" onClick={handleImport}>
                <Upload className="mr-2 h-4 w-4" />
                Import Data
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Habits"
              value={stats.totalHabits}
              icon={Target}
              description="Active habits tracked"
            />
            <StatsCard
              title="Completion Rate"
              value={`${stats.completionRate}%`}
              icon={TrendingUp}
              description="Last 30 days"
            />
            <StatsCard
              title="Active Streaks"
              value={stats.activeStreaks}
              icon={Flame}
              description="Habits with current streaks"
            />
            <StatsCard
              title="Longest Streak"
              value={stats.longestStreak}
              icon={Trophy}
              description="All-time record"
            />
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ProgressChart type="completion-rate" days={30} />
          <ProgressChart type="category-breakdown" />
        </div>

        {/* Calendar and AI Coach Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ProgressCalendar />
          </div>
          <div>
            <AICoach />
          </div>
        </div>

        {/* Habits List Section */}
        <HabitList />

        {/* Category Breakdown */}
        {categoryStats.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Category Performance</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categoryStats.map((cat) => (
                <div
                  key={cat.category}
                  className="rounded-lg border p-4 space-y-2"
                  style={{
                    borderLeftWidth: "4px",
                    borderLeftColor: cat.color,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{cat.category}</h3>
                    <span
                      className="text-xs font-medium px-2 py-1 rounded-full"
                      style={{
                        backgroundColor: `${cat.color}20`,
                        color: cat.color,
                      }}
                    >
                      {cat.count} habits
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold">{cat.completionRate}%</div>
                    <p className="text-xs text-muted-foreground">
                      Completion rate (last 30 days)
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t py-6 md:py-0">
        <div className="container flex h-14 items-center justify-center text-sm text-muted-foreground">
          Built with Next.js, Tailwind CSS, and AI. Track your habits, reach your goals.
        </div>
      </footer>
    </div>
  )
}
