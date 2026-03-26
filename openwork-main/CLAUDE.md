# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**openwork** is a cross-platform desktop application (Electron + React) that provides a UI for AI agents powered by LangChain/LangGraph and the `deepagents` library. Users interact with agents via a chat or Kanban interface, with support for multiple AI providers (Anthropic, OpenAI, Google Gemini, Ollama).

## Commands

```bash
# Install dependencies (pnpm required)
pnpm install

# Start development server with HMR
npm run dev

# Type checking
npm run typecheck         # Both main + renderer
npm run typecheck:node    # Main process only
npm run typecheck:web     # Renderer only

# Lint and format
npm run lint
npm run format

# Production build (runs typecheck first)
npm run build

# Preview production build
npm run start
```

No test framework is configured — quality is enforced via lint and typecheck in CI.

## Architecture

The app follows a standard Electron three-tier architecture:

```
Main Process  ←→  Preload Bridge  ←→  Renderer (React)
(Node.js)         (IPC types)         (UI + Zustand)
```

### Main Process (`src/main/`)

- **`index.ts`** — App entry point: creates BrowserWindow, registers IPC handlers, initializes DB
- **`agent/runtime.ts`** — Creates DeepAgent instances; selects provider (Anthropic/OpenAI/Google/Ollama) based on model config
- **`agent/system-prompt.ts`** — Base system prompt for agents
- **`agent/local-sandbox.ts`** — Execution sandbox for agent tools
- **`ipc/agent.ts`** — Streams agent events to renderer; handles interrupt/cancel via AbortController
- **`ipc/threads.ts`** — CRUD for conversation threads
- **`ipc/models.ts`** — Provider/model config and API key management
- **`checkpointer/sqljs-saver.ts`** — Per-thread SQLite checkpointing for LangGraph state
- **`db/index.ts`** — SQLite database (sql.js, in-memory + debounced disk saves at 100ms)
- **`storage.ts`** — Persistent storage at `~/.openwork/` (API keys, databases)

### Preload Bridge (`src/preload/index.ts`)

Exposes `window.api` with namespaced methods:
- `api.agent.*` — invoke, stream, interrupt, cancel
- `api.threads.*` — list, get, create, update, delete
- `api.models.*` — providers and model config
- `api.workspace.*` — file operations

### Renderer (`src/renderer/src/`)

- **`App.tsx`** — 3-panel layout: sidebar (threads) | center (chat/kanban) | right panels
- **`lib/store.ts`** — Zustand store: threads, models, providers, UI state
- **`components/chat/`** — Chat interface, message bubbles, streaming markdown, tool rendering
- **`components/kanban/`** — Kanban board for task visualization
- **`components/panels/`** — Right sidebar: Files, Todos, Subagents
- **`components/sidebar/`** — Thread list

### Key Data Flows

**Agent invocation:** User sends message → `ipc/agent.ts` creates DeepAgent → streams events on `agent:stream:{threadId}` → renderer updates in real-time

**Human-in-the-loop:** Agent emits `interrupt` event → renderer shows approval dialog → user decision sent back via `agent:interrupt` IPC

**Persistence:** Thread metadata in main SQLite DB; LangGraph checkpoint state in per-thread SQLite DBs; all stored under `~/.openwork/`

## Code Style

- **Prettier:** No semicolons, single quotes disabled, 100-char line width (see `.prettierrc.yaml`)
- **ESLint:** Flat config (`eslint.config.mjs`) with TypeScript, React, and Prettier plugins
- **Indentation:** 2 spaces, LF line endings, UTF-8

## Design System

Tactical/SCADA-inspired dark theme defined in `src/renderer/src/assets/index.css`:
- Background: `#0D0D0F`, elevated: `#141418`, border: `#2A2A32`
- Status colors: Critical `#E53E3E`, Warning `#F59E0B`, Nominal `#22C55E`, Info `#3B82F6`
- Border radius: 3px
- All styling via Tailwind CSS 4 with CSS custom properties

## Commit Conventions

From `CONTRIBUTING.md`, use conventional commits:
- `feat:` — new feature
- `fix:` — bug fix
- `chore:` — maintenance
- `docs:` — documentation
- `style:` — formatting only
- `refactor:` — code restructuring
- `test:` — tests
