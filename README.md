# RepoSage UI

> Frontend interface for the **RepoSage** AI Code Understanding Platform.
> Built with **Next.js 16**, **Tailwind CSS**, and **TypeScript**.

RepoSage UI connects to two backend services:
- **RepoSage Runtime** (`port 8000`) — LangGraph AI agent for chat & retrieval
- **RepoSage Parser** (`port 8001`) — 6-stage code indexing pipeline

All browser calls go through Next.js API route handlers (BFF pattern) —
no CORS issues, no secrets exposed to the browser.

---

## Prerequisites

- Node.js 18+
- Both backend services running (see below)

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/theviditjain/reposage-platform.git
cd reposage-platform
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
# Edit .env.local if your backends run on different ports
```

`.env.local` defaults:
```env
REPOSAGE_API_URL=http://localhost:8000   # RepoSage Runtime (JARVIS_API_URL also supported as fallback)
PARSER_API_URL=http://localhost:8001     # RepoSage Parser
```

### 3. Start the backend services

**Terminal 1 — RepoSage Runtime:**
```bash
cd ../RepoSage
$env:PYTHONPATH = "src"          # PowerShell
# export PYTHONPATH=src          # bash/zsh
uvicorn app:app --port 8000 --reload
```

**Terminal 2 — RepoSage Parser API:**
```bash
cd ../reposage-parser
uvicorn server:app --port 8001 --reload
```

### 4. Start the UI

```bash
npm run dev
# Open http://localhost:3000
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Redirects to `/chat` |
| `/login` | OAuth sign-in page (GitHub & Google) |
| `/chat` | Chat with indexed codebases using SSE streaming (`/chat/[session_id]` for saved sessions) |
| `/index` | Index GitHub repos — triggers the 6-stage pipeline with live progress |
| `/repos` | Browse indexed repository clusters |
| `/graph` | Interactive service dependency graph across indexed repositories |
| `/health` | Live health status of both backends |

---

## Architecture — BFF Pattern

```
Browser (port 3000)
    │
    │  same-origin calls only (/api/*)
    ▼
Next.js API Routes  ◄──── .env.local (backend URLs, server-side only)
    │
    ├──► RepoSage Runtime  :8000  (chat, retrieval, health)
    └──► RepoSage Parser   :8001  (index, job status, repos, graph)
```

React components never call ports 8000 or 8001 directly.
All backend integration is in `src/lib/api/` and `src/app/api/`.

---

## Project Structure

```
src/
├── app/
│   ├── (app)/
│   │   ├── chat/                 # Streaming chat interface (+ [session_id]/)
│   │   ├── graph/page.tsx        # Service dependency graph
│   │   ├── health/page.tsx       # System status dashboard
│   │   ├── index/page.tsx        # Repo indexer UI
│   │   └── repos/page.tsx        # Indexed repos list
│   ├── api/                      # BFF proxy routes (server-side only)
│   │   ├── auth/[...nextauth]/   # NextAuth OAuth route handler
│   │   ├── chat/                 # POST + GET SSE stream
│   │   ├── github/repos/         # GET authenticated user's GitHub repos
│   │   ├── health/               # Aggregated health from both backends
│   │   ├── index/                # POST start job, GET list jobs + status/[job_id]
│   │   ├── parser/repos/graph/   # GET service dependency graph
│   │   └── repos/                # GET list, DELETE by id
│   └── login/page.tsx            # OAuth sign-in page
│
├── components/
│   ├── RepoGraph.tsx             # React Flow dependency graph
│   ├── layout/                   # AppSidebar, ConditionalNavbar, Navbar
│   ├── indexer/                  # PipelineProgress
│   └── chat/                     # ChatMessage, ChatInput
│
├── lib/
│   ├── api/
│   │   ├── reposage-parser.ts    # All calls to RepoSage Parser :8001
│   │   ├── reposage-runtime.ts   # All calls to RepoSage Runtime :8000
│   │   └── errors.ts             # Centralized error handler
│   ├── authSession.ts            # Session types & local storage helper
│   ├── chatCache.ts              # Local chat session cache
│   └── sse/useSSEStream.ts       # EventSource hook for chat streaming
│
├── store/chatStore.ts            # Zustand global state
└── types/index.ts                # TypeScript interfaces (mirrors Pydantic models)
```

---

## Keeping Types in Sync with Backends

When a backend changes its Pydantic models, regenerate TypeScript types:

```bash
# Both backends must be running first
npm run types
```

This fetches `/openapi.json` from both FastAPI servers and generates:
- `src/types/reposage-runtime.gen.ts`
- `src/types/reposage-parser.gen.ts`

---

## Related Repositories

| Repo | Role |
|---|---|
| [RepoSage Runtime](https://github.com/viditjain/jarvis) | LangGraph AI runtime (FastAPI, Neo4j, Milvus, OpenAI) |
| [RepoSage Parser](https://github.com/viditjain/jarvis-parser) | 6-stage code indexing pipeline (FastAPI + CLI) |
| **reposage-platform** | This repo — Next.js frontend |

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS v4 |
| State | Zustand |
| Auth | NextAuth v5 (GitHub & Google OAuth) |
| Graph Visualization | React Flow (`@xyflow/react`) |
| SSE Streaming | Native `EventSource` via custom hook |
| Type Safety | TypeScript strict mode + auto-generated OpenAPI types |
