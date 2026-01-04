import { NextRequest, NextResponse } from "next/server"
import { callGroqAPI } from "@/lib/ai-service"

export async function POST(request: NextRequest) {
  try {
    const { query, habitContext } = await request.json()

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query is required and must be a string" },
        { status: 400 }
      )
    }

    const message = await callGroqAPI(query, habitContext || "")

    return NextResponse.json({ message })
  } catch (error) {
    console.error("AI Coach API error:", error)
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    )
  }
}
