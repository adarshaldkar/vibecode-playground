import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { files, projectName, template } = body

    if (!files || !Array.isArray(files)) {
      return NextResponse.json({ error: "Missing files array" }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 })
    }

    // Build a summary of the project files (first 200 chars of each file)
    const fileSummary = files
      .slice(0, 20) // Max 20 files
      .map((f: { filename: string; fileExtension: string; content: string }) =>
        `**${f.filename}.${f.fileExtension}**:\n${(f.content || "").slice(0, 300)}`
      )
      .join("\n\n---\n\n")

    const prompt = `You are a technical writer. Generate a professional, beautiful README.md for this project.

**Project Name:** ${projectName || "My Project"}
**Template/Framework:** ${template || "Unknown"}

**Project Files:**
${fileSummary}

**Generate a complete README.md with these sections:**
1. Project title with an emoji
2. A one-line description
3. ✨ Features list (infer from the code)
4. 🚀 Getting Started (installation + run commands)
5. 📁 Project Structure (file tree)
6. 🛠️ Tech Stack (infer from imports and package.json)
7. 📄 License (MIT)

**Rules:**
- Use proper markdown formatting
- Make it look professional and complete
- Use emojis tastefully
- Infer actual details from the code — don't make up fake features
- Keep it concise but informative
- Output ONLY the README.md content, no extra text

README.md:`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 2048,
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
    let readme = data?.candidates?.[0]?.content?.parts?.[0]?.text || ""

    // Strip code fences if AI wraps in markdown
    if (readme.startsWith("```markdown")) {
      readme = readme.replace(/^```markdown\n/, "").replace(/\n```$/, "")
    } else if (readme.startsWith("```")) {
      readme = readme.replace(/^```\n/, "").replace(/\n```$/, "")
    }

    return NextResponse.json({
      readme: readme.trim(),
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("README generator error:", error)
    return NextResponse.json({ error: "Internal server error", message: error.message }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ status: "AI README Generator API is running" })
}
