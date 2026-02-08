# PowerShell Script Manager with AI

> **Date:** 2026-02-08
> **Status:** Approved
> **Scope:** Personal tool (future: team/public)

## Overview

A full-featured AI-powered PowerShell workbench that lets you generate, explain, debug, optimize, execute, and organize PowerShell scripts through a conversational AI interface.

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | Next.js + React + TypeScript + Tailwind CSS | Rich UI, SSR, fast dev |
| Desktop | Tauri | Lightweight Rust wrapper, small binary |
| Backend | Next.js API routes | Runs locally, simple deployment |
| AI | Configurable provider (start with Claude API) | Flexibility, no vendor lock-in |
| Database | SQLite (via Drizzle ORM) | Local, portable, zero setup |
| Editor | Monaco | VS Code engine, syntax highlighting |
| Execution | Node.js child_process → PowerShell | Streaming output, process control |

## Architecture

```
User describes task in chat
        |
AI generates PowerShell script
        |
Script displayed with syntax highlighting
        |
User reviews -> clicks "Run" (with confirmation)
        |
PowerShell executes locally, output streams back
        |
Output shown in chat -> user can ask AI to iterate
        |
Save script to library when satisfied
```

## Feature 1: AI Chat Interface (Core)

The chat is the centerpiece of the app.

### Chat Experience
- Conversational thread — describe what you need in plain English
- AI responds with explanation + PowerShell code block
- Code blocks have action buttons: Copy, Run, Save to Library, Edit
- Output from execution appears inline as a collapsible result block
- Reply with feedback and the AI iterates

### Chat Modes
- **Generate** — "Write a script that finds all files larger than 1GB"
- **Explain** — paste a script, AI breaks it down line by line
- **Debug** — paste a script + error output, AI diagnoses and fixes
- **Optimize** — paste a script, AI suggests performance improvements

### Context Awareness
- AI sees previous messages in the thread
- Script execution output automatically included as context
- Optionally attach files or pipe in scripts from the library

### Conversation History
- All chats saved locally in SQLite
- Searchable by keyword
- Any generated script saveable to library with one click

## Feature 2: Script Library & Organization

### Importing
- **Folder import** — point to a directory, recursively imports .ps1, .psm1, .psd1
- **Git repo import** — clone and import
- **Paste/drop** — drag a file or paste code
- **Save from chat** — one-click save from AI conversations

### Organization
- **Tags** — flexible tagging (e.g. "cleanup", "active-directory", "networking")
- **Auto-tagging** — AI analyzes scripts on import and suggests tags
- **Search** — full-text search across names, content, tags, descriptions
- **AI search** — natural language ("the one that restarts IIS and clears cache")

### Script Metadata
- Name and description (AI-generated if blank)
- Tags
- Created/modified dates
- Version history
- Source (import origin or "generated in chat #123")
- Last run date and result

### Script Detail View
- Syntax-highlighted Monaco editor
- AI-generated summary
- Run button with parameter input fields
- Version history sidebar

## Feature 3: Script Execution Engine

### Execution Flow
1. Script shown with Run button
2. Click Run → confirmation modal with full script preview
3. Optional WhatIf mode toggle (dry run)
4. On confirm → PowerShell process spawns locally
5. Output streams back in real-time (stdout + stderr)
6. Exit code displayed (success/fail indicator)
7. Output auto-fed to AI context for follow-up

### Parameter Handling
- AI detects `param()` blocks and generates input fields
- Fill params in a form before execution
- Params saved with execution history for re-runs

### Safety Layers
- Never auto-execute — always require explicit confirmation
- Configurable timeout (default 60s)
- Kill button to cancel running scripts
- Restricted PowerShell session by default
- Configurable execution policy

### Execution History
- Every run logged: script, params, output, exit code, timestamp, duration
- Searchable and filterable
- One-click re-run of previous executions
- AI can reference past runs

## Feature 4: AI Provider System

### Provider Interface
Abstract AI calls behind a common interface:
- `generateScript(prompt, context) → script`
- `explainScript(script) → explanation`
- `debugScript(script, error) → fix`
- `optimizeScript(script) → improved`
- `suggestTags(script) → tags[]`
- `searchLibrary(query, scripts) → results`

### Supported Providers (planned)
1. Claude API (Anthropic) — initial implementation
2. OpenAI API (GPT-4)
3. Local models (Ollama/LM Studio)
4. Additional providers as needed

### Configuration
- Provider selection in settings
- API key management (stored locally, encrypted)
- Model selection per provider
- Temperature and other generation parameters

## UI Layout

```
+----------------------------------------------------------+
|  Sidebar (left)    |  Main Area (center)    |  Detail    |
|                    |                         |  (right)   |
|  - Chat history    |  Active chat thread     |  Script    |
|  - Script library  |  OR                     |  preview   |
|  - Tags/filters    |  Script editor view     |  OR        |
|  - Settings        |                         |  Run       |
|                    |  [message input bar]     |  output    |
|                    |                         |            |
+----------------------------------------------------------+
```

- Sidebar collapses on smaller screens
- Right panel is contextual (script detail, run output, or AI explanation)
- Dark mode by default
- Right panel toggleable for full-width chat

### Key UI Components
- Chat messages with embedded syntax-highlighted code blocks
- Inline action buttons on code blocks (Run, Copy, Save, Edit)
- Streaming output display with ANSI color support
- Monaco editor for script editing
- Command palette (Ctrl+K) for quick actions

## Security Considerations

- Scripts never auto-execute
- Confirmation modal before every run
- WhatIf/dry-run mode available
- Execution timeout with kill switch
- API keys stored locally and encrypted
- Execution history for audit trail
- Restricted PowerShell session by default

## Future Expansion (Not in v1)

- Team sharing and collaboration
- Public script marketplace
- Scheduled script execution
- Remote machine execution
- Script testing framework integration
- Git integration for script versioning
