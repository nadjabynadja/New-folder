import { Habit, CompletionRecord } from './types'
import { format, subDays } from 'date-fns'

export interface AICoachRequest {
  query: string
  habits: Habit[]
}

export interface AICoachResponse {
  message: string
  error?: string
}

// Generate context summary for AI
export function generateHabitContext(habits: Habit[]): string {
  if (habits.length === 0) {
    return 'The user has no habits tracked yet.'
  }

  const today = format(new Date(), 'yyyy-MM-dd')
  const last7Days = Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), i), 'yyyy-MM-dd')
  )

  const habitSummaries = habits.map((habit) => {
    const recentCompletions = habit.completions.filter((c) =>
      last7Days.includes(c.date)
    ).length

    const totalCompletions = habit.completions.length
    const currentStreak = calculateStreak(habit)

    return `- ${habit.name} (${habit.category}): ${recentCompletions}/7 days completed recently, ${currentStreak} day streak, ${totalCompletions} total completions`
  })

  return `Current Habits:\n${habitSummaries.join('\n')}`
}

// Calculate current streak for a habit
export function calculateStreak(habit: Habit): number {
  if (habit.completions.length === 0) return 0

  const sortedCompletions = [...habit.completions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  let streak = 0
  let currentDate = new Date()

  // For daily habits
  if (habit.frequency.type === 'daily') {
    for (let i = 0; i < 365; i++) {
      const dateStr = format(currentDate, 'yyyy-MM-dd')
      const hasCompletion = sortedCompletions.some((c) => c.date === dateStr)

      if (hasCompletion) {
        streak++
      } else if (i === 0) {
        // If today isn't complete, check yesterday
        currentDate = subDays(currentDate, 1)
        continue
      } else {
        break
      }

      currentDate = subDays(currentDate, 1)
    }
  }

  // For weekly habits
  if (habit.frequency.type === 'weekly' && habit.frequency.weeklyTarget) {
    // Count weeks where target was met
    const target = habit.frequency.weeklyTarget
    let weekStart = new Date()

    for (let week = 0; week < 52; week++) {
      const weekDays = Array.from({ length: 7 }, (_, i) =>
        format(subDays(weekStart, i), 'yyyy-MM-dd')
      )

      const weekCompletions = sortedCompletions.filter((c) =>
        weekDays.includes(c.date)
      ).length

      if (weekCompletions >= target) {
        streak++
        weekStart = subDays(weekStart, 7)
      } else {
        break
      }
    }
  }

  // For custom habits (specific days)
  if (habit.frequency.type === 'custom' && habit.frequency.customDays) {
    const customDays = habit.frequency.customDays

    for (let i = 0; i < 365; i++) {
      const dayOfWeek = currentDate.getDay()

      // Only check if this is one of the custom days
      if (customDays.includes(dayOfWeek)) {
        const dateStr = format(currentDate, 'yyyy-MM-dd')
        const hasCompletion = sortedCompletions.some((c) => c.date === dateStr)

        if (hasCompletion) {
          streak++
        } else if (streak === 0 && i < 7) {
          // Grace period for current week
          currentDate = subDays(currentDate, 1)
          continue
        } else {
          break
        }
      }

      currentDate = subDays(currentDate, 1)
    }
  }

  return streak
}

// Get longest streak from all completions
export function getLongestStreak(habit: Habit): number {
  if (habit.completions.length === 0) return 0

  const sortedCompletions = [...habit.completions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  let longestStreak = 0
  let currentStreak = 1

  for (let i = 1; i < sortedCompletions.length; i++) {
    const prevDate = new Date(sortedCompletions[i - 1].date)
    const currDate = new Date(sortedCompletions[i].date)
    const diffDays = Math.floor(
      (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (diffDays === 1) {
      currentStreak++
    } else {
      longestStreak = Math.max(longestStreak, currentStreak)
      currentStreak = 1
    }
  }

  return Math.max(longestStreak, currentStreak)
}

// Call AI API (will be used by the API route)
export async function callGroqAPI(
  query: string,
  habitContext: string
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY

  if (!apiKey) {
    // Mock fallback responses
    return getMockResponse(query)
  }

  try {
    const Groq = (await import('groq-sdk')).default
    const groq = new Groq({ apiKey })

    const systemPrompt = `You are an encouraging, insightful habit coach. Analyze the user's habit tracking data and provide personalized, actionable advice. Be concise, motivational, and focus on small wins and specific strategies. Provide 2-4 short, bullet-point suggestions.`

    const userPrompt = `${habitContext}\n\nUser Question: ${query}`

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      model: 'llama-3.1-70b-versatile',
      temperature: 0.7,
      max_tokens: 500,
    })

    return completion.choices[0]?.message?.content || 'No response generated.'
  } catch (error) {
    console.error('Groq API error:', error)
    return getMockResponse(query)
  }
}

// Mock responses when API key is not available
function getMockResponse(query: string): string {
  const lowerQuery = query.toLowerCase()

  if (lowerQuery.includes('streak') || lowerQuery.includes('consistent')) {
    return `Great question about building consistency! Here are some evidence-based strategies:

• **Start Small**: If you're struggling, reduce the habit to just 2 minutes. It's better to do a tiny version daily than skip entirely.

• **Stack Your Habits**: Link new habits to existing ones. For example, "After I pour my morning coffee, I'll do 5 push-ups."

• **Track Visually**: You're already tracking here - keep that streak alive! Studies show visual progress is incredibly motivating.

• **Prepare Your Environment**: Make good habits obvious and easy. Lay out workout clothes the night before, prep healthy snacks, etc.

Remember: Missing one day doesn't break your progress. Just get back on track tomorrow!`
  }

  if (lowerQuery.includes('motivat') || lowerQuery.includes('slack')) {
    return `Feeling unmotivated is totally normal! Here's how to reignite your drive:

• **Reconnect with Your Why**: Write down WHY this habit matters to you personally. Read it daily.

• **Celebrate Small Wins**: Every single completion counts. Give yourself credit for showing up, even imperfectly.

• **Find an Accountability Partner**: Share your goals with someone who will check in on your progress.

• **Mix It Up**: If a habit feels stale, add variety. Different workout types, new learning resources, etc.

You've already built some great habits - that proves you can do this! 💪`
  }

  if (lowerQuery.includes('time') || lowerQuery.includes('busy')) {
    return `Time management is key! Here's how to fit habits into a busy schedule:

• **Time-Block Your Habits**: Schedule them like appointments. Morning routines often have the highest success rate.

• **Use "Habit Stacking"**: Attach new habits to existing ones (after brushing teeth, during lunch break, etc.)

• **Batch Similar Tasks**: Group related habits together to save transition time.

• **Start with ONE**: Don't overwhelm yourself. Master one habit before adding more.

Remember: You don't need more time, you need better priorities. Even 5 minutes daily adds up to 30+ hours per year!`
  }

  // Default response
  return `Based on your habit tracking, here are my recommendations:

• **Review Your Data**: Look at your completion patterns. Which days are strongest? Can you replicate those conditions?

• **Set Clear Triggers**: Every habit needs a specific trigger. "I will [HABIT] at [TIME] in [LOCATION]."

• **Make It Enjoyable**: Pair challenging habits with something you enjoy (music, podcasts, favorite drink).

• **Track Your Feelings**: Add notes about how you feel after completing habits. This builds positive associations.

Keep up the great work! Consistency beats perfection every time. 🌟`
}
