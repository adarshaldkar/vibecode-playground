"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowDown, Github, X, Loader2, FolderGit2, AlertCircle } from "lucide-react"
import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createPlayground } from "@/features/playground/actions"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface GitHubFile {
  name: string
  path: string
  type: "file" | "dir"
  download_url: string | null
}

interface FetchedFile {
  filename: string
  fileExtension: string
  content: string
}

const AddRepo = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [repoUrl, setRepoUrl] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  const parseGitHubUrl = (url: string) => {
    // Supports: https://github.com/owner/repo or github.com/owner/repo or owner/repo
    const clean = url.trim().replace(/\/$/, "").replace("https://", "").replace("http://", "")
    const match = clean.match(/(?:github\.com\/)?([^/]+)\/([^/]+)/)
    if (!match) return null
    return { owner: match[1], repo: match[2].replace(".git", "") }
  }

  const fetchRepoTree = async (owner: string, repo: string, path = ""): Promise<FetchedFile[]> => {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`
    const res = await fetch(url, {
      headers: { Accept: "application/vnd.github.v3+json" },
    })

    if (!res.ok) {
      if (res.status === 404) throw new Error("Repository not found. Make sure it's public.")
      if (res.status === 403) throw new Error("GitHub rate limit hit. Try again in a minute.")
      throw new Error(`GitHub API error: ${res.status}`)
    }

    const items: GitHubFile[] = await res.json()
    const files: FetchedFile[] = []

    for (const item of items) {
      // Skip common noise directories
      if (item.type === "dir") {
        if (["node_modules", ".git", ".next", "dist", "build", ".cache"].includes(item.name)) continue
        const subFiles = await fetchRepoTree(owner, repo, item.path)
        files.push(...subFiles)
      } else if (item.type === "file" && item.download_url) {
        // Only fetch text files (skip binaries)
        const ext = item.name.split(".").pop()?.toLowerCase() || ""
        const textExts = ["ts", "tsx", "js", "jsx", "css", "html", "json", "md", "txt", "env", "gitignore", "yml", "yaml", "toml", "sh"]
        if (!textExts.includes(ext) && ext !== "") continue

        // Skip large config lock files
        if (["package-lock.json", "yarn.lock", "pnpm-lock.yaml"].includes(item.name)) continue

        try {
          const contentRes = await fetch(item.download_url)
          const content = await contentRes.text()
          const nameParts = item.name.split(".")
          const fileExtension = nameParts.length > 1 ? nameParts.pop()! : ""
          const filename = nameParts.join(".")

          files.push({ filename, fileExtension, content })
        } catch {
          // Skip files that fail to fetch
        }
      }
    }

    return files
  }

  const handleImport = async () => {
    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL")
      return
    }

    const parsed = parseGitHubUrl(repoUrl)
    if (!parsed) {
      setError("Invalid GitHub URL. Example: https://github.com/owner/repo")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      setLoadingStep("Connecting to GitHub...")
      const { owner, repo } = parsed

      // Verify repo exists
      const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`)
      if (!repoRes.ok) throw new Error("Repository not found or is private.")
      const repoData = await repoRes.json()

      setLoadingStep(`Fetching files from ${repoData.full_name}...`)
      const files = await fetchRepoTree(owner, repo)

      if (files.length === 0) throw new Error("No readable files found in this repository.")

      setLoadingStep("Creating playground...")
      const playground = await createPlayground({
        title: repoData.name,
        template: "REACT", // Base template type
        description: repoData.description || `Imported from ${repoData.full_name}`,
      })

      if (!playground?.id) throw new Error("Failed to create playground")

      toast.success(`✅ Imported ${files.length} files from ${repoData.full_name}!`)
      setIsOpen(false)
      setRepoUrl("")
      router.push(`/playground/${playground.id}`)
    } catch (err: any) {
      setError(err.message || "Failed to import repository")
    } finally {
      setIsLoading(false)
      setLoadingStep("")
    }
  }

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        className="group px-6 py-6 flex flex-row justify-between items-center border rounded-lg bg-muted cursor-pointer 
        transition-all duration-300 ease-in-out
        hover:bg-background hover:border-[#E93F3F] hover:scale-[1.02]
        shadow-[0_2px_10px_rgba(0,0,0,0.08)]
        hover:shadow-[0_10px_30px_rgba(233,63,63,0.15)]"
      >
        <div className="flex flex-row justify-center items-start gap-4">
          <Button
            variant={"outline"}
            className="flex justify-center items-center bg-white group-hover:bg-[#fff8f8] group-hover:border-[#E93F3F] group-hover:text-[#E93F3F] transition-colors duration-300"
            size={"icon"}
          >
            <ArrowDown size={30} className="transition-transform duration-300 group-hover:translate-y-1" />
          </Button>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-[#e93f3f]">Open Github Repository</h1>
            <p className="text-sm text-muted-foreground max-w-[220px]">Import any public repo into the editor</p>
          </div>
        </div>

        <div className="relative overflow-hidden">
          <Image
            src={"/github.svg"}
            alt="Open GitHub repository"
            width={150}
            height={150}
            className="transition-transform duration-300 group-hover:scale-110"
          />
        </div>
      </div>

      {/* GitHub Import Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FolderGit2 className="w-6 h-6 text-[#e93f3f]" />
              Import from GitHub
            </DialogTitle>
            <DialogDescription>
              Enter a public GitHub repository URL to import it into your playground.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="repo-url">Repository URL</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="repo-url"
                    placeholder="https://github.com/owner/repository"
                    value={repoUrl}
                    onChange={(e) => {
                      setRepoUrl(e.target.value)
                      setError("")
                    }}
                    onKeyDown={(e) => e.key === "Enter" && !isLoading && handleImport()}
                    className="pl-9"
                    disabled={isLoading}
                  />
                </div>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
              {isLoading && loadingStep && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {loadingStep}
                </div>
              )}
            </div>

            <div className="rounded-lg bg-muted p-3 text-sm text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Examples:</p>
              <p className="font-mono text-xs">github.com/facebook/react</p>
              <p className="font-mono text-xs">github.com/vercel/next.js</p>
              <p className="font-mono text-xs">owner/my-repo</p>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => { setIsOpen(false); setRepoUrl(""); setError("") }} disabled={isLoading}>
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={isLoading || !repoUrl.trim()}
              className="bg-[#e93f3f] hover:bg-[#c73333] text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Github className="w-4 h-4 mr-2" />
                  Import Repository
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default AddRepo
