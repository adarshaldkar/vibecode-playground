# ⚡ VibeCoder — AI-Powered Cloud Web IDE

<p align="center">
  <img src="public/login.svg" alt="VibeCoder Logo" width="220" />
</p>

**VibeCoder** is a next-generation, high-performance browser-based cloud IDE built with **Next.js 15 App Router**, **WebContainers**, **Monaco Editor**, and **Gemini 1.5 Flash**. It runs fully functional server-side and client-side applications (React, Vue, Hono, Angular, Express, and Next.js) directly inside a browser sandbox, complete with an interactive terminal, multi-tab layout, local theme selector, AI explainers, error debugging, and public sharing.

---

## 🚀 Key Features

*   🔐 **OAuth Credentials Login**: Streamlined GitHub & Google sign-in using NextAuth (v5).
*   📦 **WebContainer Sandbox**: Boots isolated browser runtimes in milliseconds. Mounts files, installs dependencies (`npm install`), and serves live previews in an embedded iframe.
*   💾 **Prisma + MongoDB Persistence**: Project playgrounds are stored and updated in a secure MongoDB Atlas cluster.
*   🚀 **GitHub Repository Import**: Clone public repositories directly into VibeCoder by pasting a GitHub URL. Automatically parses and loads the files.
*   💡 **Context-Aware AI Code Completions**: Powered by Gemini 1.5 Flash. Triggers automatically on code syntax patterns (e.g. `;`, `{`, `.`) or via `Ctrl + Space`, executing suggestions in under **0.8 seconds**.
*   🔧 **"AI Fix This Error" Patcher**: Scans terminal outputs for runtime/compile errors and suggests a single-click auto-patch for your files.
*   📖 **AI README Generator**: Generates and inserts a professional Markdown description based on a static analysis of up to 20 code files.
*   🎨 **6 Premium Editor Themes**: Dracula, Tokyo Night, Nord, Solarized Dark, Monokai, and VS Dark. Persisted using `localStorage`.
*   🔗 **Public Sharing View (`/share/[token]`)**: Creates public sharing tokens to send read-only editor links of your projects to friends or developers.
*   ⏱️ **Boot Instrumentation**: Measures cold boots and warm reconnect times to track WebContainer HMR performance.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 15.5 (App Router), React 19, TypeScript |
| **Styles & UI** | TailwindCSS 4, ShadCN UI, Lucide Icons |
| **Sandbox Runtime** | WebContainers API (@webcontainer/api) |
| **Monaco Editor** | @monaco-editor/react (Fully configured theme definitions) |
| **Interactive Terminal** | xterm.js (@xterm/xterm, fit, search, web-links addons) |
| **ORM & Database** | Prisma ORM, MongoDB Atlas |
| **AI LLM Engine** | Gemini 1.5 Flash API (Google Generative AI) |

---

## ⚡ Performance Metrics

VibeCoder has been instrumented and stress-tested to track core metrics:

*   **Lines of Code**: ~17,758 lines across 142 source files.
*   **Cold Boot Time**: ~15.4 seconds (WebContainer setup + mounting + npm install).
*   **Warm Reconnect Time**: **5 milliseconds** (Instant server hot reload).
*   **AI Autocomplete Latency**: **~0.6 - 1.1 seconds** (via Gemini 1.5 Flash).
*   *For details, view the full benchmark report:* [VIBECODE_METRICS.md](VIBECODE_METRICS.md).

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/adarshaldkar/vibecode-playground.git
cd vibecode-playground
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
Create a `.env.local` file in the root folder:
```env
AUTH_SECRET=your_auth_secret  # Run 'npx auth secret' to generate
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_secret
AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_secret
DATABASE_URL="mongodb+srv://..."  # MongoDB Atlas connection string
NEXTAUTH_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key  # Get a free key at Google AI Studio
```

### 4. Build database client
Generate the Prisma Client with compatible bindings:
```bash
npx prisma@6 generate
```

### 5. Run the Local Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser and sign in!

---

## 🎯 Keyboard Shortcuts

*   `Ctrl + Space`: Trigger context-aware AI suggestion
*   `Tab`: Accept highlighted inline completion suggestion
*   `Escape`: Reject inline suggestions
*   `Ctrl + S`: Save file to WebContainer sandbox and trigger preview HMR (Hotswapping)

---

## 📋 Project Roadmap

*   [x] Google & GitHub Auth via NextAuth v5
*   [x] 6 Sandbox stack templates (React, NextJS, Express, Vue, Hono, Angular)
*   [x] Monaco Editor Theme Engines ( Dracula, Tokyo Night, Nord, Solarized, Monokai)
*   [x] WebContainers + Interactive Terminal + HMR live preview
*   [x] Context-aware AI Chat panel + Inline autocomplete suggestions
*   [x] Save/load playground state to MongoDB Atlas Database
*   [x] AI README.md Generator & File Injector
*   [x] Automated terminal error scanner & code repairer
*   [x] GitHub public repository import logic
*   [x] Read-only public sharing system (`/share/[token]`)
*   [ ] Real-time cursor/editor collaboration (WebSockets/Yjs)
*   [ ] One-click sandbox deploy to Vercel/Netlify

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
