# PowerShell Script Manager: 50 Improvements & 20 New Features

> **Document Version:** 1.0
> **Date:** February 8, 2026
> **Project:** PS Manager -- AI-Powered PowerShell Script Manager
> **Stack:** Next.js 15 + React + TypeScript + Tailwind CSS + SQLite/Drizzle ORM + Claude AI
> **Current Completion:** ~65%
> **Author:** Project Team

---

## Table of Contents

- [Executive Summary](#executive-summary)
- [Priority Matrix](#priority-matrix)
- [Current Architecture Overview](#current-architecture-overview)
- [Part I: 50 Improvements](#part-i-50-improvements)
  - [Security (1--8)](#security-1-8)
  - [Performance (9--16)](#performance-9-16)
  - [UI/UX (17--30)](#uiux-17-30)
  - [Code Quality (31--38)](#code-quality-31-38)
  - [Data & Storage (39--44)](#data--storage-39-44)
  - [Developer Experience (45--50)](#developer-experience-45-50)
- [Part II: 20 New Features](#part-ii-20-new-features)
- [Implementation Roadmap](#implementation-roadmap)
- [Risk Assessment](#risk-assessment)
- [Appendix: File Inventory](#appendix-file-inventory)

---

## Executive Summary

The PowerShell Script Manager is a web-based application that enables users to generate, debug, explain, optimize, execute, and organize PowerShell scripts through a conversational AI interface. The application is approximately 65% complete, with core functionality operational: chat-based AI script generation (Claude API with SSE streaming), a script library with CRUD operations, a real-time execution engine with process control, conversation persistence in SQLite, and a cyberpunk-inspired dark UI theme.

This document catalogs **50 targeted improvements** to harden, optimize, and polish the existing codebase, alongside **20 new features** that will expand the application from a functional prototype into a production-grade tool. Each item includes priority classification, current versus proposed state analysis, implementation guidance, and expected impact assessment.

### Completion Breakdown (Current State)

| Area | Status | Key Files |
|------|--------|-----------|
| AI Chat (Claude SSE streaming) | Functional | `src/app/api/chat/route.ts`, `src/hooks/use-chat.ts` |
| Script Library (CRUD) | Functional | `src/app/api/scripts/`, `src/components/library/` |
| Execution Engine (SSE streaming) | Functional | `src/app/api/execute/route.ts`, `src/hooks/use-execution.ts` |
| Conversation Persistence | Functional | `src/app/api/conversations/`, `src/db/schema.ts` |
| Sidebar Navigation | Functional | `src/components/sidebar/sidebar.tsx` |
| Cyberpunk UI Effects | Functional | `src/components/effects/glitch-text.tsx`, `matrix-rain.tsx` |
| Settings Panel | Placeholder only | `src/app/page.tsx` (renders text stub) |
| Monaco Editor Integration | Installed, not integrated | `package.json` lists `@monaco-editor/react` |
| Multi-Provider AI | Abstracted, only Claude | `src/lib/ai/provider.ts` |
| Script Execution Safety | Basic confirmation modal | `src/components/execution/run-modal.tsx` |

---

## Priority Matrix

### Impact vs. Effort Grid

```
                        LOW EFFORT                    HIGH EFFORT
                 +-----------------------+-----------------------+
                 |                       |                       |
    HIGH IMPACT  |  QUICK WINS           |  MAJOR PROJECTS       |
                 |                       |                       |
                 |  #1  Input Sanitation |  #6  Exec Sandboxing  |
                 |  #2  CSP Headers      |  F1  Settings Panel   |
                 |  #3  Rate Limiting    |  F2  Multi-Provider   |
                 |  #12 Debounce Search  |  F3  Param Detection  |
                 |  #17 Loading Skeletons|  F7  Exec History     |
                 |  #18 Toast Notifs     |  F10 Command Palette  |
                 |  #31 Error Boundary   |  F16 Git Integration  |
                 |  #38 Config Constants |  F20 Desktop App      |
                 |                       |                       |
                 +-----------------------+-----------------------+
                 |                       |                       |
    LOW IMPACT   |  FILL-INS             |  LONG-TERM            |
                 |                       |                       |
                 |  #25 Theme Toggle     |  F15 Real-time Collab |
                 |  #29 Breadcrumbs      |  F19 Plugin System    |
                 |  #30 Empty State Art  |  F12 Cron Scheduler   |
                 |  #34 Prettier         |  F17 Pester Testing   |
                 |  #48 Seed Data Script |  F18 Analytics Dash   |
                 |                       |                       |
                 +-----------------------+-----------------------+
```

### Priority Distribution Summary

| Priority | Improvements | Features | Total Items |
|----------|-------------|----------|-------------|
| **Critical** | 8 | 3 | 11 |
| **High** | 16 | 8 | 24 |
| **Medium** | 18 | 6 | 24 |
| **Low** | 8 | 3 | 11 |
| **Total** | **50** | **20** | **70** |

---

## Current Architecture Overview

```
psmanager/
+-- src/
|   +-- app/
|   |   +-- api/
|   |   |   +-- chat/route.ts          # Claude AI SSE streaming endpoint
|   |   |   +-- conversations/         # Conversation CRUD (list + [id])
|   |   |   +-- execute/route.ts       # PowerShell execution via child_process
|   |   |   +-- scripts/              # Script library CRUD (list + [id])
|   |   +-- globals.css               # Tailwind + dark theme base
|   |   +-- layout.tsx                # Root layout with Inter font
|   |   +-- page.tsx                  # Main SPA shell (sidebar + main + output)
|   +-- components/
|   |   +-- chat/                     # ChatPanel, MessageBubble, CodeBlock, ChatInput
|   |   +-- effects/                  # GlitchText, MatrixRain (cyberpunk visuals)
|   |   +-- execution/               # RunModal (confirmation), OutputPanel (streaming)
|   |   +-- library/                  # LibraryPanel, ScriptCard
|   |   +-- sidebar/                  # Sidebar (nav + conversation history)
|   +-- contexts/
|   |   +-- app-state.tsx             # Application state context
|   +-- db/
|   |   +-- schema.ts                # Drizzle schema (conversations, messages, scripts, executions)
|   |   +-- index.ts                 # SQLite connection with WAL mode
|   +-- hooks/
|   |   +-- use-chat.ts              # Chat state + SSE message streaming
|   |   +-- use-execution.ts         # Execution state + SSE output streaming
|   +-- lib/
|       +-- ai/
|       |   +-- types.ts             # AIProvider interface, AIMessage, AIStreamChunk
|       |   +-- claude-provider.ts   # Claude API implementation
|       |   +-- provider.ts          # Provider factory (currently Claude-only)
|       |   +-- system-prompt.ts     # PowerShell expert system prompt
|       +-- utils.ts                 # generateId(), now() helpers
+-- data/                            # SQLite database files
+-- drizzle.config.ts                # Drizzle Kit configuration
+-- package.json                     # Dependencies
```

---

## Part I: 50 Improvements

---

### Security (1-8)

---

#### Improvement #1: Input Sanitization for All API Endpoints

| Attribute | Detail |
|-----------|--------|
| **Priority** | Critical |
| **Category** | Security |
| **Effort** | Low |

**Current State:**
API endpoints in `src/app/api/chat/route.ts`, `src/app/api/execute/route.ts`, `src/app/api/scripts/route.ts`, and `src/app/api/conversations/[id]/route.ts` accept raw JSON input from `req.json()` without validation. The execution endpoint passes user-supplied script content directly to `spawn("pwsh", [..., script])`, making it susceptible to command injection if the application were ever exposed beyond localhost.

**Proposed State:**
All API endpoints validate and sanitize incoming data before processing. Input length limits are enforced. Script content is validated for encoding and structure before execution. All string inputs are trimmed and checked against maximum length constraints.

**Implementation Notes:**
- Install and configure Zod for schema-based validation (pairs with Improvement #37).
- Create a shared validation middleware or utility function.
- For the `/api/execute` endpoint specifically: validate that the script input is a non-empty string under a configurable maximum length (e.g., 100KB).
- For `/api/chat`: validate `message` is a non-empty string (max 10,000 chars), `conversationId` is a valid UUID or null.
- For `/api/scripts`: validate `name` (max 255 chars), `content` (max 500KB), `tags` (array of strings, max 20 tags).

**Expected Impact:**
Eliminates the most critical attack vector in the application. Prevents malformed input from causing unexpected behavior in database operations or script execution. Foundation for all other security improvements.

---

#### Improvement #2: Content Security Policy Headers on All Responses

| Attribute | Detail |
|-----------|--------|
| **Priority** | Critical |
| **Category** | Security |
| **Effort** | Low |

**Current State:**
No CSP headers are set on any response. The SSE streaming responses in `src/app/api/chat/route.ts` and `src/app/api/execute/route.ts` only set `Content-Type`, `Cache-Control`, and `Connection` headers. The Next.js configuration in `next.config.ts` contains no security header configuration.

**Proposed State:**
All responses include appropriate security headers: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` to disable unused browser APIs.

**Implementation Notes:**
- Add a `headers()` function to `next.config.ts` that applies security headers to all routes.
- CSP should allow `'self'` for scripts and styles, `blob:` for Monaco editor workers, and `data:` for inline images used by the cyberpunk effects.
- Ensure the CSP does not break the Matrix Rain canvas rendering in `src/components/effects/matrix-rain.tsx`.
- Test SSE streaming endpoints to confirm headers do not interfere with `text/event-stream` responses.

**Expected Impact:**
Mitigates XSS, clickjacking, and MIME sniffing attacks. Standard security hardening that is expected in any web application handling executable code.

---

#### Improvement #3: Rate Limiting on API Routes

| Attribute | Detail |
|-----------|--------|
| **Priority** | Critical |
| **Category** | Security |
| **Effort** | Low |

**Current State:**
No rate limiting exists on any endpoint. The `/api/execute` endpoint spawns a new PowerShell child process for every request with no throttling. The `/api/chat` endpoint makes an upstream API call to Claude for every request. An attacker or bug could trigger unbounded process spawning or exhaust the Claude API quota.

**Proposed State:**
All API routes are rate-limited. The execution endpoint is limited to 5 concurrent requests and 30 requests per minute. The chat endpoint is limited to 10 requests per minute. CRUD endpoints are limited to 60 requests per minute.

**Implementation Notes:**
- Use an in-memory rate limiter (e.g., a Map-based token bucket or `next-rate-limit` package) since this is a single-instance local application.
- Create a `rateLimit()` utility function that can be called at the top of each API route handler.
- For the execution endpoint, also track concurrent running processes and reject requests when the limit is reached.
- Return HTTP 429 with a `Retry-After` header when limits are exceeded.

**Expected Impact:**
Prevents resource exhaustion from runaway requests. Protects the Claude API quota from accidental over-consumption. Prevents system instability from too many concurrent PowerShell processes.

---

#### Improvement #4: API Key Encryption at Rest

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Security |
| **Effort** | Medium |

**Current State:**
The Anthropic API key is stored in plaintext in `.env.local` (which is at least gitignored). It is read directly via `process.env.ANTHROPIC_API_KEY` in `src/app/api/chat/route.ts`. The design document mentions "API keys stored locally and encrypted," but no encryption is currently implemented.

**Proposed State:**
API keys are encrypted before storage and decrypted at runtime. A machine-specific key derived from system entropy is used for encryption. The Settings panel (Feature #1) provides a secure input for API keys that encrypts before persisting.

**Implementation Notes:**
- Use Node.js `crypto` module with AES-256-GCM for encryption.
- Derive the encryption key from a combination of machine-specific identifiers (hostname, username) using PBKDF2.
- Store encrypted keys in the SQLite database (new `settings` table) rather than `.env.local`.
- Provide a migration path: on first startup, if a plaintext key exists in `.env.local`, migrate it to encrypted storage and remove it from the env file.
- The `.env.local` approach should remain supported as a fallback for development convenience.

**Expected Impact:**
Protects API keys from exposure if the database file is accessed by unauthorized parties. Aligns the implementation with the security promise in the design document.

---

#### Improvement #5: Script Content Validation Before Execution

| Attribute | Detail |
|-----------|--------|
| **Priority** | Critical |
| **Category** | Security |
| **Effort** | Medium |

**Current State:**
The execution endpoint in `src/app/api/execute/route.ts` passes script content directly to `spawn("pwsh", ["-NoProfile", "-NonInteractive", "-Command", script])` after only checking that the script is a non-empty string. No analysis of the script content is performed.

**Proposed State:**
Before execution, scripts are scanned for known dangerous patterns. A configurable allowlist/blocklist system flags or blocks scripts containing destructive commands. Users are warned about potentially dangerous operations with specific details about what was detected.

**Implementation Notes:**
- Create a `src/lib/security/script-validator.ts` module.
- Define a list of dangerous patterns with severity levels:
  - **Block by default:** `Format-Volume`, `Clear-Disk`, `Remove-Item -Recurse -Force /`, `Stop-Computer -Force`, `Restart-Computer -Force`, registry deletion commands targeting HKLM.
  - **Warn:** `Remove-Item` (general), `Stop-Service`, `Stop-Process`, `Set-ExecutionPolicy`, `Invoke-Expression`, `Invoke-WebRequest` (downloading external content), `Start-Process`, `New-ScheduledTask`.
- The validator returns a structured result: `{ safe: boolean, warnings: Warning[], blocked: BlockedCommand[] }`.
- Integrate results into the RunModal component so users see warnings before confirming execution.
- Make the patterns configurable through Settings (Feature #1).

**Expected Impact:**
Prevents accidental execution of destructive commands. Provides a safety net that catches common dangerous operations before they can cause harm. Critical for an application whose primary purpose is executing PowerShell scripts.

---

#### Improvement #6: Execution Sandboxing with Constrained Language Mode

| Attribute | Detail |
|-----------|--------|
| **Priority** | Critical |
| **Category** | Security |
| **Effort** | High |

**Current State:**
Scripts execute in full PowerShell language mode via `spawn("pwsh", ["-NoProfile", "-NonInteractive", "-Command", script])`. The spawned process inherits the full permissions of the Node.js process. There is a 60-second timeout but no other constraints.

**Proposed State:**
Scripts execute within a configurable security context. Constrained Language Mode is available as an option. Users can choose between Full Language Mode (default for power users), Constrained Language Mode (restricts .NET types, COM objects, and certain cmdlets), and a custom restricted session with explicit cmdlet allowlists.

**Implementation Notes:**
- Add a "Restricted Mode" toggle to the execution settings (Feature #1).
- When enabled, prepend `$ExecutionContext.SessionState.LanguageMode = "ConstrainedLanguage"` to the script execution.
- For stronger isolation, use PowerShell's JEA (Just Enough Administration) session configuration files.
- Consider running the PowerShell process under a separate user account with limited permissions (OS-level sandboxing).
- Add the `-ExecutionPolicy` flag to the spawn arguments based on user settings.
- Log the language mode and execution policy used for each execution (ties into Improvement #7).

**Expected Impact:**
Significantly reduces the blast radius of malicious or accidental script execution. Provides defense-in-depth beyond the confirmation modal. Enables the application to be used in environments with stricter security requirements.

---

#### Improvement #7: Audit Logging for All Script Executions

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Security |
| **Effort** | Medium |

**Current State:**
The `executions` table in `src/db/schema.ts` records `scriptContent`, `stdout`, `stderr`, `exitCode`, `duration`, and `createdAt`. This captures what was run and the result, but not the security context, who triggered it, the source of the script, or whether safety checks were bypassed.

**Proposed State:**
Every script execution is recorded with full audit context: the originating conversation ID (if from chat), the script library ID (if from library), the security mode used (language mode, execution policy), which safety warnings were acknowledged, the requesting client IP and user-agent, and a hash of the script content for tamper detection.

**Implementation Notes:**
- Extend the `executions` table schema with new columns: `sourceType` (enum: "chat", "library", "manual"), `sourceId` (conversation or script ID), `languageMode`, `executionPolicy`, `warningsAcknowledged` (JSON), `scriptHash` (SHA-256), `clientInfo` (JSON).
- Create a Drizzle migration to add these columns (ties into Improvement #39).
- Update `src/app/api/execute/route.ts` to populate audit fields from request context.
- Add an audit log viewer to the Execution History Dashboard (Feature #7).

**Expected Impact:**
Provides a complete audit trail for compliance and forensic analysis. Enables tracking of execution patterns and security review. Essential for any tool that executes code on a machine.

---

#### Improvement #8: Session-Based Authentication for Multi-User Scenarios

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Security |
| **Effort** | High |

**Current State:**
The application has no authentication or user management. All data (conversations, scripts, executions) is shared across all users of the instance. The design document lists the initial scope as "Personal tool (future: team/public)."

**Proposed State:**
Optional session-based authentication is available. When enabled, users authenticate with a local username/password. Each user has their own conversation history and script library. A "shared" library is available for scripts visible to all users.

**Implementation Notes:**
- Use `next-auth` or a lightweight session library with credential-based authentication.
- Store hashed passwords (bcrypt) in a new `users` table.
- Add a `userId` column to `conversations`, `scripts`, and `executions` tables.
- Authentication should be opt-in: a single-user mode remains the default with no login required.
- Provide a "Setup" wizard on first launch when multi-user mode is enabled.
- Use HTTP-only secure cookies for session management.

**Expected Impact:**
Enables safe multi-user deployment without data leakage between users. Foundation for future team features (Feature #15). Low immediate priority since the application is currently scoped as a personal tool.

---

### Performance (9-16)

---

#### Improvement #9: Pagination for Conversations List API

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Performance |
| **Effort** | Low |

**Current State:**
The conversations endpoint in `src/app/api/conversations/route.ts` executes `db.select().from(conversations).orderBy(desc(conversations.updatedAt))` and returns all conversations in a single response. The sidebar in `src/components/sidebar/sidebar.tsx` loads all conversations on mount and on every `activeConversationId` change.

**Proposed State:**
The conversations API supports cursor-based pagination with a configurable page size (default: 50). The sidebar implements infinite scrolling, loading more conversations as the user scrolls.

**Implementation Notes:**
- Add `limit` and `cursor` query parameters to the GET endpoint.
- Use the `updatedAt` timestamp as the cursor value for stable ordering.
- Return a response shape: `{ data: Conversation[], nextCursor: string | null }`.
- Update `src/components/sidebar/sidebar.tsx` to use an IntersectionObserver for infinite scroll.
- Cache previously loaded conversations in component state to avoid re-fetching on navigation.

**Expected Impact:**
Prevents performance degradation as conversation count grows. Users with hundreds of conversations will see immediate improvement in sidebar load time and memory usage.

---

#### Improvement #10: Pagination for Scripts Library

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Performance |
| **Effort** | Low |

**Current State:**
The scripts endpoint in `src/app/api/scripts/route.ts` returns all scripts via `db.select().from(scripts).orderBy(desc(scripts.updatedAt))`. The `LibraryPanel` component in `src/components/library/library-panel.tsx` loads all scripts on mount and performs client-side filtering.

**Proposed State:**
The scripts API supports pagination and server-side search. The library panel implements paginated browsing with a search query parameter that filters at the database level.

**Implementation Notes:**
- Add `limit`, `offset`, and `search` query parameters to the GET endpoint.
- Implement server-side search using SQLite `LIKE` on name, description, content, and tags columns.
- Return `{ data: Script[], total: number, offset: number, limit: number }`.
- Update `LibraryPanel` to manage pagination state and request pages as needed.
- Retain client-side filtering as a fast-path for already-loaded data.

**Expected Impact:**
Reduces initial load time for users with large script libraries. Server-side search eliminates the need to transfer all script content to the client just for filtering.

---

#### Improvement #11: Virtualize Long Chat Message Lists

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Performance |
| **Effort** | Medium |

**Current State:**
The `ChatPanel` component in `src/components/chat/chat-panel.tsx` renders all messages using a simple `messages.map()` inside a scrollable div. Each `MessageBubble` parses markdown and renders code blocks with action buttons. For long conversations with many code blocks, this creates hundreds of DOM nodes.

**Proposed State:**
Chat messages are rendered using a virtualized list (react-virtuoso or react-window) that only mounts DOM nodes for visible messages plus a small overscan buffer.

**Implementation Notes:**
- Install `react-virtuoso` (preferred for variable-height items like chat messages).
- Replace the `messages.map()` in `ChatPanel` with a `<Virtuoso>` component.
- Implement a `computeItemKey` function using message IDs.
- Handle auto-scroll to bottom when new messages arrive (Virtuoso has built-in `followOutput` support).
- Ensure code block action buttons remain interactive within virtualized items.
- Test with conversations of 100+ messages to verify smooth scrolling.

**Expected Impact:**
Dramatic improvement in rendering performance for long conversations. Reduces memory consumption and prevents browser jank when conversations contain many code blocks.

---

#### Improvement #12: Debounce Search Input in Library Panel

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Performance |
| **Effort** | Low |

**Current State:**
The search input in `src/components/library/library-panel.tsx` updates state on every keystroke via `onChange={(e) => setSearch(e.target.value)}`. This triggers a re-render and re-filters the entire script list on every character typed.

**Proposed State:**
Search input is debounced with a 300ms delay. The displayed search value updates immediately (responsive feel), but filtering only triggers after the user pauses typing.

**Implementation Notes:**
- Separate the input value state from the filter query state.
- Use a `useEffect` with a `setTimeout`/`clearTimeout` pattern or install `use-debounce`.
- Apply: `const [inputValue, setInputValue] = useState("")` for display, `const [debouncedSearch, setDebouncedSearch] = useState("")` for filtering.
- When server-side search is implemented (Improvement #10), the debounce becomes even more important to avoid excessive API calls.

**Expected Impact:**
Eliminates unnecessary re-renders during rapid typing. Foundation for efficient server-side search. Minimal effort for noticeable UX improvement.

---

#### Improvement #13: Lazy Load Monaco Editor

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Performance |
| **Effort** | Low |

**Current State:**
`@monaco-editor/react` is listed in `package.json` as a dependency. The Monaco editor is a substantial JavaScript bundle (~2MB). Even if it is not currently imported in any component, Next.js may still include it in the build if imported anywhere. When it is eventually used in the script detail view, it should be loaded on demand.

**Proposed State:**
Monaco editor is loaded via `next/dynamic` with `ssr: false` and only when the user navigates to a view that requires it (script editing, code comparison). A lightweight code display (pre/code with syntax highlighting via a smaller library) is used in all other contexts.

**Implementation Notes:**
- When creating the script editor component, use `dynamic(() => import("@monaco-editor/react"), { ssr: false, loading: () => <CodeSkeleton /> })`.
- For read-only code display in chat messages, use a lightweight syntax highlighter like `prism-react-renderer` or `shiki` (much smaller than Monaco).
- Configure Next.js to exclude Monaco from the main bundle via the webpack config in `next.config.ts` if needed.

**Expected Impact:**
Reduces initial page load by approximately 2MB of JavaScript. The editor loads in under a second when first needed. Overall Time to Interactive improves significantly.

---

#### Improvement #14: Database Indexes on Frequently Queried Columns

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Performance |
| **Effort** | Low |

**Current State:**
The database schema in `src/db/schema.ts` defines tables with primary keys but no additional indexes. Queries filter by `conversationId` (messages lookup), order by `updatedAt` (conversations and scripts lists), and will eventually search by text content.

**Proposed State:**
Appropriate indexes are defined on all frequently queried columns to optimize read performance.

**Implementation Notes:**
- Add indexes to the Drizzle schema:
  - `messages.conversationId` -- used in every conversation load.
  - `conversations.updatedAt` -- used for ordered listing.
  - `scripts.updatedAt` -- used for ordered listing.
  - `executions.createdAt` -- used for history queries.
  - `scripts.name` -- used for search.
- Use Drizzle's `index()` function in the schema definition.
- Run `npx drizzle-kit push` to apply.

**Expected Impact:**
Improves query performance as data volume grows. Most critical for the `messages` table, which grows with every chat interaction. Negligible impact on write performance for this workload.

---

#### Improvement #15: Execution Output Buffering

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Performance |
| **Effort** | Medium |

**Current State:**
The execution hook in `src/hooks/use-execution.ts` appends to stdout/stderr strings on every SSE event via `setResult((prev) => prev ? { ...prev, stdout: prev.stdout + data.content } : prev)`. For scripts producing large output (e.g., `Get-ChildItem -Recurse` on a large directory), this creates a new string on every chunk, and React re-renders the entire output panel each time.

**Proposed State:**
Output is buffered in a ref and flushed to state at a throttled interval (e.g., every 100ms or every 50 lines). The output panel uses a virtualized log viewer for large outputs. Total output is capped at a configurable limit (e.g., 1MB) with a "truncated" indicator.

**Implementation Notes:**
- Use `useRef` for the output buffer and `requestAnimationFrame` or `setInterval` for flushing to state.
- Implement an output size limit: when exceeded, keep the first 100 lines and last 500 lines with a "[... truncated ...]" marker.
- On the server side in `src/app/api/execute/route.ts`, batch small stdout chunks before sending SSE events (e.g., flush every 100ms rather than on every `data` event).
- Consider using `@tanstack/react-virtual` for the output display if output can be split into lines.

**Expected Impact:**
Prevents browser freezing when scripts produce megabytes of output. Reduces React re-renders from potentially hundreds per second to approximately 10 per second during heavy output.

---

#### Improvement #16: HTTP Caching Headers for Static API Responses

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Performance |
| **Effort** | Low |

**Current State:**
API responses do not include caching headers. The conversations list and scripts list are re-fetched on every navigation or component mount. The sidebar re-fetches conversations whenever `activeConversationId` changes.

**Proposed State:**
GET endpoints include appropriate `Cache-Control` headers. List endpoints use `Cache-Control: private, max-age=0, must-revalidate` with `ETag` support. Individual resource endpoints use `Cache-Control: private, max-age=5` for short-lived caching. Static assets use long-lived caching.

**Implementation Notes:**
- Add `ETag` generation based on the latest `updatedAt` timestamp in list queries.
- Implement `If-None-Match` handling to return 304 when data has not changed.
- On the client side, consider using SWR or TanStack Query for automatic stale-while-revalidate caching.
- For SSE endpoints, caching headers should remain `no-cache` (already correct).

**Expected Impact:**
Reduces unnecessary data transfer and database queries. Most impactful for the sidebar, which currently re-fetches the full conversation list on every navigation action.

---

### UI/UX (17-30)

---

#### Improvement #17: Loading Skeleton States

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
When data is loading, components either show blank space or no feedback at all. The sidebar shows nothing while conversations load. The library panel shows nothing while scripts load. The chat panel shows a centered "PowerShell Script Manager" heading when empty but provides no loading indicator when fetching a conversation.

**Proposed State:**
All data-dependent views display animated skeleton placeholders during loading. The sidebar shows 5-8 skeleton conversation items. The library shows 4-6 skeleton script cards. The chat shows skeleton message bubbles when loading a conversation.

**Implementation Notes:**
- Create a `<Skeleton>` base component with configurable width, height, and border-radius.
- Create domain-specific skeletons: `<ConversationSkeleton>`, `<ScriptCardSkeleton>`, `<MessageSkeleton>`.
- Use Tailwind's `animate-pulse` class on `bg-zinc-800` rounded elements.
- Add `isLoading` state to components that fetch data and render skeletons conditionally.

**Expected Impact:**
Eliminates perceived latency. Users see immediate visual feedback that content is loading. A standard UX practice that significantly improves the feel of the application.

---

#### Improvement #18: Toast Notifications for Actions

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
User actions like saving a script, deleting a conversation, or copying code provide no feedback beyond state changes (e.g., the list updates after deletion). The script save action in `src/app/page.tsx` uses `prompt()` for the name and provides no success/failure indication. The copy action in `src/components/chat/code-block.tsx` shows a checkmark icon briefly but no text confirmation.

**Proposed State:**
A toast notification system provides consistent feedback for all user actions. Toasts appear in the bottom-right corner, stack vertically, and auto-dismiss after 3-5 seconds. Types include success (green), error (red), warning (yellow), and info (blue).

**Implementation Notes:**
- Create a `<ToastProvider>` context and `useToast()` hook.
- Alternatively, use a lightweight library like `sonner` (2KB gzipped, designed for Next.js).
- Add toast calls for: script saved, script deleted, conversation deleted, code copied, execution started, execution completed, execution failed, API key saved.
- Style toasts to match the cyberpunk theme (dark background, neon-colored borders).

**Expected Impact:**
Provides clear feedback for every user action. Eliminates uncertainty about whether an action succeeded. Replaces the browser `prompt()` call with a more polished experience.

---

#### Improvement #19: Keyboard Shortcuts

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Medium |

**Current State:**
The only keyboard interaction is Enter to send a chat message and Shift+Enter for newlines in `src/components/chat/chat-input.tsx`. No global keyboard shortcuts exist.

**Proposed State:**
A comprehensive set of keyboard shortcuts enables power-user workflows. A shortcut help overlay (triggered by `?`) lists all available shortcuts.

**Implementation Notes:**
- Implement shortcuts: `Ctrl/Cmd+K` (command palette, ties to Feature #10), `Ctrl/Cmd+N` (new chat), `Ctrl/Cmd+L` (focus library), `Ctrl/Cmd+/` (toggle sidebar), `Escape` (close modal/panel), `Ctrl/Cmd+Enter` (send message, alternative to Enter), `Ctrl/Cmd+Shift+E` (execute last script).
- Use a `useKeyboardShortcuts()` hook that registers global event listeners.
- Ensure shortcuts do not conflict with browser defaults or Monaco editor shortcuts.
- Display a shortcuts cheat sheet accessible via `?` key or a help button.

**Expected Impact:**
Enables rapid workflow for power users who prefer keyboard-driven interaction. Aligns with the target audience (system administrators and developers who are comfortable with keyboard shortcuts).

---

#### Improvement #20: Mobile Responsiveness

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Medium |

**Current State:**
The layout in `src/app/page.tsx` uses `flex h-screen` with a fixed-width sidebar (`w-64` in `src/components/sidebar/sidebar.tsx`). On narrow screens, the sidebar and main content compete for space with no adaptation. The output panel also uses a fixed `w-96`.

**Proposed State:**
The application is fully usable on tablet and mobile viewports. The sidebar collapses to an overlay on screens below 768px, triggered by a hamburger menu. The output panel slides up from the bottom on mobile instead of appearing as a side panel. The chat input remains anchored at the bottom of the viewport.

**Implementation Notes:**
- Add a hamburger menu button visible only on `md:hidden` breakpoints.
- Convert the sidebar to a slide-over overlay on mobile using absolute positioning and a backdrop.
- Convert the output panel to a bottom sheet on mobile using CSS transforms.
- Adjust padding and font sizes for touch targets (minimum 44x44px tap areas).
- Test on common viewports: 375px (iPhone), 768px (iPad), 1024px (iPad landscape).

**Expected Impact:**
Makes the application accessible on tablets and phones, which is useful for checking script execution results on the go. Expands the usable device range without changing the desktop experience.

---

#### Improvement #21: Script Syntax Highlighting in Code Blocks

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
Code blocks in `src/components/chat/code-block.tsx` render script content as plain monospace text inside `<pre><code className="text-zinc-100">{code}</code></pre>`. There is no syntax coloring for PowerShell keywords, strings, variables, comments, or other language constructs.

**Proposed State:**
Code blocks display fully syntax-highlighted code with colors for keywords (`function`, `param`, `foreach`, `if`), variables (`$name`), strings, comments, cmdlet names, operators, and types. PowerShell-specific syntax is accurately highlighted.

**Implementation Notes:**
- Install `shiki` or `prism-react-renderer` as a lightweight syntax highlighting library.
- Shiki is recommended as it uses TextMate grammars (same as VS Code) and has excellent PowerShell support.
- Create a custom theme that matches the cyberpunk aesthetic (neon colors on dark background).
- Apply highlighting in the `CodeBlock` component, replacing the plain `<code>` element.
- Use the language hint from the markdown code fence (already parsed as `language` prop).
- For streaming messages where code is incomplete, apply highlighting after the message is complete or use incremental highlighting.

**Expected Impact:**
Dramatically improves code readability. Users can quickly scan scripts for structure, identify variables, and spot syntax errors. One of the highest-visibility improvements.

---

#### Improvement #22: Line Numbers in Code Blocks

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
Code blocks display without line numbers. Users cannot reference specific lines when discussing scripts with the AI.

**Proposed State:**
Code blocks display line numbers in a gutter on the left side. Line numbers use a muted color and do not interfere with copy operations (excluded from selection).

**Implementation Notes:**
- Render line numbers as a separate column using CSS Grid or flexbox.
- Use `user-select: none` on the line number column to prevent them from being copied.
- Both `shiki` and `prism-react-renderer` support line number rendering.
- Match the gutter styling to the cyberpunk theme (subtle border, dimmed text).

**Expected Impact:**
Enables precise communication about script content ("there is an issue on line 14"). Standard feature in all code editors and code display components.

---

#### Improvement #23: ANSI Color Support in Execution Output

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
The output panel in `src/components/execution/output-panel.tsx` renders stdout and stderr as plain `<pre>` text. PowerShell output that includes ANSI escape codes (colors, bold, underline) is displayed as raw escape sequences (e.g., `[32m` text instead of green text).

**Proposed State:**
ANSI escape codes in execution output are interpreted and rendered as styled HTML spans. Colors, bold, underline, and other common ANSI sequences are supported.

**Implementation Notes:**
- Install `ansi-to-html` or `ansi-to-react` package.
- Wrap the output content through the ANSI parser before rendering.
- Map ANSI colors to the cyberpunk theme palette for visual consistency.
- Handle edge cases: incomplete escape sequences in streaming output, nested formatting.
- Sanitize the HTML output to prevent XSS from crafted ANSI sequences.

**Expected Impact:**
PowerShell output with colors (common in verbose output, progress indicators, and error formatting) is displayed as intended. Improves readability of complex output.

---

#### Improvement #24: Resizable Panels

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Medium |

**Current State:**
The sidebar is fixed at `w-64` (256px). The output panel is fixed at `w-96` (384px). Users cannot adjust these widths. If a script produces wide output or the user wants more chat space, there is no recourse.

**Proposed State:**
Panel widths are adjustable via drag handles on panel borders. The sidebar, main content area, and output panel each have minimum and maximum widths. Panel sizes persist across sessions in localStorage.

**Implementation Notes:**
- Use `react-resizable-panels` (maintained, lightweight, accessible).
- Wrap the main layout in a `PanelGroup` with `Panel` and `PanelResizeHandle` components.
- Set constraints: sidebar min 200px/max 400px, output panel min 300px/max 600px, main content min 400px.
- Persist sizes to `localStorage` and restore on mount.
- Style resize handles to match the cyberpunk theme (subtle glow on hover).

**Expected Impact:**
Users can customize the layout to their workflow preferences. Particularly valuable when reviewing wide script output or when using the library panel alongside chat.

---

#### Improvement #25: Dark/Light Theme Toggle

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | UI/UX |
| **Effort** | Medium |

**Current State:**
The application is hardcoded to a dark theme. `globals.css` sets `background-color: #09090b; color: #fafafa`. The `layout.tsx` applies `className="dark"` to the `<html>` element. All component styling uses dark-specific Tailwind classes (e.g., `bg-zinc-900`, `text-zinc-100`, `border-zinc-800`).

**Proposed State:**
Users can toggle between dark (cyberpunk) and light themes. A third "system" option follows the OS preference. The theme preference persists in localStorage and the database.

**Implementation Notes:**
- Refactor all component styling to use Tailwind's `dark:` variant prefix.
- Define CSS custom properties for theme colors in `globals.css`.
- Create a `ThemeProvider` context that manages theme state and applies the appropriate class to `<html>`.
- The cyberpunk effects (MatrixRain, GlitchText) should be disabled or adapted for the light theme.
- Consider adding a "cyberpunk" theme as a distinct option beyond standard dark/light.

**Expected Impact:**
Improves accessibility for users who prefer light themes. Some users experience eye strain with dark themes, especially in bright environments. Lower priority since the target audience (sysadmins) typically prefers dark themes.

---

#### Improvement #26: Improved Welcome Screen with Quick Action Cards

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
When no messages are present, the chat panel shows a centered heading "PowerShell Script Manager" with the subtitle "Describe what you need and I'll write the script." This is functional but does not guide new users or showcase capabilities.

**Proposed State:**
The welcome screen displays a grid of quick-action cards with suggested prompts. Cards include: "Generate a script" (with example prompts), "Explain a script" (with a paste area), "Debug an error" (with error paste area), and "Optimize code" (with code paste area). Recent conversations are shown below the cards.

**Implementation Notes:**
- Create a `<WelcomeScreen>` component rendered inside `ChatPanel` when `messages.length === 0`.
- Include 4-6 clickable suggestion cards with pre-filled prompts.
- Example prompts: "Write a script to find all large files over 1GB", "Monitor system memory usage and alert when above 90%", "Bulk rename files in a directory with a pattern".
- Clicking a card populates the chat input and optionally auto-sends.
- Style with the cyberpunk aesthetic: translucent cards with neon borders.

**Expected Impact:**
Reduces time-to-first-action for new users. Demonstrates the application's capabilities immediately. Provides discoverability for the different chat modes (generate, explain, debug, optimize).

---

#### Improvement #27: Conversation Search/Filter in Sidebar

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
The sidebar in `src/components/sidebar/sidebar.tsx` lists all conversations with no search or filter capability. Users must scroll through the entire list to find a specific conversation.

**Proposed State:**
A search input at the top of the conversation list filters conversations by title in real-time. An optional date filter narrows results to recent conversations (today, this week, this month).

**Implementation Notes:**
- Add a compact search input above the "Recent Chats" label in the sidebar.
- Filter conversations client-side since the list is already loaded (or server-side after Improvement #9).
- Use the same debounce pattern as the library search (Improvement #12).
- If no conversations match, show "No matching conversations" instead of an empty list.

**Expected Impact:**
Users with many conversations can quickly find what they need. Particularly valuable as conversation count grows over time.

---

#### Improvement #28: Script Preview Tooltip on Hover in Library

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
Script cards in `src/components/library/script-card.tsx` show the script name, description (truncated to 2 lines), and tags. Users must click a card to see the actual script content.

**Proposed State:**
Hovering over a script card for 500ms shows a tooltip with a preview of the first 10-15 lines of the script content, syntax-highlighted.

**Implementation Notes:**
- Use a portal-based tooltip component (or install `@radix-ui/react-tooltip`).
- Render the preview using the same syntax highlighter from Improvement #21.
- Truncate the preview at 15 lines with an ellipsis indicator.
- Position the tooltip to the right of the card (or left if near the edge).
- Disable the preview on touch devices (no hover).

**Expected Impact:**
Enables quick scanning of scripts without leaving the library view. Reduces clicks needed to identify the correct script.

---

#### Improvement #29: Breadcrumb Navigation

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
The application uses a single-page layout with sidebar navigation. There is no visual indication of the current location within the application beyond the sidebar button highlighting.

**Proposed State:**
A breadcrumb bar at the top of the main content area shows the current navigation path. Examples: "Chat > New Conversation", "Chat > Conversation: Fix DNS Issues", "Library > Script: Get-LargeFiles", "Settings > AI Provider".

**Implementation Notes:**
- Create a `<Breadcrumbs>` component that accepts a path array.
- Render clickable segments separated by a chevron icon.
- Derive the breadcrumb path from the current view state and selected item.
- Style to be compact and unobtrusive (small text, muted colors).

**Expected Impact:**
Improves wayfinding, especially as the application adds more views and nested content. Minor impact for the current feature set but becomes more valuable as features grow.

---

#### Improvement #30: Empty State Illustrations

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | UI/UX |
| **Effort** | Low |

**Current State:**
Empty states use plain text: "No scripts saved yet. Generate one in chat!" in the library, and the welcome heading in the chat panel. No visual elements accompany these messages.

**Proposed State:**
Empty states include themed illustrations or SVG graphics that match the cyberpunk aesthetic. Each empty state has a clear call-to-action button.

**Implementation Notes:**
- Create or source 3-4 SVG illustrations: empty chat, empty library, no search results, execution complete.
- Style with the cyberpunk color palette (neon cyan, magenta, dark backgrounds).
- Each empty state includes a primary action button: "Start a new chat", "Import scripts", "Try different keywords".
- Keep illustrations lightweight (inline SVG, no external image files).

**Expected Impact:**
Adds visual polish and guides users toward their next action. Empty states are encountered frequently (first launch, empty search results) and benefit from clear guidance.

---

### Code Quality (31-38)

---

#### Improvement #31: Error Boundary Component

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Code Quality |
| **Effort** | Low |

**Current State:**
No Error Boundary exists in the component tree. If any component throws a rendering error (e.g., invalid data from the API, a code block parsing failure), the entire application crashes with a white screen or Next.js error overlay.

**Proposed State:**
An Error Boundary wraps the main application and key sub-trees (chat panel, library panel, sidebar). When an error occurs, a fallback UI is shown with the error message, a "Reload" button, and optionally a "Report Bug" link. The error is logged to the console with full context.

**Implementation Notes:**
- Create `src/components/error-boundary.tsx` as a class component (Error Boundaries require class components in React).
- Wrap the main content area in `page.tsx` with `<ErrorBoundary>`.
- Wrap individual panels (`ChatPanel`, `LibraryPanel`, `OutputPanel`) with their own Error Boundaries so a failure in one panel does not take down the others.
- The fallback UI should match the cyberpunk theme and provide actionable recovery steps.
- Log errors to the database for debugging (new `errors` table) or at minimum to `console.error`.

**Expected Impact:**
Prevents total application crashes from isolated component failures. Users can recover gracefully instead of losing their work. Foundation for error reporting and monitoring.

---

#### Improvement #32: Shared TypeScript Interfaces in types/ Directory

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Code Quality |
| **Effort** | Low |

**Current State:**
TypeScript interfaces are defined inline in each component file. For example, `Message` is defined in `src/hooks/use-chat.ts`, `src/components/chat/chat-panel.tsx`, and `src/components/chat/message-bubble.tsx` as separate (duplicated) interfaces. `Script` is defined in both `src/components/library/library-panel.tsx` and `src/components/library/script-card.tsx`. `Conversation` is defined in `src/components/sidebar/sidebar.tsx`.

**Proposed State:**
All shared TypeScript types are defined in a `src/types/` directory and imported wherever needed. Types are derived from the Drizzle schema where possible using `InferSelectModel`.

**Implementation Notes:**
- Create `src/types/index.ts` as the main export file.
- Create `src/types/models.ts` for database model types (derived from schema).
- Create `src/types/api.ts` for API request/response types.
- Create `src/types/chat.ts` for chat-specific types (Message, ChatState).
- Use Drizzle's `InferSelectModel<typeof conversations>` to generate types from the schema, ensuring type safety between the database and the frontend.
- Update all component imports to use the shared types.

**Expected Impact:**
Eliminates type duplication and the risk of type definitions drifting out of sync. Makes refactoring safer and faster. Improves IDE autocomplete and documentation.

---

#### Improvement #33: Comprehensive ESLint Rules

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Code Quality |
| **Effort** | Low |

**Current State:**
The ESLint configuration in `eslint.config.mjs` uses the Next.js defaults. It does not enforce rules for unused imports, unused variables, consistent return types, or naming conventions.

**Proposed State:**
ESLint is configured with stricter rules appropriate for a TypeScript React application: no unused imports, no unused variables (error level), consistent type imports, exhaustive deps for hooks, no explicit `any`, and import sorting.

**Implementation Notes:**
- Extend the ESLint config with `@typescript-eslint/strict` rules.
- Add `eslint-plugin-import` for import sorting and unused import detection.
- Add `eslint-plugin-react-hooks` with `exhaustive-deps` set to error.
- Configure `@typescript-eslint/no-explicit-any` as a warning initially, escalating to error.
- Run `npx eslint . --fix` to auto-fix existing violations.
- Add an `npm run lint:fix` script to `package.json`.

**Expected Impact:**
Catches common bugs at development time. Keeps the codebase clean as more features are added. Particularly important for catching stale hook dependencies that cause subtle bugs.

---

#### Improvement #34: Prettier for Consistent Code Formatting

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Code Quality |
| **Effort** | Low |

**Current State:**
No Prettier configuration exists. Code formatting is inconsistent across files (some use single quotes, some double quotes; semicolons are inconsistent; line lengths vary).

**Proposed State:**
Prettier is configured and enforced across all TypeScript, TSX, CSS, and JSON files. Formatting is applied automatically on save (via editor integration) and verified in CI.

**Implementation Notes:**
- Install `prettier` and `eslint-config-prettier` (to avoid ESLint/Prettier conflicts).
- Create `.prettierrc`: `{ "semi": true, "singleQuote": false, "tabWidth": 2, "trailingComma": "es5", "printWidth": 100 }`.
- Create `.prettierignore`: `node_modules`, `.next`, `data`, `*.db`.
- Add `npm run format` and `npm run format:check` scripts.
- Run `npx prettier --write .` to format all existing files.

**Expected Impact:**
Eliminates formatting debates and ensures visual consistency across the codebase. Reduces diff noise in version control. Pairs with Improvement #46 (Husky pre-commit hooks).

---

#### Improvement #35: Replace prompt() Calls with Modal Dialogs

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Code Quality |
| **Effort** | Low |

**Current State:**
The script save action in `src/app/page.tsx` uses `const name = prompt("Script name:")` to get the script name. This is a blocking browser dialog that breaks the application flow, cannot be styled, does not match the UI theme, and does not support additional fields (description, tags).

**Proposed State:**
A proper modal dialog component handles script saving. The modal includes fields for: name (required), description (optional), tags (optional, with autocomplete from existing tags). The modal matches the cyberpunk theme and supports keyboard navigation.

**Implementation Notes:**
- Create `src/components/modals/save-script-modal.tsx`.
- Reuse the modal pattern from `run-modal.tsx` (backdrop, centered card, header/body/footer).
- Add a state variable `pendingSaveScript` to `page.tsx` (similar to `pendingScript` for run).
- Include form validation (name is required, max length).
- Pre-populate tags from the AI conversation context if available.
- Add focus trap and Escape key handling for accessibility.

**Expected Impact:**
Replaces the jarring browser prompt with a polished, themed experience. Enables collecting additional metadata (description, tags) at save time. Improves data quality in the script library.

---

#### Improvement #36: SSE Reconnection Logic

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Code Quality |
| **Effort** | Medium |

**Current State:**
The SSE streaming logic in `src/hooks/use-chat.ts` and `src/hooks/use-execution.ts` does not handle connection drops gracefully. If the connection is interrupted mid-stream (network blip, server restart), the user sees either a stale loading state or a generic error. There is no retry logic.

**Proposed State:**
SSE connections automatically retry on failure with exponential backoff (1s, 2s, 4s, max 30s). The UI shows a "Reconnecting..." indicator during retry attempts. After max retries (5), the user is shown an error with a manual retry button. For chat, the partial response is preserved and streaming resumes.

**Implementation Notes:**
- Create a `useSSEStream()` hook that encapsulates the connection, parsing, reconnection, and abort logic shared between `use-chat.ts` and `use-execution.ts`.
- Implement a retry counter with exponential backoff.
- For chat: the server should support resuming from a message offset (requires passing a `lastEventId`).
- For execution: reconnection is less meaningful since the process state cannot be recovered. Show the partial output with an "Execution connection lost" message.
- Handle the `AbortError` case to distinguish intentional cancellation from connection failure.

**Expected Impact:**
Improves reliability in unstable network conditions. Prevents the application from appearing frozen when a connection drops. Reduces duplicate code between the two SSE hooks.

---

#### Improvement #37: Request/Response Validation with Zod

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Code Quality |
| **Effort** | Medium |

**Current State:**
API routes destructure JSON bodies without validation: `const { message, conversationId } = await req.json()` (chat), `const { script } = await req.json()` (execute), `const body = await req.json()` (scripts). If the request body is malformed or missing fields, the errors surface as cryptic runtime exceptions.

**Proposed State:**
All API endpoints validate request bodies using Zod schemas. Invalid requests receive a structured error response with field-level details. Response types are also defined with Zod for documentation and type inference.

**Implementation Notes:**
- Install `zod`.
- Create `src/lib/validation/` directory with schemas for each endpoint.
- Example schemas:
  ```typescript
  const chatRequestSchema = z.object({
    message: z.string().min(1).max(10000),
    conversationId: z.string().uuid().nullable().optional(),
  });
  const executeRequestSchema = z.object({
    script: z.string().min(1).max(512000),
  });
  const scriptCreateSchema = z.object({
    name: z.string().min(1).max(255),
    description: z.string().max(5000).nullable().optional(),
    content: z.string().min(1).max(512000),
    tags: z.array(z.string().max(50)).max(20).optional(),
    conversationId: z.string().uuid().nullable().optional(),
  });
  ```
- Create a `validateRequest()` helper that returns a structured 400 error on failure.
- Use Zod's `infer` to derive TypeScript types from schemas (complements Improvement #32).

**Expected Impact:**
Catches malformed requests at the API boundary with clear error messages. Provides runtime type safety that complements TypeScript's compile-time checks. Foundation for API documentation (Improvement #49).

---

#### Improvement #38: Extract API Base URL and Constants into Config

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Code Quality |
| **Effort** | Low |

**Current State:**
API URLs are hardcoded as string literals throughout the frontend: `fetch("/api/chat", ...)`, `fetch("/api/conversations")`, `fetch("/api/scripts")`, `fetch("/api/execute", ...)`, `fetch("/api/scripts/${id}", ...)`, `fetch("/api/conversations/${id}")`. Magic numbers like the 60-second timeout in the execution route are embedded directly in the code.

**Proposed State:**
All API endpoints, timeouts, limits, and other constants are defined in a centralized configuration module. A single change to the config propagates everywhere.

**Implementation Notes:**
- Create `src/lib/config.ts` with named constants:
  ```typescript
  export const API = {
    CHAT: "/api/chat",
    CONVERSATIONS: "/api/conversations",
    SCRIPTS: "/api/scripts",
    EXECUTE: "/api/execute",
  } as const;

  export const LIMITS = {
    EXECUTION_TIMEOUT_MS: 60_000,
    MAX_SCRIPT_LENGTH: 512_000,
    MAX_MESSAGE_LENGTH: 10_000,
    CONVERSATION_PAGE_SIZE: 50,
    SCRIPTS_PAGE_SIZE: 30,
  } as const;
  ```
- Update all `fetch()` calls to use the constants.
- Update the execution route to use `LIMITS.EXECUTION_TIMEOUT_MS`.

**Expected Impact:**
Eliminates magic strings and numbers. Makes the application easier to configure and maintain. Reduces the risk of typos in API URLs causing silent failures.

---

### Data & Storage (39-44)

---

#### Improvement #39: Database Migrations Setup

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Data & Storage |
| **Effort** | Medium |

**Current State:**
The implementation plan uses `npx drizzle-kit push` to synchronize the schema directly to the database. No migration files are generated or tracked. This approach works for initial development but is dangerous for production use: schema changes can result in data loss, and there is no way to roll back changes.

**Proposed State:**
Database schema changes are managed through versioned migration files. Each migration is a SQL file that can be applied forward or rolled back. Migrations run automatically on application startup.

**Implementation Notes:**
- Run `npx drizzle-kit generate` to create the initial migration from the current schema.
- Update the application startup to run pending migrations using `drizzle-kit migrate`.
- Add a `migrate.ts` script that can be run independently.
- Document the migration workflow: modify schema -> generate migration -> review SQL -> apply.
- Add migration files to version control.
- Test migration on a copy of the database before applying to production data.

**Expected Impact:**
Enables safe schema evolution as improvements and features are added. Prevents accidental data loss during development. Essential for any feature that modifies the database schema (Improvements #7, #8, #42, #43).

---

#### Improvement #40: Database Backup/Export Functionality

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Data & Storage |
| **Effort** | Low |

**Current State:**
No backup mechanism exists. The SQLite database is stored in `data/psmanager.db`. Users must manually copy this file to create a backup.

**Proposed State:**
The application provides a backup feature accessible from Settings (Feature #1). One-click backup creates a timestamped copy of the database. An export function produces a JSON file containing all conversations, scripts, and execution history.

**Implementation Notes:**
- Add an API endpoint `POST /api/backup` that copies the database file to `data/backups/psmanager-{timestamp}.db`.
- Use SQLite's `VACUUM INTO` command for a clean backup that does not interfere with concurrent operations.
- Add an `GET /api/export` endpoint that serializes all data to JSON.
- Limit the backup directory to the 10 most recent backups with automatic cleanup.
- Add a restore endpoint that replaces the current database from a backup file.

**Expected Impact:**
Protects user data against corruption or accidental deletion. Enables data portability between installations. Peace of mind for users who have invested time building a script library.

---

#### Improvement #41: Conversation Title Auto-Update

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Data & Storage |
| **Effort** | Low |

**Current State:**
When a new conversation is created in `src/app/api/chat/route.ts`, the title is set to `message.slice(0, 50)` -- the first 50 characters of the user's first message. This often produces titles like "Write a script that checks if the services are ru..." which are truncated mid-word and do not capture the conversation's actual topic.

**Proposed State:**
After the first AI response completes, the conversation title is updated with an AI-generated summary. The title is concise (under 60 characters) and captures the conversation's intent. Users can also manually rename conversations.

**Implementation Notes:**
- After the AI response stream completes in `src/app/api/chat/route.ts`, make a separate (non-streaming) AI call with the prompt: "Generate a short title (under 60 characters) for this conversation about PowerShell scripting: [user message]".
- Alternatively, use a simple heuristic: extract the first sentence of the AI's response if it describes what the script does.
- Update the conversation title in the database.
- Send the updated title to the client via an SSE event (`type: "title_update"`).
- Add a rename button/action to conversations in the sidebar.

**Expected Impact:**
Conversation titles become meaningful and descriptive. Users can quickly identify conversations in the sidebar without opening them. Improves the usability of conversation history.

---

#### Improvement #42: Script Version Tracking

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Data & Storage |
| **Effort** | Medium |

**Current State:**
The scripts table in `src/db/schema.ts` stores a single version of each script. When a script is updated via the PUT endpoint in `src/app/api/scripts/[id]/route.ts`, the previous content is overwritten with no history.

**Proposed State:**
Every edit to a script creates a new version record. Users can view the version history, see diffs between versions, and restore previous versions.

**Implementation Notes:**
- Create a `script_versions` table: `id`, `scriptId` (FK to scripts), `content`, `description`, `version` (integer, auto-increment per script), `createdAt`.
- Before updating a script in the PUT handler, insert the current content into `script_versions`.
- Add a GET endpoint: `/api/scripts/[id]/versions` to list versions.
- Add a GET endpoint: `/api/scripts/[id]/versions/[version]` to fetch a specific version.
- Add a POST endpoint: `/api/scripts/[id]/restore/[version]` to restore a version.
- Limit stored versions per script (e.g., 50) with automatic cleanup of oldest versions.

**Expected Impact:**
Prevents permanent loss of working script versions when edits introduce bugs. Enables experimentation with confidence. Foundation for Feature #4 (Script Version History UI).

---

#### Improvement #43: Execution History Linked to Scripts

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Data & Storage |
| **Effort** | Low |

**Current State:**
The `executions` table stores `scriptContent` as a text blob but has no foreign key relationship to the `scripts` table. There is no way to query "all executions of script X" or "when was this script last run."

**Proposed State:**
Executions are optionally linked to scripts via a `scriptId` foreign key. The script detail view shows recent execution history. The scripts list can display "last run" status.

**Implementation Notes:**
- Add an optional `scriptId` column to the `executions` table (nullable, FK to scripts).
- When a script is run from the library, pass the script ID to the execution API.
- When a script is run from chat (not yet saved), `scriptId` remains null.
- Add a query endpoint: `/api/scripts/[id]/executions` that returns paginated execution history for a script.
- Update the `ScriptCard` component to show the last execution status (success/fail badge and timestamp).

**Expected Impact:**
Creates a clear relationship between scripts and their execution history. Enables "one-click re-run" from the script detail view. Provides insight into script reliability (success/failure rates).

---

#### Improvement #44: Data Export (JSON/CSV)

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Data & Storage |
| **Effort** | Low |

**Current State:**
No data export capability exists. Users cannot extract their scripts, conversations, or execution history in a portable format.

**Proposed State:**
The application supports exporting data in JSON and CSV formats. Scripts can be exported individually (as .ps1 files) or in bulk (as a ZIP archive). Conversations export as JSON. Execution history exports as CSV.

**Implementation Notes:**
- Add export endpoints: `GET /api/export/scripts?format=json|csv|zip`, `GET /api/export/conversations?format=json`, `GET /api/export/executions?format=csv`.
- For ZIP export, use `archiver` package to bundle .ps1 files with a metadata.json manifest.
- For CSV export, use a simple string builder (no external dependency needed).
- Add export buttons to the Library panel and Settings panel.
- Include script metadata (name, description, tags) in the JSON export.

**Expected Impact:**
Enables data portability and backup in human-readable formats. Users can share scripts outside the application. CSV export of execution history enables analysis in spreadsheet tools.

---

### Developer Experience (45-50)

---

#### Improvement #45: TypeScript Strict Mode

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Developer Experience |
| **Effort** | Medium |

**Current State:**
The `tsconfig.json` includes `"strict": true` as part of the Next.js defaults, but several strictness options may not be fully enforced or may have violations that are suppressed. The codebase contains areas where types are implicitly `any` (e.g., event handlers, API response parsing).

**Proposed State:**
Full TypeScript strict mode is enforced with zero violations. Additional strict checks are enabled: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`.

**Implementation Notes:**
- Run `npx tsc --noEmit` to identify all current type errors.
- Fix violations incrementally, starting with the most common patterns.
- Common fixes needed: add explicit types to `catch` blocks (`catch (error: unknown)`), type SSE event data parsing, add null checks for optional values.
- Enable `noUncheckedIndexedAccess` in `tsconfig.json` (treats array/object index access as potentially undefined).
- Add `"noImplicitOverride": true` for class-based components.

**Expected Impact:**
Catches entire categories of bugs at compile time. The most cost-effective quality improvement for a TypeScript project. Particularly important for preventing runtime errors in API response handling.

---

#### Improvement #46: Husky Pre-Commit Hooks

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Developer Experience |
| **Effort** | Low |

**Current State:**
No pre-commit hooks are configured. Code can be committed without passing type checks, linting, or formatting.

**Proposed State:**
Pre-commit hooks automatically run linting, type checking, and formatting verification on staged files before allowing a commit.

**Implementation Notes:**
- Install `husky` and `lint-staged`.
- Configure `.husky/pre-commit` to run `lint-staged`.
- Configure `lint-staged` in `package.json`:
  ```json
  {
    "lint-staged": {
      "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
      "*.{json,md,css}": ["prettier --write"]
    }
  }
  ```
- Add a `prepare` script: `"prepare": "husky"`.
- Consider adding a pre-push hook that runs `tsc --noEmit` (full type check is too slow for pre-commit).

**Expected Impact:**
Prevents broken code from being committed. Ensures formatting and lint rules are always applied. Minimal friction since `lint-staged` only processes changed files.

---

#### Improvement #47: Environment Variable Validation on Startup

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Developer Experience |
| **Effort** | Low |

**Current State:**
Environment variables are read at runtime when needed. If `ANTHROPIC_API_KEY` is not set, the error only surfaces when a user sends a chat message and the API route returns `{ error: "ANTHROPIC_API_KEY not set" }` with a 500 status. There is no startup validation.

**Proposed State:**
Environment variables are validated at application startup. Missing or invalid values produce a clear error message with instructions for resolution. The application can start without an API key (library and execution still work) but warns prominently that AI features are disabled.

**Implementation Notes:**
- Create `src/lib/env.ts` that validates environment variables using Zod:
  ```typescript
  const envSchema = z.object({
    ANTHROPIC_API_KEY: z.string().optional(),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  });
  export const env = envSchema.parse(process.env);
  ```
- Import `env` in server-side modules instead of accessing `process.env` directly.
- Log a warning at startup if the API key is missing.
- Update the chat endpoint to check `env.ANTHROPIC_API_KEY` and provide a user-friendly error: "AI features require an API key. Configure it in Settings."

**Expected Impact:**
Eliminates confusing runtime errors for missing configuration. New developers can identify setup issues immediately. Users who forget to set the API key get a clear message instead of a cryptic error.

---

#### Improvement #48: Development Seed Data Script

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Developer Experience |
| **Effort** | Low |

**Current State:**
No seed data exists. After a fresh database setup, all views are empty. Developers must manually create conversations and scripts to test functionality.

**Proposed State:**
A seed script populates the database with realistic sample data: 5 conversations with messages (including AI responses with code blocks), 10 scripts in the library with tags and descriptions, and 15 execution records.

**Implementation Notes:**
- Create `src/db/seed.ts` that inserts sample data using Drizzle.
- Add an `npm run seed` script to `package.json`.
- Include diverse script examples: Active Directory queries, file management, system monitoring, network diagnostics, service management.
- Include conversations demonstrating different modes: generate, debug, explain.
- Make the seed script idempotent (clear existing seed data before inserting).

**Expected Impact:**
Accelerates development and testing of new features. Provides realistic data for UI screenshot capture and demos. New developers can start exploring the application immediately.

---

#### Improvement #49: API Documentation (OpenAPI/Swagger)

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Developer Experience |
| **Effort** | Medium |

**Current State:**
API endpoints are documented only in the implementation plan markdown file. There is no machine-readable API specification. Developers must read the route handler source code to understand request/response formats.

**Proposed State:**
An OpenAPI 3.1 specification is generated from the Zod schemas (Improvement #37) and served at `/api/docs`. A Swagger UI is available in development mode for interactive API exploration.

**Implementation Notes:**
- Use `zod-to-openapi` to generate OpenAPI spec from Zod schemas.
- Create a `src/lib/openapi.ts` that builds the spec document.
- Add a `/api/docs` route that serves the Swagger UI (using `swagger-ui-react` or a static HTML page).
- Only enable the docs route in development mode.
- Generate a static `openapi.json` file for CI/tooling use.

**Expected Impact:**
Provides interactive, always-up-to-date API documentation. Enables API testing without a separate client. Useful for future integrations (Feature #19 Plugin System) and for developers contributing to the project.

---

#### Improvement #50: Unit Test Framework Setup

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Developer Experience |
| **Effort** | Medium |

**Current State:**
No test framework is configured. No tests exist. The `package.json` does not include any test-related dependencies or scripts.

**Proposed State:**
A test framework is configured with example tests covering critical paths: API endpoint validation, database operations, utility functions, and component rendering. A `npm test` script is available.

**Implementation Notes:**
- Install `vitest` (fast, Vite-compatible, excellent TypeScript support), `@testing-library/react`, `@testing-library/jest-dom`.
- Create `vitest.config.ts` with path aliases matching `tsconfig.json`.
- Create initial test files:
  - `src/lib/utils.test.ts` -- test `generateId()` and `now()`.
  - `src/lib/validation/*.test.ts` -- test Zod schemas (from Improvement #37).
  - `src/lib/security/script-validator.test.ts` -- test dangerous pattern detection (from Improvement #5).
  - `src/components/chat/code-block.test.tsx` -- test rendering and button actions.
  - `src/app/api/scripts/route.test.ts` -- test CRUD operations with a test database.
- Add `npm test`, `npm run test:watch`, and `npm run test:coverage` scripts.
- Set a coverage threshold (80% for new code).

**Expected Impact:**
Establishes a testing culture from the start. Catches regressions before they reach users. Provides confidence for refactoring and feature development. The test framework is a prerequisite for Feature #17 (Script Testing Framework).

---

## Part II: 20 New Features

---

### Feature 1: Settings Panel

| Attribute | Detail |
|-----------|--------|
| **Priority** | Critical |
| **Category** | Configuration |
| **Effort** | Medium |
| **Dependencies** | Improvement #4 (API Key Encryption), Improvement #47 (Env Validation) |

**Current State:**
The Settings view in `src/app/page.tsx` renders a placeholder: `"Settings -- coming in next task"`. No configuration UI exists. All settings require editing `.env.local` and restarting the server.

**Proposed State:**
A full Settings panel with tabbed navigation provides runtime configuration for all application aspects.

**Tabs and Fields:**

| Tab | Settings |
|-----|----------|
| **AI Provider** | Provider selection (Claude/OpenAI/Ollama), API key input (masked), Model selection dropdown, Temperature slider (0.0--1.0), Max tokens slider, System prompt editor |
| **Execution** | Default timeout (seconds), Execution policy dropdown, Constrained Language Mode toggle, Dangerous command blocklist editor, Concurrent execution limit |
| **Appearance** | Theme (Dark/Light/System/Cyberpunk), Font size (Small/Medium/Large), Animation toggle (Matrix Rain, Glitch effects), Sidebar default state (expanded/collapsed) |
| **Data** | Backup now button, Export all data button, Clear conversation history, Clear execution history, Database stats (size, record counts) |
| **About** | Version info, Tech stack, Links to documentation, System info (Node.js version, PowerShell version, OS) |

**Implementation Notes:**
- Create `src/components/settings/settings-panel.tsx` with a tab bar component.
- Create individual tab components: `ai-settings.tsx`, `execution-settings.tsx`, `appearance-settings.tsx`, `data-settings.tsx`, `about-settings.tsx`.
- Store settings in a new `settings` table (key-value pairs) in SQLite.
- Add a `/api/settings` endpoint for CRUD operations.
- Create a `useSettings()` hook that loads settings on app mount and provides them via context.
- Settings changes should take effect immediately without requiring a server restart.

**Expected Impact:**
Transforms the application from a developer-configured tool into a user-configured product. Enables non-developers to set up and customize the application. Foundation for many other improvements and features.

---

### Feature 2: Multi-Provider AI Support

| Attribute | Detail |
|-----------|--------|
| **Priority** | Critical |
| **Category** | AI Integration |
| **Effort** | Medium |
| **Dependencies** | Feature #1 (Settings Panel), Improvement #4 (API Key Encryption) |

**Current State:**
The AI provider system in `src/lib/ai/` has an abstraction (`AIProvider` interface, `createProvider()` factory) but only implements Claude via `ClaudeProvider`. The `ProviderType` union is `"claude"` only.

**Proposed State:**
Three AI providers are supported: Claude (Anthropic), OpenAI (GPT-4/4o), and Ollama (local models). Each provider is independently configurable. Users can switch providers from the Settings panel without restarting.

**Provider Implementations:**

| Provider | Model Examples | Configuration |
|----------|---------------|---------------|
| **Claude** (existing) | claude-sonnet-4-5-20250929, claude-opus-4-20250514 | API key, model selection |
| **OpenAI** (new) | gpt-4o, gpt-4-turbo, gpt-4o-mini | API key, model selection, base URL (for Azure) |
| **Ollama** (new) | codellama, mistral, llama3 | Base URL (default localhost:11434), model selection |

**Implementation Notes:**
- Create `src/lib/ai/openai-provider.ts` implementing `AIProvider` using the OpenAI SDK.
- Create `src/lib/ai/ollama-provider.ts` implementing `AIProvider` using the Ollama REST API.
- Update `src/lib/ai/provider.ts` to add `"openai"` and `"ollama"` to `ProviderType`.
- Update the `createProvider()` factory to instantiate the correct provider.
- The AI provider config (provider type, API key, model) should be read from the settings database.
- Add a "Test Connection" button in the Settings panel that sends a simple prompt to verify the configuration.
- Update the system prompt to include provider-specific adjustments if needed.

**Expected Impact:**
Eliminates vendor lock-in. Users without a Claude API key can use OpenAI or free local models. Local model support via Ollama enables fully offline operation.

---

### Feature 3: Script Parameter Detection and Input Forms

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Execution |
| **Effort** | High |
| **Dependencies** | Improvement #5 (Script Validation) |

**Current State:**
Scripts with `param()` blocks execute with hardcoded default values. There is no mechanism to provide parameter values at runtime. The design document describes this feature: "AI detects param() blocks and generates input fields."

**Proposed State:**
When a script containing a `param()` block is about to execute, the application parses the parameter definitions and generates a dynamic input form. Users fill in parameter values before execution. Parameter sets can be saved and reused.

**Parameter Detection and Form Generation:**

| PowerShell Type | Form Control | Validation |
|-----------------|-------------|------------|
| `[string]` | Text input | Min/max length, regex pattern |
| `[int]`, `[long]` | Number input | Min/max range |
| `[bool]`, `[switch]` | Toggle/checkbox | N/A |
| `[datetime]` | Date picker | Valid date |
| `[string[]]` | Multi-line text or tag input | Array splitting |
| `[ValidateSet()]` | Dropdown select | Enum values |
| `[PSCredential]` | Username + password fields | Non-empty |
| `[SecureString]` | Password field | Non-empty |

**Implementation Notes:**
- Create `src/lib/powershell/param-parser.ts` that uses regex patterns to extract `param()` blocks.
- Parse parameter attributes: `[Parameter(Mandatory)]`, `[ValidateSet()]`, `[ValidateRange()]`, `[ValidatePattern()]`, `[string]`, `[int]`, etc.
- Create `src/components/execution/param-form.tsx` that generates form controls from parsed parameters.
- Modify the `RunModal` to include the parameter form when parameters are detected.
- Pass parameters to the execution API, which constructs the PowerShell command: `& { param(...) ... } -Param1 "value1" -Param2 "value2"`.
- Create a `parameter_sets` table to save named parameter sets for re-use.

**Expected Impact:**
Makes parameterized scripts truly usable without manual editing. Bridges the gap between generated scripts and practical execution. One of the most impactful features for daily use.

---

### Feature 4: Script Version History UI

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Script Management |
| **Effort** | Medium |
| **Dependencies** | Improvement #42 (Script Version Tracking) |

**Current State:**
Scripts have no version history. Edits overwrite the previous content.

**Proposed State:**
A dedicated version history panel shows a timeline of all versions for a script. Users can view any version, compare two versions side-by-side with a diff view, and restore any previous version.

**Implementation Notes:**
- Create `src/components/library/version-history.tsx` with a timeline view.
- Create `src/components/library/diff-view.tsx` using Monaco's built-in diff editor or a lightweight diff library.
- The version timeline shows: version number, timestamp, and a snippet of what changed.
- "Restore" creates a new version with the restored content (non-destructive).
- Limit the diff view to reasonable file sizes (< 100KB) for performance.

**Expected Impact:**
Provides confidence to edit scripts knowing that previous versions are always recoverable. The diff view helps users understand what changed between iterations.

---

### Feature 5: Folder Import System

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Script Management |
| **Effort** | Medium |
| **Dependencies** | Improvement #14 (DB Indexes), Feature #1 (Settings Panel) |

**Current State:**
Scripts can only be added by saving from chat conversations or manually via the API. There is no way to import existing .ps1 files from the filesystem.

**Proposed State:**
Users can import scripts from local directories. The import system recursively scans for `.ps1`, `.psm1`, and `.psd1` files, displays a preview of what will be imported, and optionally uses AI to generate descriptions and tags for each script.

**Implementation Notes:**
- Add an "Import" button to the Library panel.
- Create `src/components/library/import-modal.tsx` with a directory path input (or file picker via `<input type="file" webkitdirectory>`).
- Create `POST /api/scripts/import` that accepts an array of file paths or file contents.
- For server-side directory scanning: read files from the specified path using `fs.readdir` recursively.
- Show a progress bar during import with script count and AI analysis status.
- AI analysis is optional (checkbox) and processes in the background.
- Handle duplicates: detect by filename and content hash, offer skip/overwrite/rename options.

**Expected Impact:**
Enables users to bring their existing script library into the application. Critical for adoption -- most sysadmins have existing script collections that they want to manage centrally.

---

### Feature 6: WhatIf/Dry-Run Mode

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Execution |
| **Effort** | Low |
| **Dependencies** | None |

**Current State:**
The design document mentions "Optional WhatIf mode toggle (dry run)" but it is not implemented. Scripts execute with full effect upon confirmation.

**Proposed State:**
A "WhatIf" toggle appears in the RunModal and the execution panel. When enabled, `-WhatIf` is appended to all cmdlets that support it. The output is color-coded to distinguish simulated actions from actual output.

**Implementation Notes:**
- Add a `whatIf: boolean` parameter to the execution API.
- When `whatIf` is true, wrap the script: `$WhatIfPreference = $true; <script>`.
- Alternatively, append `-WhatIf` to the PowerShell invocation: `pwsh -Command "& { $WhatIfPreference = $true; <script> }"`.
- In the output panel, prefix WhatIf output with a "[DRY RUN]" banner.
- Color-code WhatIf output differently (e.g., yellow/amber instead of white).
- Add a visual indicator in the RunModal showing the mode (e.g., a "Dry Run" badge).

**Expected Impact:**
Enables safe script testing without making actual changes. Particularly valuable for scripts that modify system state (file operations, service management, AD changes). Builds user trust in the execution engine.

---

### Feature 7: Execution History Dashboard

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Monitoring |
| **Effort** | Medium |
| **Dependencies** | Improvement #7 (Audit Logging), Improvement #43 (Linked Executions) |

**Current State:**
Execution records are stored in the database but there is no UI to view them. The only way to see execution results is in the output panel during the active session.

**Proposed State:**
A dedicated Execution History view shows all past executions with filtering, search, and re-run capabilities. Execution statistics provide insights into usage patterns.

**Dashboard Components:**

| Component | Content |
|-----------|---------|
| **Execution List** | Paginated table: timestamp, script name/excerpt, status, duration, exit code |
| **Filters** | Date range, status (success/failure), script name, duration range |
| **Detail View** | Full script content, complete stdout/stderr, parameters used, audit info |
| **Statistics** | Total executions, success rate, average duration, most-run scripts |
| **Quick Actions** | Re-run, view script, view conversation (if linked) |

**Implementation Notes:**
- Add "History" as a new navigation item in the sidebar.
- Create `src/components/history/history-panel.tsx` as the main view.
- Create `src/components/history/execution-row.tsx` for the list items.
- Add a `/api/executions` endpoint with pagination, filtering, and search.
- Re-run functionality pre-populates the RunModal with the previous script and parameters.
- Statistics can be computed via SQL aggregate queries.

**Expected Impact:**
Provides visibility into all past executions. Enables troubleshooting of failed scripts. The re-run capability saves time for repetitive tasks. Statistics help users understand their usage patterns.

---

### Feature 8: AI-Powered Natural Language Search

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Search |
| **Effort** | High |
| **Dependencies** | Feature #2 (Multi-Provider AI) |

**Current State:**
The library search in `src/components/library/library-panel.tsx` uses simple substring matching against name, content, and description. Searching for "the script that cleans temp files" returns nothing unless those exact words appear in the text.

**Proposed State:**
An AI-powered search mode analyzes the user's intent and matches against the semantic meaning of scripts. The search returns ranked results with relevance scores and explanations of why each script matched.

**Implementation Notes:**
- Create `POST /api/scripts/search` that accepts a natural language query.
- Send the query to the AI provider along with a summary of all scripts (name, description, first 5 lines of content).
- The AI returns a ranked list of matching script IDs with relevance scores and match explanations.
- Cache AI-generated script summaries to avoid re-analyzing scripts on every search.
- Consider using embeddings for scalability: generate embeddings for each script and use cosine similarity for ranking.
- Fall back to keyword search when the AI provider is unavailable.
- Show search results with relevance indicators (high/medium/low match).

**Expected Impact:**
Transforms the search experience from keyword-based to intent-based. Users can find scripts using natural descriptions of what they do. Particularly valuable for large script libraries.

---

### Feature 9: Script Templates and Snippets

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Productivity |
| **Effort** | Medium |
| **Dependencies** | Feature #5 (Folder Import) |

**Current State:**
No templates or snippets exist. Every script must be generated from scratch via chat or imported manually.

**Proposed State:**
A template library provides pre-built scripts for common sysadmin tasks. Snippets are reusable code fragments that can be inserted into chat or the editor. Users can create custom templates from their existing scripts.

**Built-in Template Categories:**

| Category | Example Templates |
|----------|-------------------|
| **Active Directory** | Find disabled users, Bulk create users from CSV, Export group memberships |
| **File Management** | Find large files, Archive old files, Bulk rename with pattern |
| **System Monitoring** | Check disk space, Monitor CPU/RAM, Service health check |
| **Network** | Test connectivity, DNS lookup, Port scanner |
| **Security** | Audit local admins, Check password expiration, Find inactive accounts |
| **Exchange/M365** | Mailbox statistics, License report, Distribution group management |

**Implementation Notes:**
- Create a `templates` table: `id`, `name`, `description`, `content`, `category`, `tags`, `isBuiltin` (boolean).
- Ship built-in templates as a JSON file that seeds the database on first launch.
- Add a "Templates" section to the Library panel.
- Create a template browser with category filtering.
- "Use Template" copies the script to a new library entry or inserts it into the chat.
- Allow users to mark their own scripts as templates.

**Expected Impact:**
Provides instant value for common tasks without requiring AI generation. Reduces time-to-solution for routine sysadmin work. Templates serve as learning resources for PowerShell best practices.

---

### Feature 10: Command Palette (Ctrl+K)

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Productivity |
| **Effort** | Medium |
| **Dependencies** | Improvement #19 (Keyboard Shortcuts) |

**Current State:**
No command palette exists. All navigation and actions require mouse clicks on the sidebar or action buttons.

**Proposed State:**
A global command palette (invoked by Ctrl/Cmd+K) provides instant access to all application actions, navigation, and content search in a single, keyboard-driven interface.

**Command Palette Sections:**

| Section | Items |
|---------|-------|
| **Actions** | New Chat, Import Scripts, Export Data, Run Script, Toggle Theme |
| **Navigation** | Go to Chat, Go to Library, Go to History, Go to Settings |
| **Recent** | Last 5 conversations, Last 5 scripts, Last 5 executions |
| **Search** | Search conversations by title, Search scripts by name, Search scripts by content |

**Implementation Notes:**
- Create `src/components/command-palette/command-palette.tsx` as a modal with a search input.
- Register all available commands in a `commands` registry with categories, labels, keywords, and handlers.
- Use fuzzy matching (e.g., `fuse.js`) for search.
- Show results grouped by section with keyboard navigation (arrow keys, Enter to select).
- Highlight matched characters in results.
- Dismiss with Escape.
- The palette is accessible from any view in the application.

**Expected Impact:**
Transforms the application into a keyboard-first tool. Power users can perform any action in 2-3 keystrokes. The search-across-everything capability is a major UX improvement for users with many conversations and scripts.

---

### Feature 11: Script Sharing and Export

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Collaboration |
| **Effort** | Low |
| **Dependencies** | Improvement #44 (Data Export) |

**Current State:**
Scripts can only be viewed within the application. There is no way to export a script as a .ps1 file, share it with others, or package it as a PowerShell module.

**Proposed State:**
Scripts can be exported in multiple formats. A share link can be generated for scripts that encodes the content in a URL-safe format.

**Export Formats:**

| Format | Description |
|--------|-------------|
| **.ps1 file** | Raw PowerShell script with comment-based help header |
| **JSON metadata** | Script content + name + description + tags + version info |
| **Module format** | .psm1 with manifest .psd1 for module packaging |
| **Shareable link** | Base64-encoded content in a URL (no server needed) |
| **Gist** | Publish to GitHub Gist (requires GitHub token) |

**Implementation Notes:**
- Add an "Export" dropdown menu to the script detail view and script cards.
- For .ps1 export: prepend comment-based help generated from the script's metadata.
- For module export: generate a .psm1 wrapper and .psd1 manifest.
- For shareable links: encode the script in base64 within a URL fragment (`#script=base64...`). Add a route that decodes and displays/imports the script.
- GitHub Gist integration uses the `gh` CLI or GitHub API.

**Expected Impact:**
Enables scripts to leave the application ecosystem. .ps1 export is the most basic and most requested capability. Module packaging enables publishing to PSGallery or internal feeds.

---

### Feature 12: Execution Schedule/Cron

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Automation |
| **Effort** | High |
| **Dependencies** | Feature #7 (Execution History), Improvement #6 (Sandboxing) |

**Current State:**
Scripts can only be executed manually by clicking the Run button and confirming execution.

**Proposed State:**
Scripts can be scheduled to run at intervals using cron expressions. A visual cron builder simplifies schedule creation. Scheduled executions are logged in the execution history.

**Implementation Notes:**
- Create a `schedules` table: `id`, `scriptId`, `cronExpression`, `enabled`, `nextRunAt`, `lastRunAt`, `lastStatus`, `createdAt`.
- Use `node-cron` or `croner` package for cron scheduling within the Node.js process.
- Create a scheduler service that runs on application startup and checks for due schedules.
- Create `src/components/schedule/schedule-builder.tsx` with a visual cron expression builder.
- Add schedule management to the script detail view.
- Provide a schedules overview page listing all scheduled scripts with their next run time and status.
- Scheduled executions must respect all safety settings (sandboxing, language mode).

**Expected Impact:**
Transforms the application from an interactive tool into an automation platform. Enables recurring tasks like daily reports, weekly cleanups, and monitoring checks. Important for advanced users but not critical for initial release.

---

### Feature 13: Multi-Tab Chat Interface

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | UI/UX |
| **Effort** | Medium |
| **Dependencies** | Improvement #11 (Virtualized Messages) |

**Current State:**
Only one conversation is active at a time. Switching conversations requires clicking in the sidebar, which fully replaces the current view.

**Proposed State:**
Multiple conversations can be open simultaneously in tabs. A tab bar shows open conversations with titles. Users can drag tabs to reorder them, close tabs individually, and split the view to see two conversations side by side.

**Implementation Notes:**
- Create `src/components/tabs/tab-bar.tsx` with draggable tabs.
- Maintain an array of `openTabs` in application state, each with a `conversationId` and loaded messages.
- Tab state persists in `localStorage` so tabs reopen on refresh.
- Limit open tabs to 10 to prevent memory issues.
- The active tab determines which conversation is displayed in the main panel.
- Split view renders two `ChatPanel` instances side by side (useful for comparing approaches).
- Use `react-dnd` or native drag for tab reordering.

**Expected Impact:**
Enables working on multiple problems simultaneously. Comparing different AI approaches side by side is valuable for learning. Reduces friction from conversation switching.

---

### Feature 14: Script Dependency Analyzer

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Script Analysis |
| **Effort** | Medium |
| **Dependencies** | Feature #2 (Multi-Provider AI) |

**Current State:**
No analysis of script dependencies is performed. If a script requires modules that are not installed, execution fails with a cryptic error.

**Proposed State:**
Scripts are analyzed for module dependencies, required PowerShell versions, and external tool requirements. Missing dependencies are highlighted with one-click install suggestions.

**Implementation Notes:**
- Create `src/lib/powershell/dependency-analyzer.ts` that parses scripts for:
  - `Import-Module` statements
  - `#Requires -Modules` directives
  - `#Requires -Version` directives
  - Known cmdlets that belong to specific modules (use a mapping table)
  - External tool calls (`git`, `docker`, `az`, `aws`, `kubectl`, etc.)
- Display dependencies in the script detail view as a collapsible section.
- Check installed modules by running `Get-Module -ListAvailable` and caching the result.
- Generate `Install-Module` commands for missing modules with a copy/run button.
- Optionally visualize the dependency tree using a Mermaid diagram.

**Expected Impact:**
Prevents execution failures from missing dependencies. Helps users understand what a script needs before running it. Particularly valuable for imported scripts from external sources.

---

### Feature 15: Real-Time Collaboration (Future)

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Collaboration |
| **Effort** | Very High |
| **Dependencies** | Improvement #8 (Authentication), Feature #16 (Git Integration) |

**Current State:**
The application is a single-user tool with no collaboration features.

**Proposed State:**
Multiple users can view and edit scripts simultaneously. Cursor positions and selections are visible to other users in real-time. Chat conversations can be shared with annotations on specific code lines.

**Implementation Notes:**
- This is a long-term feature that requires significant infrastructure changes.
- Use WebSocket connections for real-time sync (possibly via Yjs or Liveblocks).
- Implement Operational Transformation or CRDT-based conflict resolution for concurrent edits.
- Add cursor presence indicators in the Monaco editor.
- Add role-based permissions: owner, editor, viewer.
- Consider using a managed service (Liveblocks, Convex) to reduce implementation complexity.
- Phase 1: Shared read-only script viewing. Phase 2: Collaborative editing. Phase 3: Shared chat sessions.

**Expected Impact:**
Enables team-based script development and knowledge sharing. A differentiating feature for the product. Very high effort makes this a long-term roadmap item.

---

### Feature 16: Git Integration

| Attribute | Detail |
|-----------|--------|
| **Priority** | High |
| **Category** | Version Control |
| **Effort** | High |
| **Dependencies** | Improvement #42 (Script Version Tracking) |

**Current State:**
Scripts are stored only in the local SQLite database. There is no integration with Git or any other version control system.

**Proposed State:**
The script library can be backed by a Git repository. Scripts are stored as .ps1 files in a directory structure that maps to the library's tag-based organization. Changes sync bidirectionally between the database and the Git repo.

**Implementation Notes:**
- Create `src/lib/git/git-service.ts` that wraps `simple-git` (or uses `child_process` to call `git`).
- Add Git configuration to Settings: repository URL, branch, auto-sync toggle, sync interval.
- Map scripts to files: `scripts/{tag}/{script-name}.ps1`.
- On save: write the .ps1 file and create a Git commit.
- On sync: pull remote changes and import new/modified scripts.
- Handle conflicts: if both the database and Git have changes, show a merge UI.
- Support authentication via SSH keys or HTTPS tokens.
- Add Git status indicators to script cards (synced, modified, conflict).

**Expected Impact:**
Enables proper version control for the script library. Scripts can be shared across machines via Git. Integrates with existing team workflows that use GitHub/GitLab. Provides an enterprise-grade backup strategy.

---

### Feature 17: Script Testing Framework

| Attribute | Detail |
|-----------|--------|
| **Priority** | Medium |
| **Category** | Quality |
| **Effort** | High |
| **Dependencies** | Improvement #50 (Test Framework Setup), Feature #3 (Parameter Detection) |

**Current State:**
No script testing capability exists. Users must run scripts and manually verify output.

**Proposed State:**
The AI can generate Pester test scaffolding for scripts. Tests run within the application with visual results. Code coverage is displayed alongside the script.

**Implementation Notes:**
- Add a "Generate Tests" action to the code block and script detail view.
- The AI generates Pester tests using the `Describe`/`Context`/`It`/`Should` DSL.
- Create a test runner that executes `Invoke-Pester` with `-OutputFormat NUnitXml`.
- Parse NUnit XML results and display in a test results panel: green/red indicators per test, failure messages, duration.
- For code coverage: use Pester's `-CodeCoverage` parameter and display coverage percentages.
- Create a `tests` table to store test code associated with scripts.
- Add a test history view showing pass/fail trends over time.

**Expected Impact:**
Promotes script quality and reliability. AI-generated test scaffolding dramatically reduces the barrier to testing. Coverage metrics provide confidence for production deployment.

---

### Feature 18: Dashboard and Analytics

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Insights |
| **Effort** | Medium |
| **Dependencies** | Feature #7 (Execution History) |

**Current State:**
No analytics or dashboard exists. Users have no visibility into their usage patterns.

**Proposed State:**
A dashboard view provides visual analytics on application usage: script execution trends, AI usage metrics, most-used scripts, and error patterns.

**Dashboard Widgets:**

| Widget | Visualization | Data Source |
|--------|--------------|-------------|
| **Execution Trend** | Line chart (daily/weekly) | `executions` table |
| **Success Rate** | Donut chart | `executions.exitCode` |
| **Top Scripts** | Bar chart | `executions` grouped by `scriptId` |
| **AI Conversations** | Line chart | `conversations` count by date |
| **Avg Execution Time** | Gauge | `executions.duration` average |
| **Recent Activity** | Timeline | Combined executions + conversations |

**Implementation Notes:**
- Add "Dashboard" as a new navigation item.
- Use a lightweight charting library: `recharts` (React-native, composable) or `chart.js` via `react-chartjs-2`.
- Aggregate queries should use SQLite aggregate functions for performance.
- Cache dashboard data with a short TTL (1 minute) to avoid expensive queries on every load.
- Dashboard should be responsive and look good at different viewport sizes.

**Expected Impact:**
Provides insights into how the application is being used. Helps identify frequently-needed scripts (candidates for templates). Error pattern analysis helps improve script quality over time.

---

### Feature 19: Plugin/Extension System

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Extensibility |
| **Effort** | Very High |
| **Dependencies** | Feature #1 (Settings), Feature #2 (Multi-Provider AI), Improvement #49 (API Docs) |

**Current State:**
The application is a monolithic Next.js application with no extension points.

**Proposed State:**
A plugin system allows third-party extensions to add: custom AI providers, custom UI themes, custom script validators, custom execution environments, and API hooks for automation.

**Plugin Architecture:**

```
Plugin Manifest (plugin.json)
    |
    +-- AI Providers (implements AIProvider interface)
    +-- UI Themes (CSS custom properties + component overrides)
    +-- Validators (implements ScriptValidator interface)
    +-- Execution Envs (implements ExecutionEnvironment interface)
    +-- API Hooks (registers middleware on API routes)
```

**Implementation Notes:**
- Define a plugin manifest format (`plugin.json`) with metadata, entry points, and permissions.
- Create a plugin loader that discovers and initializes plugins at startup.
- Plugins are installed in a `plugins/` directory.
- Define stable interfaces for each extension point.
- Use dynamic imports to load plugin code.
- Implement a plugin settings UI in the Settings panel.
- Consider security: plugins run in the same Node.js process and have full access. Document the trust model.
- Start with AI providers and themes as the first extension points (easiest to implement safely).

**Expected Impact:**
Enables community-driven feature development. Allows users to customize the application to their specific needs. Long-term differentiator that builds an ecosystem around the product.

---

### Feature 20: Desktop App (Tauri Wrapper)

| Attribute | Detail |
|-----------|--------|
| **Priority** | Low |
| **Category** | Distribution |
| **Effort** | High |
| **Dependencies** | Most improvements and features should be stable before packaging |

**Current State:**
The application runs as a Next.js development server started via `npm run dev`. Distribution requires the user to have Node.js installed and to clone/install the project manually. The design document mentions Tauri as the planned desktop wrapper.

**Proposed State:**
The application is packaged as a native desktop application using Tauri. It runs as a standalone app with system tray integration, file association for .ps1 files, native OS notifications, and auto-update support.

**Implementation Notes:**
- Initialize Tauri in the project: `npm create tauri-app`.
- Configure Tauri to embed the Next.js application using a custom dev server during development.
- For production builds, use `next build && next export` (static export) or configure Tauri to serve from the built Next.js output.
- Add system tray icon with quick actions: new chat, run last script, open library.
- Register `.ps1` file association so double-clicking a script opens it in the application.
- Use Tauri's notification API for execution completion alerts.
- Implement auto-update using Tauri's built-in updater with GitHub Releases as the update source.
- Target platforms: Windows (primary), macOS (secondary), Linux (stretch).
- Binary size target: under 30MB (Tauri's Rust core is much lighter than Electron).

**Expected Impact:**
Transforms the application from a developer tool into a distributable product. Users install it like any other desktop application. System integration (file association, tray, notifications) provides a native feel. Critical for non-developer adoption.

---

## Implementation Roadmap

### Phase 1: Foundation Hardening (Weeks 1-3)

**Goal:** Secure the application, establish code quality standards, and complete essential infrastructure.

| Week | Items | Focus |
|------|-------|-------|
| **Week 1** | #1, #2, #3, #5, #31, #32, #37, #38 | Security essentials + code structure |
| **Week 2** | #45, #46, #47, #50, #33, #34 | Developer tooling + quality gates |
| **Week 3** | #39, #14, #35, F1 (Settings Panel) | Database migrations + Settings UI |

**Milestone:** Secure, well-typed, testable codebase with a working Settings panel.

### Phase 2: Core Feature Completion (Weeks 4-7)

**Goal:** Complete the 65% to ~85% by shipping critical features and high-priority UX improvements.

| Week | Items | Focus |
|------|-------|-------|
| **Week 4** | F2 (Multi-Provider), #4, #47 | AI provider flexibility |
| **Week 5** | F3 (Param Detection), F6 (WhatIf), #6 | Execution safety + usability |
| **Week 6** | #17, #18, #21, #22, #23, #12, #13 | UI polish sprint |
| **Week 7** | F5 (Folder Import), F10 (Command Palette), #19 | Productivity features |

**Milestone:** Multi-provider AI, parameterized execution, WhatIf mode, polished UI with syntax highlighting.

### Phase 3: Advanced Features (Weeks 8-12)

**Goal:** Ship the remaining high-value features and achieve ~95% completion.

| Week | Items | Focus |
|------|-------|-------|
| **Week 8** | F7 (Execution History), #7, #43 | Execution visibility |
| **Week 9** | F4 (Version History), #42, #41 | Data management |
| **Week 10** | F9 (Templates), F11 (Export), #44 | Content ecosystem |
| **Week 11** | #9, #10, #11, #15, #16 | Performance optimization |
| **Week 12** | F13 (Multi-Tab), #20, #24, #36 | Advanced UX |

**Milestone:** Full-featured application with execution history, version control, templates, and optimized performance.

### Phase 4: Polish and Distribution (Weeks 13-16)

**Goal:** Final polish, long-term features, and desktop app packaging.

| Week | Items | Focus |
|------|-------|-------|
| **Week 13** | F8 (AI Search), F14 (Dependencies), #25, #26, #27 | Intelligence + polish |
| **Week 14** | F16 (Git Integration), F17 (Testing Framework) | Advanced integrations |
| **Week 15** | F18 (Dashboard), #48, #49, #28, #29, #30 | Analytics + DX + final UI polish |
| **Week 16** | F20 (Desktop App), #8, F12 (Cron) | Packaging + multi-user + scheduling |

**Milestone:** Production-ready desktop application with full feature set.

### Phase 5: Long-Term (Post v1.0)

| Item | Timeline |
|------|----------|
| F15 (Real-Time Collaboration) | v2.0 planning |
| F19 (Plugin System) | v2.0 planning |
| Community template gallery | Post-launch |
| Remote machine execution | Post-launch |
| Public script marketplace | Post-launch |

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Execution engine exploited via crafted scripts | Medium | Critical | Improvements #1, #5, #6 (sandboxing + validation) |
| Large script libraries cause performance degradation | Medium | High | Improvements #9, #10, #14 (pagination + indexes) |
| AI provider API changes break integration | Low | High | Feature #2 (provider abstraction isolates changes) |
| Database corruption from unsafe migrations | Medium | High | Improvement #39 (proper migrations) + #40 (backups) |
| Feature complexity overwhelms solo development | Medium | Medium | Phased roadmap with clear priorities |
| Monaco editor bundle size impacts load time | Low | Medium | Improvement #13 (lazy loading) |
| SSE connection drops cause data loss | Low | Medium | Improvement #36 (reconnection logic) |
| Multi-user authentication adds too much complexity | Low | Low | Improvement #8 is opt-in; single-user remains default |

---

## Appendix: File Inventory

### Current Source Files (31 files)

```
src/
+-- app/
|   +-- api/
|   |   +-- chat/route.ts                    # Chat SSE streaming endpoint
|   |   +-- conversations/[id]/route.ts      # Single conversation GET/DELETE
|   |   +-- conversations/route.ts           # Conversations list GET
|   |   +-- execute/route.ts                 # Script execution SSE endpoint
|   |   +-- scripts/[id]/route.ts            # Single script GET/PUT/DELETE
|   |   +-- scripts/route.ts                 # Scripts list GET, create POST
|   +-- favicon.ico
|   +-- globals.css                          # Tailwind base + dark theme
|   +-- layout.tsx                           # Root layout
|   +-- page.tsx                             # Main SPA shell
+-- components/
|   +-- chat/
|   |   +-- chat-input.tsx                   # Message input with Enter to send
|   |   +-- chat-panel.tsx                   # Message list + input assembly
|   |   +-- code-block.tsx                   # Code display with Copy/Run/Save
|   |   +-- message-bubble.tsx               # User/assistant message rendering
|   +-- effects/
|   |   +-- glitch-text.tsx                  # Cyberpunk glitch text effect
|   |   +-- matrix-rain.tsx                  # Matrix-style rain animation
|   +-- execution/
|   |   +-- output-panel.tsx                 # Streaming execution output display
|   |   +-- run-modal.tsx                    # Execution confirmation dialog
|   +-- library/
|   |   +-- library-panel.tsx                # Script library with search
|   |   +-- script-card.tsx                  # Individual script card
|   +-- sidebar/
|       +-- sidebar.tsx                      # Navigation + conversation list
+-- contexts/
|   +-- app-state.tsx                        # Application state context
+-- db/
|   +-- index.ts                             # SQLite connection (WAL mode)
|   +-- schema.ts                            # Drizzle schema definitions
+-- hooks/
|   +-- use-chat.ts                          # Chat state + SSE streaming hook
|   +-- use-execution.ts                     # Execution state + SSE streaming hook
+-- lib/
    +-- ai/
    |   +-- claude-provider.ts               # Claude API implementation
    |   +-- provider.ts                      # Provider factory
    |   +-- system-prompt.ts                 # PowerShell expert system prompt
    |   +-- types.ts                         # AIProvider interface
    +-- utils.ts                             # generateId(), now() helpers
```

### Estimated New Files from Improvements and Features

| Category | New Files | Modified Files |
|----------|-----------|----------------|
| Security (#1-8) | 4 | 6 |
| Performance (#9-16) | 2 | 8 |
| UI/UX (#17-30) | 12 | 6 |
| Code Quality (#31-38) | 6 | 10 |
| Data & Storage (#39-44) | 3 | 4 |
| Developer Experience (#45-50) | 8 | 4 |
| Features (F1-F20) | 40+ | 15+ |
| **Total** | **~75 new files** | **~53 modified files** |

---

*This document is a living specification. Priorities and timelines should be reassessed at the end of each phase based on progress, user feedback, and changing requirements.*
