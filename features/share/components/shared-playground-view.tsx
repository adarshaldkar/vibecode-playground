"use client"

import { useState } from "react"
import Editor from "@monaco-editor/react"
import { FileText, Copy, Code2, ExternalLink, User, Calendar, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface SharedFile {
  filename: string
  fileExtension: string
  content: string
}

interface SharedPlayground {
  id: string
  title: string
  description: string | null
  template: string
  createdAt: Date
  templateFiles: {
    id: string
    content: any
  }[]
  user: {
    name: string | null
    image: string | null
  }
}

interface SharedPlaygroundViewProps {
  playground: SharedPlayground
}

function flattenFiles(content: any): SharedFile[] {
  const files: SharedFile[] = []

  function traverse(items: any[]) {
    for (const item of items || []) {
      if (item.folderName) {
        traverse(item.items || [])
      } else if (item.filename) {
        files.push({
          filename: item.filename,
          fileExtension: item.fileExtension || "",
          content: item.content || "",
        })
      }
    }
  }

  if (content?.items) traverse(content.items)
  return files
}

const LANG_MAP: Record<string, string> = {
  ts: "typescript", tsx: "typescript", js: "javascript",
  jsx: "javascript", css: "css", html: "html",
  json: "json", md: "markdown", py: "python",
}

export function SharedPlaygroundView({ playground }: SharedPlaygroundViewProps) {
  const templateContent = playground.templateFiles[0]?.content as any
  const files = flattenFiles(templateContent)
  const [selectedFile, setSelectedFile] = useState<SharedFile>(files[0] || { filename: "empty", fileExtension: "", content: "" })

  const copyCode = () => {
    navigator.clipboard.writeText(selectedFile.content)
    toast.success("Code copied to clipboard!")
  }

  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success("Share link copied!")
  }

  const language = LANG_MAP[selectedFile.fileExtension] || "plaintext"

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Top Bar */}
      <header className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-red-500" />
            <span className="font-bold text-sm text-zinc-100">VibeCoder</span>
          </div>
          <span className="text-zinc-600">/</span>
          <span className="text-sm font-medium text-zinc-300">{playground.title}</span>
          <Badge variant="outline" className="text-xs border-red-500/30 text-red-400 gap-1">
            <Lock className="h-3 w-3" />
            Read-only
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Author */}
          <div className="flex items-center gap-2 text-xs text-zinc-500 mr-4">
            <User className="h-3 w-3" />
            {playground.user.name || "Anonymous"}
          </div>

          <Button size="sm" variant="outline" onClick={copyCode} className="border-zinc-700 text-zinc-300 hover:text-zinc-100 text-xs h-7">
            <Copy className="h-3 w-3 mr-1" />
            Copy
          </Button>
          <Button size="sm" variant="outline" onClick={copyShareLink} className="border-zinc-700 text-zinc-300 hover:text-zinc-100 text-xs h-7">
            <ExternalLink className="h-3 w-3 mr-1" />
            Share Link
          </Button>
          <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white text-xs h-7" asChild>
            <a href="/">Try VibeCoder →</a>
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* File Sidebar */}
        <aside className="w-52 border-r border-zinc-800 bg-zinc-950 flex flex-col">
          <div className="px-3 py-3 border-b border-zinc-800">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Files</p>
          </div>
          <div className="flex-1 overflow-y-auto py-1">
            {files.map((file, i) => (
              <button
                key={i}
                onClick={() => setSelectedFile(file)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs transition-colors ${
                  selectedFile.filename === file.filename && selectedFile.fileExtension === file.fileExtension
                    ? "bg-zinc-800 text-zinc-100"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                }`}
              >
                <FileText className="h-3 w-3 flex-shrink-0 text-zinc-500" />
                <span className="truncate">{file.filename}{file.fileExtension ? `.${file.fileExtension}` : ""}</span>
              </button>
            ))}
          </div>

          {/* Project info */}
          <div className="border-t border-zinc-800 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Calendar className="h-3 w-3" />
              {new Date(playground.createdAt).toLocaleDateString()}
            </div>
            <Badge variant="outline" className="text-xs border-zinc-700 text-zinc-400 w-full justify-center">
              {playground.template}
            </Badge>
          </div>
        </aside>

        {/* Editor Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* File tab */}
          <div className="border-b border-zinc-800 px-4 py-2 flex items-center gap-2 bg-zinc-950/50">
            <FileText className="h-3.5 w-3.5 text-zinc-500" />
            <span className="text-xs text-zinc-300">
              {selectedFile.filename}{selectedFile.fileExtension ? `.${selectedFile.fileExtension}` : ""}
            </span>
            <Badge variant="outline" className="text-xs border-zinc-700 text-zinc-500 ml-auto">
              {language}
            </Badge>
          </div>

          {/* Monaco Editor — read-only */}
          <div className="flex-1">
            <Editor
              height="100%"
              value={selectedFile.content}
              language={language}
              theme="vs-dark"
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                wordWrap: "on",
                contextmenu: false,
                folding: true,
                renderLineHighlight: "none",
                cursorStyle: "line",
                hideCursorInOverviewRuler: true,
                overviewRulerBorder: false,
                padding: { top: 16, bottom: 16 },
              }}
            />
          </div>
        </main>
      </div>

      {/* Watermark CTA */}
      <footer className="border-t border-zinc-800 px-6 py-3 bg-zinc-950 flex items-center justify-between">
        <p className="text-xs text-zinc-600">
          Shared via <span className="text-red-500 font-medium">VibeCoder</span> — the AI-powered cloud IDE
        </p>
        <a href="/" className="text-xs text-zinc-500 hover:text-red-400 transition-colors">
          Create your own playground →
        </a>
      </footer>
    </div>
  )
}
