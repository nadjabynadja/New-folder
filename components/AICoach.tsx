"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Sparkles, Send, Loader2 } from "lucide-react"
import { useStore } from "@/lib/store"
import { generateHabitContext } from "@/lib/ai-service"

export function AICoach() {
  const habits = useStore((state) => state.habits)
  const [query, setQuery] = useState("")
  const [response, setResponse] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!query.trim()) return

    setLoading(true)
    setError(null)
    setResponse("")

    try {
      const habitContext = generateHabitContext(habits)

      const res = await fetch("/api/ai-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          habitContext,
        }),
      })

      if (!res.ok) {
        throw new Error("Failed to get response from AI coach")
      }

      const data = await res.json()
      setResponse(data.message)
      setQuery("")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      )
    } finally {
      setLoading(false)
    }
  }

  const quickPrompts = [
    "I'm struggling with consistency. Any tips?",
    "How can I build better habits?",
    "I keep missing my workouts. Help!",
    "Suggest ways to improve my routine",
  ]

  const handleQuickPrompt = (prompt: string) => {
    setQuery(prompt)
  }

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Habit Coach
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Ask me anything about your habits, streaks, or how to improve your
          routine. I'll provide personalized suggestions based on your data.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., I'm slacking on my morning routine. What should I do?"
            rows={3}
            disabled={loading}
          />

          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <Button
                key={prompt}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickPrompt(prompt)}
                disabled={loading}
                className="text-xs"
              >
                {prompt}
              </Button>
            ))}
          </div>

          <Button type="submit" disabled={loading || !query.trim()} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Thinking...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Ask AI Coach
              </>
            )}
          </Button>
        </form>

        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {response && (
          <div className="space-y-2 rounded-lg border bg-muted/50 p-4">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <div className="prose prose-sm dark:prose-invert max-w-none flex-1">
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {response}
                </div>
              </div>
            </div>
          </div>
        )}

        {!response && !loading && !error && (
          <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
            Your AI coach is ready to help! Ask a question to get started.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
