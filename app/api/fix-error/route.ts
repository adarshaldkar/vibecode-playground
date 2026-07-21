import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { errorText, fileContent, fileName, language } = body

    if (!errorText || !fileContent) {
      return NextResponse.json({ error: "Missing errorText or fileContent" }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 })
    }

    const prompt = `You are an expert ${language || "JavaScript"} developer. A user has an error in their code and needs it fixed.

**Error from terminal:**
\`\`\`
${errorText.slice(0, 2000)}
\`\`\`

**Current file (${fileName || "file"}):**
\`\`\`${language || "javascript"}
${fileContent.slice(0, 4000)}
\`\`\`

**Your task:**
1. Identify the exact cause of this error
2. Fix the code
3. Return the COMPLETE fixed file content — not just the changed lines
4. Add a brief comment explaining what you fixed

**Rules:**
- Return ONLY the fixed code, no explanations outside the code
- Preserve all existing functionality
- Keep the same code style and formatting
- Do NOT wrap in markdown code fences

Fixed code:`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1, // Very deterministic for bug fixes
            maxOutputTokens: 8192,
          },
        }),
      }
    )

    if (!response.ok) {
      const errorData = await response.text()
      console.error("Gemini API error:", errorData)
      return NextResponse.json({ error: "AI service error" }, { status: 500 })
    }

    const data = await response.json()
    let fixedCode = data?.candidates?.[0]?.content?.parts?.[0]?.text || ""

    // Strip markdown code fences if AI adds them anyway
    if (fixedCode.includes("```")) {
      const match = fixedCode.match(/```[\w]*\n?([\s\S]*?)```/)
      if (match) fixedCode = match[1].trim()
    }

    // Generate a human-readable explanation of what changed
    const explainPrompt = `In one sentence, explain what error was fixed in this code. Error was: "${errorText.slice(0, 200)}". Be brief and specific.`
    
    let explanation = "Fixed the error in your code."
    try {
      const explainRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: explainPrompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 100 },
          }),
        }
      )
      if (explainRes.ok) {
        const explainData = await explainRes.json()
        explanation = explainData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || explanation
      }
    } catch { /* ignore explanation errors */ }

    return NextResponse.json({
      fixedCode,
      explanation,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("Fix error route failed:", error)
    return NextResponse.json({ error: "Internal server error", message: error.message }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ status: "AI Fix Error API is running" })
}
