# VibeCoder — Full Enhancement Implementation Plan

> YouTube-ready, production-grade upgrade of VibeCoder IDE

---

## 📊 Project Metrics Baseline

| Metric | Value | Notes |
|--------|-------|-------|
| **Lines of Code** | ~17,758 | 142 source files |
| **Templates available** | 2 working (React-TS, Next.js) | Others (Express, Vue, Hono, Angular) have broken paths |
| **Boot time** | ~15–45s | Measured live via browser |
| **File explorer limit** | ~50–150 items | No virtualization |
| **AI suggestion latency** | ∞ (broken — Ollama required) | Switching to Gemini |

---

## 🐛 Phase 1 — Bug Fixes

### 1.1 AI Code Suggestion → Switch to Gemini
- **File**: `app/api/code-suggestion/route.ts`
- **Problem**: Calls `localhost:11434` (Ollama) — fails silently if Ollama isn't running
- **Fix**: Replace Ollama call with Gemini Flash API (same key already in `.env.local`)
- **Bonus**: Add streaming for faster perceived response

### 1.2 WebContainer COOP/COEP Headers
- **File**: `next.config.ts`
- **Status**: Headers ARE set correctly ✅ — this is NOT broken
- **Action**: Verify via browser subagent — open `localhost:3000` and test playground boot

### 1.3 Template Loading — Fix Missing Starters
- **File**: `lib/template.ts` + `vibecode-starters/`
- **Problem**: Only `react-ts` and `nextjs-new` folders exist. Express, Vue, Hono, Angular paths are broken
- **Fix**: Create stub starter templates for Express, Vue, Hono, Angular in `vibecode-starters/`

### 1.4 Fix `.env.local` Duplicate Key
- **File**: `.env.local`
- **Problem**: `GEMINI_API_KEY` defined twice (line 8 + line 26 with trailing space)
- **Fix**: Remove the duplicate

---

## 🧩 Phase 2 — UI Shell Completions

### 2.1 GitHub Import (currently a dead button)
- **File**: `features/dashboard/components/add-repo.tsx`
- **Add**: Click handler → Modal with GitHub repo URL input → Fetch repo tree via GitHub API → Load files into new playground
- **Scope**: Public repos only (no auth token needed for read)

### 2.2 Multi-tab Editor
- **Files**: `features/playground/hooks/useFileExplorer.tsx`, `playground-editor.tsx`
- **Status**: `openFiles` array exists in Zustand store but no tab UI
- **Fix**: Render a tab bar above editor showing open files, with close buttons

---

## 🚀 Phase 3 — YouTube Wow Features

### 3.1 "AI Fix This Error" Button in Terminal
- When terminal output contains words like `Error`, `failed`, `Cannot find` — show a floating **"Fix with AI"** button
- Click → Sends error + current file to Gemini → AI patches the file → Diff shown

### 3.2 Playground Public Sharing
- Add `isPublic` + `shareToken` to Prisma `Playground` model
- New route `/share/[token]` → read-only playground view
- Dashboard: "Share" button generates a link

### 3.3 AI Explain Selected Code
- In Monaco editor: select code → right-click context menu → "Explain with AI"
- Opens AI Chat side panel pre-loaded with the selected code and explanation request

### 3.4 Custom Editor Themes
- Add theme picker in playground header
- 6 themes: VS Dark, Dracula, Tokyo Night, Nord, Solarized, Monokai
- Persisted in localStorage

### 3.5 AI-Generated README
- Button in playground header: "Generate README"
- Sends all file names + code to Gemini → Generates a beautiful `README.md`
- Inserts it directly into the file explorer

### 3.6 Live Preview Auto-Reload on Save
- `Ctrl+S` saves file → triggers hot reload in preview iframe
- Add a save indicator in status bar ("Saved ✓")

### 3.7 Boot Time Instrumentation
- Add a `performance.now()` timer that starts on template click and ends when `serverUrl` is set
- Display boot time in the preview panel: "Ready in 23.4s"

---

## 📏 Metrics .md File

A dedicated `VIBECODE_METRICS.md` will be created at the root of the project tracking:
- Boot time (measured live by browser subagent)
- LOC count (auto-counted)
- File explorer stress test result
- AI response latency (Gemini vs Ollama comparison)

---

## 🔢 Implementation Order

```
[P1] Fix AI suggestion → Gemini        (code-suggestion/route.ts)
[P1] Fix .env duplicate                 (.env.local)
[P1] Create missing starter templates   (vibecode-starters/)
[P2] Multi-tab editor UI               (playground-editor.tsx + zustand store)
[P2] GitHub Import modal               (add-repo.tsx)
[P3] Boot time instrumentation         (useWebContainer.ts + preview component)
[P3] AI Fix This Error                 (terminal.tsx + new API route)
[P3] Custom editor themes              (playground-editor.tsx + header)
[P3] AI Explain selected code          (playground-editor.tsx + ai-chat)
[P3] AI README generator              (new component + API)
[P3] Public sharing                    (schema + new page)
[P3] Live Preview auto-reload on save  (editor + webcontainer)
[VERIFY] Browser subagent test run     (open localhost, time boot, click around)
[OUTPUT] VIBECODE_METRICS.md           (root of project)
```

---

## ✅ Verification Plan

1. `npm run dev` → open browser subagent → navigate to `localhost:3000`
2. Click template → time boot → record in metrics
3. Test AI suggestion (Ctrl+Space) → verify Gemini responds
4. Test GitHub import → enter a real public repo URL
5. Test "AI Fix This Error" by deliberately breaking code
6. Generate README → verify it appears in file tree
7. Screenshot final result for YouTube thumbnail!
