# Gemini Context: Openwork

Openwork is a tactical desktop interface for [deepagentsjs](https://github.com/langchain-ai/deepagentsjs), providing a powerful environment for AI agents with direct filesystem access and shell execution capabilities. Built by LangChain, it leverages Electron, React, and LangGraph to create a seamless human-in-the-loop (HITL) agent experience.

## Project Overview

- **Purpose:** A desktop-class agentic IDE/interface that allows AI agents to operate directly on a local workspace.
- **Core Philosophy:** Opinionated harness for "deep agents" that can plan, delegate to subagents, and execute complex tasks with human oversight.
- **Main Technologies:**
    - **Runtime:** Electron (Main + Renderer + Preload architecture)
    - **Frontend:** React 19, TypeScript, Tailwind CSS 4, Radix UI, Zustand
    - **Agent Orchestration:** LangChain, LangGraph, Deepagents
    - **Database/State:** SQL.js (for LangGraph checkpoints), `electron-store` (for settings)
    - **Build System:** `electron-vite`

## Architecture

### Main Process (`src/main`)
- **Entry Point:** `index.ts` initializes the Electron app and database.
- **Agent Runtime:** `agent/runtime.ts` creates the `deepagents` instance. It uses a `LocalSandbox` to bridge the agent with the host system.
- **Sandbox:** `agent/local-sandbox.ts` implements filesystem operations (`ls`, `read`, `write`, `edit`, `glob`, `grep`) and command execution (`execute`) using Node's `child_process`.
- **IPC Handlers:** `ipc/` directory contains handlers for agent communication, thread management, and model configuration.

### Renderer Process (`src/renderer`)
- **UI Structure:** `App.tsx` manages the main layout with resizable panels.
- **Chat Interface:** `components/chat/ChatContainer.tsx` handles the message stream, tool result rendering, and HITL approval UI.
- **State Management:** `lib/store.ts` (Zustand) manages global app state (threads, current thread, UI toggles).
- **Features:** Includes a Kanban board (`components/kanban`) for task visualization and a tabbed file viewer.

### Preload Script (`src/preload`)
- Safely exposes IPC methods to the renderer via `contextBridge`.

## Development Workflows

### Key Commands
- `npm run dev`: Starts the application in development mode with HMR for the renderer.
- `npm run build`: Type-checks and builds the application for production.
- `npm run typecheck`: Runs TypeScript compiler checks for both Node and Web contexts.
- `npm run lint`: Executes ESLint for code quality.
- `npm run format`: Formats the codebase using Prettier.

### Conventions
- **Path Handling:** Always use **fully qualified absolute system paths** for filesystem operations. The agent is explicitly instructed to avoid relative paths to prevent ambiguity.
- **HITL (Human-in-the-Loop):** Sensitive tools like `execute` (shell) MUST require human approval. This is enforced in `src/main/agent/runtime.ts` via `interruptOn: { execute: true }`.
- **Concurrency:** IPC handlers in `src/main/ipc/agent.ts` manage `AbortController` instances per thread to prevent race conditions during streaming.
- **Styling:** Follow the established Tailwind CSS 4 patterns. Use Radix UI primitives for new complex UI components.
- **Testing:** (TODO: Add specific testing instructions if a test suite is established).

## Key Files
- `src/main/agent/system-prompt.ts`: The foundational instructions for the agent, including proactiveness, task management, and tool usage rules.
- `src/main/agent/local-sandbox.ts`: The bridge to the host OS; critical for security and capability.
- `src/renderer/src/lib/thread-context.tsx`: Manages the reactive state of the current chat thread, including message history and streaming data.
- `src/main/db/index.ts`: Database initialization for SQLite-based checkpointing.

## Safety Note
Openwork provides AI agents with direct access to the filesystem and shell. When developing or using the tool, always ensure you are operating within a trusted workspace and review tool calls carefully.
