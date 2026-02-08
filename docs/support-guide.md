# PS Manager -- Support & Troubleshooting Guide

> **Version:** 1.0
> **Last Updated:** February 2026
> **Application:** PS Manager (AI-Powered PowerShell Script Manager)
> **Stack:** Next.js 16.1.6 / React 19 / Anthropic Claude API / SQLite (better-sqlite3) / Drizzle ORM / Tailwind CSS 4

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Installation & Setup Troubleshooting](#2-installation--setup-troubleshooting)
3. [Error Reference Guide](#3-error-reference-guide)
4. [Common Issues & Solutions](#4-common-issues--solutions)
5. [Performance Tuning Guide](#5-performance-tuning-guide)
6. [Backup & Recovery](#6-backup--recovery)
7. [System Administration](#7-system-administration)
8. [Security Hardening](#8-security-hardening)
9. [Contact & Escalation](#9-contact--escalation)

---

## 1. Architecture Overview

```
+------------------------------------------------------------------+
|                        PS MANAGER ARCHITECTURE                    |
+------------------------------------------------------------------+
|                                                                    |
|  +------------------+    +-------------------+    +--------------+ |
|  |   BROWSER (UI)   |    |  NEXT.JS SERVER   |    |  EXTERNAL    | |
|  |                  |    |   (Node.js)       |    |  SERVICES    | |
|  |  +-----------+   |    |                   |    |              | |
|  |  | Chat Panel|   |--->| /api/chat    (SSE)|--->| Anthropic    | |
|  |  +-----------+   |    |                   |    | Claude API   | |
|  |  +-----------+   |    | /api/execute (SSE)|    | (claude-     | |
|  |  | Library   |   |--->|                   |    |  sonnet-4-5) | |
|  |  +-----------+   |    | /api/scripts      |    +--------------+ |
|  |  +-----------+   |    | /api/conversations|                     |
|  |  | Output    |   |--->|                   |    +--------------+ |
|  |  | Panel     |   |    |  +-------------+  |    |  PowerShell  | |
|  |  +-----------+   |    |  | SQLite DB   |  |    |  (pwsh)      | |
|  |  +-----------+   |    |  | (WAL mode)  |  |    |  Child       | |
|  |  | Sidebar   |   |    |  +-------------+  |    |  Process     | |
|  |  +-----------+   |    |                   |    +--------------+ |
|  +------------------+    +-------------------+                     |
|                                                                    |
+------------------------------------------------------------------+

DATA FLOW:

  User Prompt --> /api/chat --> Claude API --> SSE Stream --> Browser

  Script Code --> /api/execute --> pwsh child --> SSE Stream --> Output

  Save Script --> /api/scripts --> SQLite (data/psmanager.db)
```

### Directory Structure

```
psmanager/
  .env.local                 # Environment variables (API keys)
  data/
    psmanager.db             # SQLite database (WAL mode)
    psmanager.db-shm         # Shared memory file (WAL)
    psmanager.db-wal         # Write-ahead log
  src/
    app/
      api/
        chat/route.ts        # AI chat endpoint (SSE streaming)
        execute/route.ts     # PowerShell execution (SSE streaming)
        scripts/route.ts     # Script CRUD (GET, POST)
        scripts/[id]/route.ts# Script by ID (GET, PUT, DELETE)
        conversations/route.ts        # Conversation list
        conversations/[id]/route.ts   # Conversation detail/delete
      page.tsx               # Main application page
      layout.tsx             # Root layout (JetBrains Mono font)
      globals.css            # Theme (cyberpunk neon styling)
    components/
      chat/                  # Chat UI components
      execution/             # Run modal, output panel
      library/               # Script library browser
      sidebar/               # Navigation sidebar
      effects/               # Matrix rain, glitch text
    contexts/
      app-state.tsx          # Global app state (mode tracking)
    db/
      schema.ts              # Drizzle ORM table definitions
      index.ts               # Database initialization
    hooks/
      use-chat.ts            # Chat state management + SSE parsing
      use-execution.ts       # Execution state + SSE parsing
    lib/
      ai/
        provider.ts          # AI provider factory
        claude-provider.ts   # Anthropic SDK wrapper
        system-prompt.ts     # PowerShell expert system prompt
        types.ts             # AIProvider interface
      utils.ts               # generateId(), now() helpers
```

### Key Technical Details

| Component | Details |
|-----------|---------|
| Database | SQLite via `better-sqlite3`, WAL journal mode, 5000ms busy timeout |
| Database path | `./data/psmanager.db` (relative to project root) |
| AI Model | `claude-sonnet-4-5-20250929` (configurable in constructor) |
| Max tokens | 4096 per AI response |
| Execution timeout | 60000ms (60 seconds) per script |
| PowerShell flags | `-NoProfile -NonInteractive -Command` |
| Streaming | Server-Sent Events (SSE) for chat and execution |
| Font | JetBrains Mono (Google Fonts) |
| Theme | Cyberpunk dark mode with neon green (#00ff41) accent |

---

## 2. Installation & Setup Troubleshooting

### 2.1 Prerequisites

#### Node.js Version Requirements

PS Manager requires **Node.js 18.17.0 or later** (Next.js 16.x requirement).

**Check your current version:**

```bash
node --version
# Expected output: v18.17.0 or higher (v20.x or v22.x recommended)
```

**Check npm version:**

```bash
npm --version
# Expected output: 9.x or higher
```

**Update Node.js if needed:**

| Platform | Method |
|----------|--------|
| macOS (Homebrew) | `brew install node` or `brew upgrade node` |
| macOS (nvm) | `nvm install 22 && nvm use 22` |
| Windows | Download installer from https://nodejs.org/en/download |
| Windows (nvm-windows) | `nvm install 22.0.0 && nvm use 22.0.0` |
| Linux (Ubuntu/Debian) | `curl -fsSL https://deb.nodesource.com/setup_22.x \| sudo -E bash - && sudo apt-get install -y nodejs` |
| Linux (nvm) | `nvm install 22 && nvm use 22` |

**If using nvm and seeing "node: command not found" after restart:**

```bash
# Add to ~/.bashrc or ~/.zshrc:
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
```

#### PowerShell (pwsh) Installation

PS Manager spawns `pwsh` (PowerShell 7+) as a child process. The classic `powershell.exe` on Windows is NOT used -- the app explicitly calls `pwsh`.

**Check if pwsh is installed:**

```bash
pwsh --version
# Expected: PowerShell 7.4.x or later
```

**Step-by-step installation by platform:**

**Windows:**

```
1. Open a terminal (cmd or PowerShell)
2. Run: winget install --id Microsoft.PowerShell --source winget
3. Verify: pwsh --version
4. If winget is not available:
   a. Visit https://github.com/PowerShell/PowerShell/releases
   b. Download the .msi installer for your architecture (x64 or ARM64)
   c. Run the installer, accepting defaults
   d. Restart your terminal
   e. Verify: pwsh --version
```

**macOS:**

```
1. Install Homebrew if not present:
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

2. Install PowerShell:
   brew install powershell/tap/powershell

3. Verify:
   pwsh --version

4. If you see "pwsh: command not found":
   - Check: brew list powershell
   - Try: brew link powershell
   - Or add to PATH: export PATH="/usr/local/microsoft/powershell/7:$PATH"
```

**Linux (Ubuntu/Debian):**

```
1. Update packages:
   sudo apt-get update

2. Install prerequisites:
   sudo apt-get install -y wget apt-transport-https software-properties-common

3. Import Microsoft GPG key:
   wget -q "https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/packages-microsoft-prod.deb"
   sudo dpkg -i packages-microsoft-prod.deb
   rm packages-microsoft-prod.deb

4. Install PowerShell:
   sudo apt-get update
   sudo apt-get install -y powershell

5. Verify:
   pwsh --version
```

**Linux (Fedora/RHEL):**

```
1. Register Microsoft repository:
   sudo rpm --import https://packages.microsoft.com/keys/microsoft.asc
   curl https://packages.microsoft.com/config/rhel/9/prod.repo | sudo tee /etc/yum.repos.d/microsoft.repo

2. Install:
   sudo dnf install -y powershell

3. Verify:
   pwsh --version
```

### 2.2 Environment Variable Configuration

PS Manager uses a single `.env.local` file in the project root.

**Create the file:**

```bash
cd psmanager
cp .env.local.example .env.local  # If example exists
# OR create manually:
echo "ANTHROPIC_API_KEY=your-key-here" > .env.local
```

**Required variables:**

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `ANTHROPIC_API_KEY` | Yes | Anthropic API key for Claude | `sk-ant-api03-...` |

**Verify your `.env.local` file:**

```bash
cat .env.local
# Should show:
# ANTHROPIC_API_KEY=sk-ant-api03-your-actual-key-here
```

**Common mistakes:**

| Mistake | Fix |
|---------|-----|
| Wrapping the key in quotes | Remove quotes: `ANTHROPIC_API_KEY=sk-ant-...` not `ANTHROPIC_API_KEY="sk-ant-..."` |
| Adding spaces around `=` | No spaces: `ANTHROPIC_API_KEY=sk-ant-...` not `ANTHROPIC_API_KEY = sk-ant-...` |
| Wrong filename | Must be `.env.local` not `.env` or `env.local` |
| File in wrong directory | Must be in the `psmanager/` root, same level as `package.json` |
| Trailing whitespace/newlines | Open in editor and ensure no extra whitespace after the key |
| Using a test/demo key | Anthropic API keys start with `sk-ant-api03-` |

### 2.3 Anthropic API Key Setup

**How to get an API key:**

```
1. Go to https://console.anthropic.com/
2. Sign in or create an account
3. Navigate to "API Keys" in the sidebar
4. Click "Create Key"
5. Copy the key immediately (it will not be shown again)
6. Paste into .env.local as: ANTHROPIC_API_KEY=sk-ant-api03-...
```

**Verify the key works:**

```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: YOUR_KEY_HERE" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model":"claude-sonnet-4-5-20250929","max_tokens":10,"messages":[{"role":"user","content":"hi"}]}'
```

Expected: a JSON response with `"content"` field.
If you get `"error": {"type": "authentication_error"}`, your key is invalid.

### 2.4 Database Initialization

The database auto-initializes on first request. The `data/` directory is created automatically if missing.

**If auto-creation fails:**

```bash
cd psmanager
mkdir -p data
# Ensure directory is writable:
chmod 755 data
```

**If the database is corrupted:**

```bash
cd psmanager/data
# Back up existing data:
cp psmanager.db psmanager.db.backup
# Remove database files:
rm psmanager.db psmanager.db-shm psmanager.db-wal
# Restart the app -- tables will be recreated:
npm run dev
```

**Note:** Table creation depends on Drizzle ORM migrations or auto-creation via the schema push mechanism. If tables are missing after DB recreation, run:

```bash
npx drizzle-kit push
```

### 2.5 Port Conflicts (Port 3000 Already in Use)

**Symptoms:** `Error: listen EADDRINUSE: address already in use :::3000`

**Diagnosis -- find what is using port 3000:**

```bash
# macOS/Linux:
lsof -i :3000

# Windows:
netstat -ano | findstr :3000
```

**Solutions:**

```
Option 1: Kill the process occupying the port
  # macOS/Linux:
  kill -9 $(lsof -ti :3000)
  # Windows:
  taskkill /PID <PID_NUMBER> /F

Option 2: Use a different port
  # Start on a custom port:
  PORT=3001 npm run dev
  # Or:
  npx next dev -p 3001

Option 3: For persistent port change, add to package.json scripts:
  "dev": "next dev --port 3001"
```

### 2.6 Common npm install Errors and Fixes

**Error: `better-sqlite3` native module build failure**

```
Symptom:
  npm ERR! gyp ERR! build error
  npm ERR! node-pre-gyp ERR! build error

Cause:
  Missing C/C++ build tools for native SQLite compilation.

Fix by platform:

  macOS:
    xcode-select --install

  Windows:
    npm install --global windows-build-tools
    # Or install Visual Studio Build Tools with "Desktop development with C++"

  Linux (Ubuntu/Debian):
    sudo apt-get install -y build-essential python3

  All platforms (retry):
    rm -rf node_modules package-lock.json
    npm install
```

**Error: `ERESOLVE unable to resolve dependency tree`**

```
Cause:
  Peer dependency conflicts (common with React 19).

Fix:
  npm install --legacy-peer-deps
```

**Error: `EACCES: permission denied`**

```
Cause:
  npm trying to write to system directories.

Fix:
  # Never use sudo with npm install. Instead fix ownership:
  sudo chown -R $(whoami) ~/.npm
  # Or use nvm which installs to user directory.
```

**Error: `npm WARN deprecated` warnings**

```
Cause:
  Transitive dependencies with deprecation notices.

Fix:
  These are warnings, not errors. The app will still work.
  Safe to ignore unless they are actual errors (ERR!).
```

**Error: `Module not found: Can't resolve '@/...'`**

```
Cause:
  TypeScript path aliases not resolving.

Fix:
  1. Ensure tsconfig.json has: "paths": { "@/*": ["./src/*"] }
  2. Delete .next directory: rm -rf .next
  3. Restart: npm run dev
```

### 2.7 Full Installation Walkthrough

```bash
# 1. Clone or navigate to the project
cd psmanager

# 2. Install dependencies
npm install

# 3. Configure environment
echo "ANTHROPIC_API_KEY=sk-ant-api03-your-key-here" > .env.local

# 4. Initialize database (if needed)
npx drizzle-kit push

# 5. Start development server
npm run dev

# 6. Open in browser
open http://localhost:3000
```

**Verification checklist:**

```
[  ] Node.js 18.17+ installed          (node --version)
[  ] npm 9+ installed                  (npm --version)
[  ] pwsh 7.4+ installed               (pwsh --version)
[  ] npm install completed             (no ERR! lines)
[  ] .env.local created with API key   (cat .env.local)
[  ] data/ directory writable          (ls -la data/)
[  ] npm run dev starts without error  (visit http://localhost:3000)
[  ] Welcome screen loads              (Matrix rain + ASCII art visible)
[  ] Chat sends and receives           (type a message, see response)
```

---

## 3. Error Reference Guide

### 3.1 API Route Errors

| Error Code | Message | Source | Cause | Solution | Prevention |
|------------|---------|--------|-------|----------|------------|
| **500** | `ANTHROPIC_API_KEY not set` | `/api/chat` | `.env.local` missing or key not defined | Create/fix `.env.local` with valid key | Add to deployment checklist |
| **400** | `Script is required` | `/api/execute` | POST body missing `script` field or script is empty/non-string | Ensure request body contains `{ "script": "..." }` | Validate input before sending |
| **404** | `Not found` | `/api/scripts/[id]` | Script ID does not exist in database | Check if script was deleted; re-fetch script list | Refresh library before operations |
| **404** | `Not found` | `/api/conversations/[id]` | Conversation ID does not exist | Start a new chat; conversation may have been deleted | Handle 404 in frontend gracefully |
| **500** | `Internal Server Error` | Any route | Unhandled exception (DB error, ORM error, etc.) | Check Next.js server console for stack trace | Add error monitoring |

### 3.2 Chat Streaming Errors

| Error (SSE data) | Cause | Solution | Prevention |
|-------------------|-------|----------|------------|
| `{"type":"error","content":"..."}` | Generic catch-all from chat route | Read the `content` field for details | Varies by content |
| `Error: Failed to get response.` | Fetch failed (network, CORS, abort) | Check network tab; ensure server is running | Verify server health before sending |
| `No response stream` | `res.body` was null | Server returned non-streaming response; possible proxy issue | Ensure no proxy is buffering SSE |
| JSON parse error in SSE | Partial chunk split across `data:` lines | Usually a race condition with `TextDecoder`; retry the message | Self-resolving; consider buffering logic |

### 3.3 Anthropic / Claude API Errors

| Error Type | HTTP Status | Error Message | Cause | Solution | Prevention |
|------------|-------------|---------------|-------|----------|------------|
| `authentication_error` | 401 | `invalid x-api-key` | API key is wrong, expired, or malformed | Get a new key from console.anthropic.com | Rotate keys regularly |
| `permission_error` | 403 | `Your API key does not have permission...` | Key lacks required permissions | Check key permissions in Anthropic console | Use keys with correct scopes |
| `rate_limit_error` | 429 | `Rate limit exceeded` | Too many requests per minute/day | Wait and retry; implement exponential backoff | Add rate limiting middleware |
| `overloaded_error` | 529 | `Anthropic API is temporarily overloaded` | High demand on Anthropic servers | Wait 30-60 seconds and retry | Implement retry with backoff |
| `invalid_request_error` | 400 | `model: ... is not available` | Model ID is wrong or deprecated | Update `claude-provider.ts` with current model ID | Pin model versions |
| `invalid_request_error` | 400 | `max_tokens: ... exceeds maximum` | Requested too many tokens | Reduce `max_tokens` (currently 4096) | Stay within model limits |
| `invalid_request_error` | 400 | `messages: ... too many tokens in input` | Conversation history too long | Start a new conversation; implement history trimming | Limit message history length |
| `api_error` | 500 | `Internal server error` | Anthropic server issue | Retry after a few seconds | Implement retry logic |

### 3.4 Execution Errors

| Error | Cause | Solution | Prevention |
|-------|-------|----------|------------|
| `spawn pwsh ENOENT` | `pwsh` not found in PATH | Install PowerShell 7+ (see Section 2.1) | Verify pwsh at deployment time |
| `Script execution timed out` | Script ran longer than 60 seconds | Optimize script or increase timeout in `execute/route.ts` | Add timeout warnings in UI |
| Exit code `1` with stderr | PowerShell script error | Read stderr for specific error; fix the script | Use try/catch in scripts |
| Exit code `null` | Process killed (SIGTERM/SIGKILL) | Killed by user or OS OOM; check system memory | Monitor memory usage |
| `EPERM` / `EACCES` | Permission denied for child process | Fix file/directory permissions | Run as appropriate user |
| Garbled output (encoding) | Non-UTF8 output from PowerShell | Set `$OutputEncoding` in script or add `-Encoding UTF8` to cmdlets | Use `[Console]::OutputEncoding = [Text.Encoding]::UTF8` |

### 3.5 Database Errors

| Error | Cause | Solution | Prevention |
|-------|-------|----------|------------|
| `SQLITE_BUSY: database is locked` | Concurrent write operations | Wait and retry; busy_timeout is 5000ms | Use WAL mode (already enabled) |
| `SQLITE_CORRUPT: database disk image is malformed` | DB file corrupted (power loss, disk issue) | Restore from backup; delete and reinitialize | Regular backups; use UPS |
| `SQLITE_FULL: database or disk is full` | Disk space exhausted | Free disk space; clean old executions | Monitor disk usage |
| `SQLITE_READONLY: attempt to write a readonly database` | File permissions wrong | `chmod 664 data/psmanager.db` | Ensure correct ownership |
| `SQLITE_CONSTRAINT: FOREIGN KEY constraint failed` | Trying to insert with invalid reference | Ensure conversation exists before inserting messages | Validate references |
| `SQLITE_CANTOPEN: unable to open database file` | `data/` directory missing or unwritable | `mkdir -p data && chmod 755 data` | Create dir in startup script |
| `no such table: ...` | Tables not created | Run `npx drizzle-kit push` to sync schema | Include in setup script |

### 3.6 Network / Browser Errors

| Error | Cause | Solution | Prevention |
|-------|-------|----------|------------|
| `net::ERR_CONNECTION_REFUSED` | Server not running | Start the dev server: `npm run dev` | Use process manager |
| `net::ERR_BLOCKED_BY_CLIENT` | Ad blocker blocking API calls | Disable ad blocker for localhost | Whitelist localhost |
| `TypeError: Failed to fetch` | Network disconnected or CORS issue | Check network connection; verify server is on same origin | Health check endpoint |
| `AbortError` | User cancelled or timeout | Expected when user navigates away | No action needed |
| SSE events not arriving | Proxy/CDN buffering SSE responses | Configure proxy to pass `text/event-stream` without buffering | Set `X-Accel-Buffering: no` |
| Mixed content error | HTTPS page loading HTTP resource | Serve everything over same protocol | Use consistent protocol |

---

## 4. Common Issues & Solutions

### Issue #1: Chat Not Streaming Responses

**Problem:** You send a message but no response appears, or the response appears all at once after a long delay.

**Symptoms:**
- Blinking cursor shows indefinitely
- Message appears instantly after 10-30 seconds
- Console shows no SSE events

**Root Cause:** SSE (Server-Sent Events) are being buffered by a proxy, middleware, or browser extension.

**Step-by-step fix:**

```
1. Open browser Developer Tools (F12 or Cmd+Option+I)
2. Go to the Network tab
3. Send a chat message
4. Look for the /api/chat request
5. Check the "Type" column -- it should say "eventsource" or "text/event-stream"
6. If it says "xhr" or "fetch", SSE is not being handled properly

If using a reverse proxy (nginx):
  Add to your location block:
    proxy_buffering off;
    proxy_cache off;
    proxy_set_header Connection '';
    proxy_http_version 1.1;
    chunked_transfer_encoding off;
    proxy_set_header X-Accel-Buffering no;

If using Cloudflare:
  Disable "Rocket Loader" and "Auto Minify" for your domain.

If an ad blocker is interfering:
  Disable it for localhost:3000.
```

---

### Issue #2: Scripts Timing Out

**Problem:** Execution always fails or hangs after 60 seconds.

**Symptoms:**
- Output panel shows partial output then stops
- Exit code is `null`
- stderr contains timeout message

**Root Cause:** The script exceeds the 60-second execution timeout defined in `execute/route.ts`.

**Step-by-step fix:**

```
1. Review the script for infinite loops or long-running operations.

2. For legitimately long scripts, increase the timeout in:
   File: src/app/api/execute/route.ts
   Line: const ps = spawn("pwsh", [...], { timeout: 60000 });
   Change 60000 to desired ms (e.g., 300000 for 5 minutes).

3. For scripts that wait on user input:
   The -NonInteractive flag prevents interactive prompts.
   Remove any Read-Host or $host.UI calls from the script.

4. For scripts doing large file operations:
   Consider streaming progress output with Write-Output
   so the user sees activity during execution.
```

---

### Issue #3: PowerShell Not Found

**Problem:** Clicking "Execute" results in an immediate error.

**Symptoms:**
- stderr shows: `spawn pwsh ENOENT`
- Error appears instantly (no execution attempted)

**Root Cause:** `pwsh` (PowerShell 7+) is not installed or not in the system PATH.

**Step-by-step fix:**

```
1. Verify pwsh is installed:
   pwsh --version

2. If not installed, follow installation steps in Section 2.1.

3. If installed but not found:
   which pwsh          # macOS/Linux
   where.exe pwsh      # Windows

4. If the path exists but Node.js cannot find it:
   a. Check the PATH that Node.js sees:
      node -e "console.log(process.env.PATH)"
   b. Add the pwsh directory to PATH in your shell profile:
      export PATH="/usr/local/bin:$PATH"  # adjust path

5. Restart the Next.js server after PATH changes.
```

**Troubleshooting flowchart:**

```
  pwsh --version works?
      |
      +-- YES --> Node.js can find it?
      |               |
      |               +-- YES --> Check file permissions
      |               |
      |               +-- NO --> Add pwsh location to PATH
      |                          Restart Next.js server
      |
      +-- NO --> Install PowerShell 7+
                 (See Section 2.1)
```

---

### Issue #4: Database Locked Errors

**Problem:** API requests fail with `SQLITE_BUSY` errors.

**Symptoms:**
- 500 errors on save/load operations
- "database is locked" in server console
- Intermittent failures under load

**Root Cause:** Multiple concurrent writes to SQLite. Although WAL mode and busy_timeout are enabled, extreme concurrency can exceed limits.

**Step-by-step fix:**

```
1. Verify WAL mode is active:
   sqlite3 data/psmanager.db "PRAGMA journal_mode;"
   Expected output: wal

2. If not in WAL mode, it should be set automatically on startup.
   Delete the database and restart:
   rm data/psmanager.db*
   npm run dev

3. If the issue persists:
   a. Check for zombie Node.js processes holding the DB:
      ps aux | grep node
      Kill any leftover processes.

   b. Remove stale lock files:
      rm data/psmanager.db-shm data/psmanager.db-wal

   c. Increase busy timeout in src/db/index.ts:
      sqlite.pragma("busy_timeout = 10000");  # 10 seconds
```

---

### Issue #5: API Key Not Working

**Problem:** Chat requests return "ANTHROPIC_API_KEY not set" or authentication errors.

**Symptoms:**
- 500 error on first chat message
- Error message: "ANTHROPIC_API_KEY not set"
- Or: streaming error with "authentication_error"

**Root Cause:** Missing, malformed, or expired API key.

**Step-by-step fix:**

```
1. Check if .env.local exists:
   ls -la .env.local
   cat .env.local

2. Verify the key format:
   - Must start with "sk-ant-api03-"
   - No quotes around the value
   - No spaces around the = sign
   - No trailing whitespace or newlines

3. Test the key directly:
   curl https://api.anthropic.com/v1/messages \
     -H "x-api-key: $(grep ANTHROPIC_API_KEY .env.local | cut -d= -f2)" \
     -H "anthropic-version: 2023-06-01" \
     -H "content-type: application/json" \
     -d '{"model":"claude-sonnet-4-5-20250929","max_tokens":10,"messages":[{"role":"user","content":"test"}]}'

4. If the key is valid but still not working:
   - Restart the Next.js server (it reads .env.local at startup)
   - Ensure .env.local is in the psmanager/ root (same dir as package.json)

5. If you get "rate_limit_error":
   - Check your usage at console.anthropic.com
   - You may have exceeded your plan's limits
```

---

### Issue #6: Slow Performance

**Problem:** The application feels sluggish, with slow page loads and delayed interactions.

**Symptoms:**
- Initial page load takes > 5 seconds
- Chat responses have long delays before first token
- UI animations stutter
- Library panel loads slowly

**Root Cause:** Multiple possible causes -- large database, excessive animations, or network latency.

**Step-by-step fix:**

```
1. Check database size:
   ls -lh data/psmanager.db
   If > 50MB, see Section 5 (Performance Tuning).

2. Disable animations (temporary test):
   Enable "prefers-reduced-motion" in your OS:
     macOS: System Settings > Accessibility > Display > Reduce motion
     Windows: Settings > Accessibility > Visual effects > Animation effects OFF

3. Check API latency:
   time curl -s https://api.anthropic.com/v1/messages \
     -H "x-api-key: YOUR_KEY" \
     -H "anthropic-version: 2023-06-01" \
     -H "content-type: application/json" \
     -d '{"model":"claude-sonnet-4-5-20250929","max_tokens":10,"messages":[{"role":"user","content":"hi"}]}'
   If > 5 seconds, the issue is API latency (not the app).

4. Check for memory leaks:
   Open DevTools > Memory tab > Take heap snapshot.
   If memory grows continuously, see Issue #25.

5. Build for production for best performance:
   npm run build && npm start
   (Development mode includes extra checks and slower hot-reload.)
```

---

### Issue #7: UI Rendering Issues

**Problem:** Layout is broken, elements overlap, or styles look wrong.

**Symptoms:**
- Green text not showing (appears as default black/white)
- Sidebar overlaps main content
- Matrix rain effect not visible
- Code blocks have no styling

**Root Cause:** CSS not loading, Tailwind CSS build failure, or browser compatibility issue.

**Step-by-step fix:**

```
1. Hard refresh the browser:
   Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (macOS)

2. Clear Next.js cache:
   rm -rf .next
   npm run dev

3. Verify Tailwind is configured:
   Check that postcss.config.mjs exists and contains @tailwindcss/postcss.

4. Check browser compatibility:
   Recommended: Chrome 120+, Firefox 120+, Safari 17+, Edge 120+
   Not supported: Internet Explorer (any version)

5. If fonts are not loading:
   Check network tab for font requests to fonts.googleapis.com
   Ensure firewall/proxy allows Google Fonts.
```

---

### Issue #8: Code Blocks Not Showing Action Buttons

**Problem:** PowerShell code blocks in AI responses do not show Run/Save/Copy buttons.

**Symptoms:**
- Code appears as plain text
- No toolbar above code blocks
- Buttons show for some blocks but not others

**Root Cause:** The code block parsing regex requires a specific format. The language tag must be present and the block must use triple backticks on their own lines.

**Step-by-step fix:**

```
1. The parser expects this exact format:
   ```powershell
   # code here
   ```

2. Blocks without a language tag get tagged as "text":
   - "text" blocks get a Copy button but NOT Run or Save buttons
   - Only "powershell" tagged blocks get Run and Save

3. If the AI is not generating properly tagged blocks:
   - This is handled by the system prompt
   - The system prompt in src/lib/ai/system-prompt.ts explicitly requests
     "powershell" language tags
   - If modified, restore the instruction about using ```powershell

4. The regex pattern is: /```(\w+)?\n([\s\S]*?)```/g
   If the backticks and language are on the same line as code, it may fail.
```

---

### Issue #9: Save to Library Failing

**Problem:** Clicking the Save button on a code block does nothing or shows an error.

**Symptoms:**
- Browser prompt for name appears but nothing saves
- Script does not appear in Library view
- Console shows 500 error on POST /api/scripts

**Root Cause:** Database write failure or missing required fields.

**Step-by-step fix:**

```
1. Open DevTools Network tab and retry the save.

2. Check the POST /api/scripts request:
   - Status should be 200 with JSON body { "id": "..." }
   - If 500, check the Next.js server console for the error

3. If "no such table: scripts":
   npx drizzle-kit push

4. If the browser prompt returns null (user clicked Cancel):
   The save is correctly aborted. This is expected behavior.

5. After saving, switch to the Library view to verify.
   The library fetches scripts fresh on mount.

6. If the script appears briefly then disappears:
   Check for JavaScript errors in the console.
```

---

### Issue #10: Conversation History Not Loading

**Problem:** Clicking a conversation in the sidebar does not load its messages.

**Symptoms:**
- Chat area remains empty after clicking a conversation
- Loading state persists indefinitely
- Console shows 404 on /api/conversations/[id]

**Root Cause:** Conversation was deleted, or database query failed.

**Step-by-step fix:**

```
1. Check if the conversation exists:
   sqlite3 data/psmanager.db "SELECT id, title FROM conversations;"

2. If the ID is missing, the conversation was deleted.
   Start a new chat.

3. If the ID exists but messages do not load:
   sqlite3 data/psmanager.db "SELECT COUNT(*) FROM messages WHERE conversation_id = 'THE_ID';"
   If 0, the messages were lost (possible DB corruption).

4. Verify the API is responding:
   curl http://localhost:3000/api/conversations/THE_ID
   Expected: JSON with messages array.

5. If you get a 500 error, check the server console for details.
```

---

### Issue #11: Search Not Finding Scripts

**Problem:** Library search returns no results even though matching scripts exist.

**Symptoms:**
- Search field shows "> No matches found."
- Scripts are visible when search is empty

**Root Cause:** Search filters on `name`, `content`, and `description` using case-insensitive `includes()`. Only client-side filtering -- no full-text search.

**Step-by-step fix:**

```
1. Search is case-insensitive but requires exact substring matches.
   - "Get-Process" will match "Get-Process" and "get-process"
   - "proc" will match "Get-Process" (substring match)
   - "Get Process" (with space) will NOT match "Get-Process"

2. Tags are NOT searched (they are stored as JSON strings).
   This is a known limitation.

3. If scripts are missing from the list entirely:
   - Check the Library tab directly (not search)
   - Run: sqlite3 data/psmanager.db "SELECT name FROM scripts;"
   - If empty, no scripts have been saved yet.
```

---

### Issue #12: Execution Output Garbled or Missing

**Problem:** Output from script execution contains strange characters or is incomplete.

**Symptoms:**
- Output shows `???` or garbled characters
- Unicode/emoji characters display incorrectly
- Output truncates mid-line

**Root Cause:** Character encoding mismatch between PowerShell and Node.js (both expect UTF-8 but PowerShell may default to a different encoding).

**Step-by-step fix:**

```
1. Add encoding configuration at the start of your scripts:
   [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
   $OutputEncoding = [System.Text.Encoding]::UTF8

2. If output is truncated, the SSE stream may have been interrupted.
   Check for network errors in the console.

3. For very large output (>1MB), the browser may struggle to render.
   See Issue #26 for large output handling.

4. If output is completely empty but exit code is 0:
   The script may be writing to a file instead of stdout.
   Add Write-Output statements to see results.
```

---

### Issue #13: Matrix Rain Effect Not Showing

**Problem:** The welcome screen has no animated background.

**Symptoms:**
- Plain dark background on the welcome screen
- No falling characters visible

**Root Cause:** Either "prefers-reduced-motion" is enabled, the canvas element failed to initialize, or the browser does not support the Canvas API.

**Step-by-step fix:**

```
1. Check if reduced motion is enabled:
   - The MatrixRain component respects prefers-reduced-motion
   - macOS: System Settings > Accessibility > Display > uncheck Reduce motion
   - Windows: Settings > Accessibility > Visual effects > enable Animation effects

2. Check browser console for canvas errors.

3. The effect only shows on the welcome screen (when messages are empty).
   Once you start chatting, it disappears by design.

4. The effect pauses when the tab is hidden (performance optimization).
   Switching back to the tab should resume it.
```

---

### Issue #14: New Chat Button Not Clearing State

**Problem:** Clicking "NEW_CHAT" in the sidebar does not clear the current conversation.

**Symptoms:**
- Previous messages remain visible
- New messages get appended to the old conversation

**Root Cause:** State management issue in the `useChat` hook or stale closure.

**Step-by-step fix:**

```
1. The newChat function resets: messages to [], conversationId to null.
   Verify in DevTools React component inspector.

2. If messages persist after clicking New Chat:
   - Hard refresh the page (Ctrl+Shift+R)
   - Clear browser localStorage and sessionStorage

3. If new messages still go to the old conversation:
   - Check that conversationId is null after newChat()
   - Open DevTools Console and monitor the /api/chat request body
   - The "conversationId" field should be null for new chats
```

---

### Issue #15: Rate Limiting from Anthropic API

**Problem:** Chat stops working after many rapid messages.

**Symptoms:**
- SSE stream delivers error: "Rate limit exceeded"
- 429 status in network tab
- Error appears after several quick messages

**Root Cause:** Anthropic enforces per-minute and per-day rate limits based on your plan tier.

**Step-by-step fix:**

```
1. Wait 60 seconds and try again.

2. Check your current usage:
   https://console.anthropic.com/settings/usage

3. Rate limits by tier (approximate):
   - Free: 5 requests/minute, 10,000 tokens/minute
   - Build: 50 requests/minute, 40,000 tokens/minute
   - Scale: 1,000 requests/minute, 400,000 tokens/minute

4. To reduce token usage:
   - Start new conversations instead of continuing very long ones
   - Keep prompts concise
   - The full conversation history is sent with each request
```

---

### Issue #16: Unable to Delete Conversations

**Problem:** Clicking the delete button on a conversation does nothing.

**Symptoms:**
- Conversation remains in sidebar after clicking trash icon
- No error in console
- Or: 500 error in network tab

**Root Cause:** Delete operation failing silently or event propagation issue.

**Step-by-step fix:**

```
1. The delete button uses e.stopPropagation() to prevent
   selecting the conversation when deleting.
   Ensure you are clicking the trash icon specifically.

2. Check DevTools Network for the DELETE request:
   DELETE /api/conversations/[id] should return { "ok": true }

3. If the sidebar does not refresh:
   The conversation list reloads based on activeConversationId changes.
   Try clicking another conversation then checking the list.

4. Manual cleanup via SQLite:
   sqlite3 data/psmanager.db "DELETE FROM messages WHERE conversation_id = 'THE_ID';"
   sqlite3 data/psmanager.db "DELETE FROM conversations WHERE id = 'THE_ID';"
```

---

### Issue #17: Application Crashes on Startup

**Problem:** `npm run dev` fails immediately with an error.

**Symptoms:**
- `Error: Cannot find module '...'`
- TypeScript compilation errors
- `SyntaxError: ...`

**Root Cause:** Corrupted node_modules, incompatible Node.js version, or corrupted build cache.

**Step-by-step fix:**

```
1. Clean everything and reinstall:
   rm -rf node_modules .next package-lock.json
   npm install
   npm run dev

2. If TypeScript errors persist:
   npx tsc --noEmit
   Fix any reported errors.

3. If the error mentions a specific module:
   npm install <module-name>

4. Verify Node.js version compatibility:
   node --version  # Must be >= 18.17.0

5. Last resort -- fresh clone:
   Copy .env.local and data/ to a safe location
   Delete the project directory
   Re-clone, npm install, restore .env.local and data/
```

---

### Issue #18: Shift+Enter Not Creating Newlines in Chat

**Problem:** Pressing Shift+Enter submits the message instead of adding a newline.

**Symptoms:**
- Cannot type multi-line messages

**Root Cause:** This would be a bug in the `handleKeyDown` logic, but the current code correctly checks for `!e.shiftKey` before submitting.

**Step-by-step fix:**

```
1. Verify: Enter alone should send; Shift+Enter should add a newline.
   This is the intended behavior.

2. If Enter adds a newline instead of sending:
   Check for browser extensions modifying keyboard behavior.

3. If neither works:
   Hard refresh the page.
   Check console for JavaScript errors preventing event handlers.
```

---

### Issue #19: Monaco Editor Issues (Future)

**Problem:** If the Monaco editor integration (for script editing) fails to load.

**Symptoms:**
- Blank area where editor should appear
- Console: "Could not load monaco-editor"
- Loading spinner indefinitely

**Root Cause:** Monaco editor is a heavy dependency that loads asynchronously. Network issues or CSP headers can block it.

**Step-by-step fix:**

```
1. Monaco requires downloading additional resources at runtime.
   Ensure your network allows connections to cdn.jsdelivr.net
   (or wherever the monaco files are hosted).

2. If behind a strict CSP:
   Add script-src and worker-src for the CDN domain.

3. Clear browser cache and reload.

4. @monaco-editor/react (v4.7.0) is listed in dependencies.
   If not yet integrated into the UI, this is expected.
```

---

### Issue #20: Conversations Loading on Every Sidebar Render

**Problem:** The sidebar re-fetches conversations unnecessarily.

**Symptoms:**
- Visible flicker in the sidebar conversation list
- Network tab shows repeated GET /api/conversations requests

**Root Cause:** The `useEffect` in Sidebar depends on `activeConversationId`, causing re-fetches whenever it changes.

**Step-by-step fix:**

```
This is expected behavior -- the sidebar refreshes when you
switch conversations so it can reflect updated titles/timestamps.

If the flickering is bothersome:
1. This is a cosmetic issue that does not affect functionality.
2. Consider implementing SWR or React Query for smart caching.
3. Or add a debounce to the fetch call.
```

---

### Issue #21: CORS Errors in Development

**Problem:** Cross-origin requests blocked when using a different frontend URL.

**Symptoms:**
- Console: `Access to fetch at 'http://localhost:3000/api/...' has been blocked by CORS policy`

**Root Cause:** Accessing the API from a different origin (e.g., a separate frontend dev server on port 5173).

**Step-by-step fix:**

```
1. PS Manager is a monolithic Next.js app -- the UI and API
   are served from the same origin. CORS should not apply.

2. If you see CORS errors:
   - Ensure you are accessing the app at http://localhost:3000
   - NOT http://127.0.0.1:3000 (some browsers treat these differently)

3. If running behind a reverse proxy:
   Add appropriate CORS headers in your proxy configuration.
```

---

### Issue #22: Scripts with Parameters Not Executing Correctly

**Problem:** Scripts that expect command-line parameters fail when run.

**Symptoms:**
- Script runs but parameters are not populated
- Error: "A parameter cannot be found that matches..."

**Root Cause:** The execution route passes the entire script as a `-Command` string. It does not support passing separate parameters.

**Step-by-step fix:**

```
1. The execute endpoint runs:
   pwsh -NoProfile -NonInteractive -Command "<your script>"

2. param() blocks in -Command mode work differently than scripts:
   - Instead of: param([string]$Name = "World")
   - Hardcode values: $Name = "World"
   - Or use $args if needed

3. For scripts requiring parameters, modify the script to include
   the parameter values inline before running.
```

---

### Issue #23: .env.local Changes Not Taking Effect

**Problem:** After updating .env.local, the old values are still used.

**Symptoms:**
- Changed API key but still getting old key's errors
- Added new variables but they are undefined

**Root Cause:** Next.js reads `.env.local` at startup. Changes require a server restart.

**Step-by-step fix:**

```
1. Stop the development server (Ctrl+C)
2. Verify .env.local changes: cat .env.local
3. Restart: npm run dev
4. Note: "NEXT_PUBLIC_" prefixed vars require a full rebuild for client access
```

---

### Issue #24: Build Failures for Production

**Problem:** `npm run build` fails with type errors or import errors.

**Symptoms:**
- TypeScript compilation errors during build
- "Module not found" errors
- Build hangs indefinitely

**Root Cause:** Development mode is more lenient than production builds.

**Step-by-step fix:**

```
1. Fix TypeScript errors:
   npx tsc --noEmit
   Address all reported errors.

2. Check for dynamic imports that fail at build time:
   next.config.ts may need serverExternalPackages for native modules:

   const nextConfig = {
     serverExternalPackages: ['better-sqlite3'],
   };

3. If build hangs:
   rm -rf .next
   npm run build

4. Ensure data/ directory exists (DB initialization happens at runtime).
```

---

### Issue #25: Memory Usage Growing Over Time

**Problem:** The Node.js process or browser tab consumes increasing memory.

**Symptoms:**
- Server process memory grows past 500MB
- Browser tab becomes unresponsive
- System swap usage increases

**Root Cause:** Possible causes: SSE streams not closing, conversation history accumulating in memory, or Matrix Rain canvas leak.

**Step-by-step fix:**

```
Server-side memory:
1. Check Node.js memory:
   node -e "setInterval(() => console.log(process.memoryUsage()), 5000)"

2. The database connection is a singleton (lazy-initialized).
   This is efficient but means the DB stays open for the process lifetime.

3. Each SSE stream holds its response open until complete.
   If many concurrent chats, memory scales linearly.

4. Set a Node.js memory limit:
   NODE_OPTIONS=--max-old-space-size=512 npm run dev

Client-side memory:
1. Matrix Rain canvas runs requestAnimationFrame continuously.
   It pauses when the tab is hidden (already implemented).

2. Very long conversations accumulate in React state.
   Start a new chat to free memory.

3. Check DevTools > Performance > Memory for leak patterns.
```

---

### Issue #26: Large Execution Output Freezes Browser

**Problem:** Scripts that produce megabytes of output cause the browser to freeze.

**Symptoms:**
- Browser tab becomes unresponsive
- Output panel stops updating
- Chrome "Page Unresponsive" dialog

**Root Cause:** Each SSE chunk appends to a state string. React re-renders on every update with the full string.

**Step-by-step fix:**

```
1. For scripts that produce large output, redirect to a file:
   Your-Command | Out-File -FilePath output.txt
   Get-Content output.txt | Select-Object -Last 100

2. Limit output in the script:
   Your-Command | Select-Object -First 1000

3. Use Format-Table or Format-List to reduce output volume:
   Get-Process | Format-Table Name, CPU -AutoSize

4. If the browser is already frozen:
   - Wait 30-60 seconds for the script to timeout
   - Or force-close the tab and reopen
```

---

### Issue #27: Dark Mode / Theme Issues

**Problem:** The cyberpunk theme appears broken or unreadable.

**Symptoms:**
- White background instead of dark
- Text invisible (white on white)
- Neon colors not showing

**Root Cause:** CSS variables not loading, or browser/OS overriding dark mode.

**Step-by-step fix:**

```
1. The app forces dark mode via <html lang="en" className="dark">.
   It does not respect system theme preferences.

2. If using a browser extension that forces light mode:
   Disable it for localhost.

3. If CSS is not loading at all:
   rm -rf .next
   npm run dev

4. Check that globals.css is imported in layout.tsx.
```

---

### Issue #28: Sidebar Width Issues on Small Screens

**Problem:** Sidebar takes too much space on narrow screens, pushing content off-screen.

**Symptoms:**
- Chat area is too narrow to be usable
- Sidebar and main content overlap
- Horizontal scrollbar appears

**Root Cause:** The sidebar has a fixed width of `w-64` (256px). There is no responsive breakpoint to hide or collapse it.

**Step-by-step fix:**

```
1. Current minimum recommended screen width: 768px.

2. On smaller screens:
   - Use browser zoom (Ctrl/Cmd + minus) to shrink the UI
   - Or use full-screen mode (F11)

3. This is a known limitation. A collapsible sidebar
   is recommended for future implementation.
```

---

### Issue #29: Multiple Tabs Cause Database Conflicts

**Problem:** Opening PS Manager in multiple browser tabs causes intermittent errors.

**Symptoms:**
- SQLITE_BUSY errors in one or both tabs
- Conversations created in one tab not visible in the other
- Race conditions on save operations

**Root Cause:** Each tab's requests go to the same Node.js process and SQLite database. WAL mode handles concurrent reads well, but concurrent writes can conflict.

**Step-by-step fix:**

```
1. WAL mode (already enabled) supports concurrent reads with writes.
   busy_timeout of 5000ms handles most contention.

2. If issues persist:
   - Use only one tab at a time for write operations
   - The sidebar does not auto-refresh across tabs
   - Manually refresh the page in the second tab

3. This is inherent to SQLite. For multi-user scenarios,
   consider migrating to PostgreSQL.
```

---

### Issue #30: Clipboard Copy Fails on HTTP

**Problem:** The "Copy" button on code blocks does nothing.

**Symptoms:**
- Clicking Copy shows no feedback
- Clipboard content unchanged
- Console: `DOMException: ... clipboard API`

**Root Cause:** `navigator.clipboard.writeText()` requires a secure context (HTTPS) in most browsers.

**Step-by-step fix:**

```
1. localhost is considered a secure context in most browsers.
   If this fails, you may be accessing via IP (e.g., 192.168.1.x).

2. Fix: access the app via http://localhost:3000, not by IP.

3. If you must use a non-localhost hostname:
   Set up HTTPS with a self-signed certificate:
   npm install --save-dev local-ssl-proxy
   npx local-ssl-proxy --source 3001 --target 3000
   Access via https://localhost:3001
```

---

### Issue #31: AI Generates Non-PowerShell Code

**Problem:** Claude sometimes generates Python, Bash, or other languages instead of PowerShell.

**Symptoms:**
- Code blocks tagged as `python`, `bash`, etc.
- No Run/Save buttons on the code block
- Script fails with syntax errors when manually executed

**Root Cause:** The AI may interpret ambiguous requests in the context of other languages.

**Step-by-step fix:**

```
1. Be explicit in your prompt:
   "Write a PowerShell script that..." instead of "Write a script that..."

2. The system prompt instructs Claude to use PowerShell, but
   if you ask for something that is more natural in another language
   (e.g., "parse this JSON with jq"), it may comply.

3. Only code blocks tagged as "powershell" get Run/Save buttons.
   Code in other languages can still be copied.
```

---

### Issue #32: Font Not Loading (JetBrains Mono)

**Problem:** The monospace font looks different from expected.

**Symptoms:**
- Generic monospace font displayed instead of JetBrains Mono
- Layout shifts after font loads
- Network errors for font files

**Root Cause:** Google Fonts CDN blocked by firewall, DNS, or content blocker.

**Step-by-step fix:**

```
1. The font is loaded via next/font/google in layout.tsx.
   Next.js downloads and self-hosts the font at build time.

2. In development, fonts may load from Google CDN.
   Check Network tab for requests to fonts.googleapis.com.

3. If blocked:
   - Allow fonts.googleapis.com and fonts.gstatic.com in your firewall
   - Or run npm run build to self-host the font
```

---

### Issue #33: SSE Events Split Across Chunks

**Problem:** Occasionally the chat or execution output drops text or shows JSON parse errors.

**Symptoms:**
- Console: `SyntaxError: Unexpected end of JSON input`
- Missing portions of AI responses
- Garbled text in output panel

**Root Cause:** The TextDecoder may return partial lines when a chunk boundary falls in the middle of a `data: {...}\n\n` event.

**Step-by-step fix:**

```
1. This is a known edge case in the SSE parsing in use-chat.ts
   and use-execution.ts.

2. The current parser splits on "\n" and checks for "data: " prefix.
   If a chunk ends mid-JSON, the parse fails.

3. Workaround: Retry the message if it appears corrupted.

4. For a permanent fix, implement a proper SSE parser that buffers
   partial lines across chunks.
```

---

### Issue #34: Scripts Saved Without Description or Tags

**Problem:** Scripts in the library have no description or tags.

**Symptoms:**
- Library shows scripts with name only
- No way to add description after saving
- Tags array is empty

**Root Cause:** The save flow in `page.tsx` only prompts for the script name. Description and tags are not collected.

**Step-by-step fix:**

```
1. This is a current limitation of the UI.
   Only the name is prompted via browser prompt().

2. To add descriptions/tags manually:
   sqlite3 data/psmanager.db \
     "UPDATE scripts SET description = 'My description', tags = '[\"tag1\",\"tag2\"]' WHERE name = 'My Script';"

3. Or use the PUT endpoint:
   curl -X PUT http://localhost:3000/api/scripts/SCRIPT_ID \
     -H "Content-Type: application/json" \
     -d '{"name":"My Script","description":"Does something","content":"Get-Process","tags":["admin","process"]}'
```

---

### Issue #35: Application Not Working Behind VPN or Corporate Proxy

**Problem:** API calls to Anthropic fail when on VPN or corporate network.

**Symptoms:**
- Chat requests timeout
- "ECONNREFUSED" or "ENOTFOUND" errors
- Works fine on home network

**Root Cause:** Corporate proxy/firewall blocking outbound requests to api.anthropic.com.

**Step-by-step fix:**

```
1. Verify connectivity to Anthropic API:
   curl -v https://api.anthropic.com/v1/messages

2. If blocked, configure proxy for Node.js:
   HTTP_PROXY=http://proxy.company.com:8080 \
   HTTPS_PROXY=http://proxy.company.com:8080 \
   npm run dev

3. Some proxies require certificate configuration:
   NODE_EXTRA_CA_CERTS=/path/to/corporate-ca.pem npm run dev

4. If the proxy requires authentication:
   HTTP_PROXY=http://user:password@proxy.company.com:8080 npm run dev
```

---

## 5. Performance Tuning Guide

### 5.1 Database Optimization

**WAL Mode (Already Enabled):**

The database initializer in `src/db/index.ts` enables WAL mode:

```
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("busy_timeout = 5000");
```

WAL mode provides:
- Concurrent reads while writing
- Better performance for mixed read/write workloads
- Crash recovery via the write-ahead log

**Additional Recommended Pragmas:**

Add these to `src/db/index.ts` after the existing pragmas for better performance:

```
sqlite.pragma("synchronous = NORMAL");     -- Faster writes (WAL protects against corruption)
sqlite.pragma("cache_size = -64000");      -- 64MB page cache (default is ~2MB)
sqlite.pragma("temp_store = MEMORY");      -- Temp tables in memory
sqlite.pragma("mmap_size = 268435456");    -- 256MB memory-mapped I/O
```

**Indexing Recommendations:**

The current schema has no explicit indexes beyond primary keys. For better query performance on large datasets, consider adding:

```sql
-- Speed up message lookups by conversation
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);

-- Speed up script searches
CREATE INDEX IF NOT EXISTS idx_scripts_updated ON scripts(updated_at DESC);

-- Speed up execution history
CREATE INDEX IF NOT EXISTS idx_executions_created ON executions(created_at DESC);
```

**Database Vacuuming:**

Over time, deleted records leave gaps in the database file. Periodically compact:

```bash
sqlite3 data/psmanager.db "VACUUM;"
```

**Monitor Database Size:**

```bash
# Check total size
ls -lh data/psmanager.db

# Check table sizes
sqlite3 data/psmanager.db "
  SELECT 'conversations' AS tbl, COUNT(*) AS rows FROM conversations
  UNION ALL
  SELECT 'messages', COUNT(*) FROM messages
  UNION ALL
  SELECT 'scripts', COUNT(*) FROM scripts
  UNION ALL
  SELECT 'executions', COUNT(*) FROM executions;
"
```

**Cleanup Old Execution Records:**

Execution records can accumulate quickly. Purge old ones:

```bash
# Delete executions older than 30 days
sqlite3 data/psmanager.db "
  DELETE FROM executions
  WHERE created_at < strftime('%s', 'now', '-30 days') * 1000;
"
```

### 5.2 Browser Performance

**Disable Animations for Better Performance:**

The app respects the `prefers-reduced-motion` media query. Enable it:

- **macOS:** System Settings > Accessibility > Display > Reduce motion
- **Windows:** Settings > Accessibility > Visual effects > disable Animation effects
- **Linux (GNOME):** gsettings set org.gnome.desktop.interface enable-animations false

When reduced motion is enabled, the following are disabled:
- Matrix Rain background animation
- Glitch text effect
- Neon pulse animations
- Breathing glow effects
- Slide-in animations
- Blinking cursor
- Scanline overlay

**DevTools Performance Profiling:**

```
1. Open DevTools (F12)
2. Go to Performance tab
3. Click Record, interact with the app, click Stop
4. Look for:
   - Long tasks (>50ms) in the Main thread
   - Excessive layout/paint operations
   - Large JavaScript heap
```

### 5.3 Large Script Handling

For scripts with thousands of lines:

```
1. The CodeBlock component renders all code in a single <pre> tag.
   Very large scripts (>5000 lines) may cause rendering lag.

2. Break large scripts into smaller modules when possible.

3. For viewing large scripts, use the Library panel which shows
   only the first few lines via CSS line-clamp.

4. Monaco Editor (included as a dependency) can handle large files
   better than raw <pre> rendering, when integrated.
```

### 5.4 Long Execution Output Management

```
1. Output is accumulated in React state as a growing string.
   For output exceeding ~100KB, expect some rendering delay.

2. Mitigation strategies in your scripts:
   a. Pipe to Out-Null for operations you don't need to see
   b. Use Write-Progress instead of Write-Output for status updates
   c. Redirect verbose output: Your-Command 3>$null 4>$null
   d. Limit results: Get-ChildItem | Select-Object -First 100

3. The output panel auto-scrolls. For very long output,
   scrolling back up may be sluggish.
```

### 5.5 Network Optimization

```
1. API calls to Anthropic are the primary latency source.
   First-token latency is typically 500ms-2000ms depending on load.

2. The SSE connection stays open for the duration of a response.
   Ensure your network does not have idle connection timeouts < 120s.

3. Production build (npm run build && npm start) serves
   optimized static assets vs development mode.

4. If deploying behind a CDN:
   - Cache static assets (/_next/static/*)
   - Do NOT cache API routes (/api/*)
   - Ensure SSE passthrough for /api/chat and /api/execute
```

---

## 6. Backup & Recovery

### 6.1 Database Backup Procedures

**Manual Backup:**

```bash
# Simple file copy (safe because WAL mode handles consistency)
cp data/psmanager.db data/psmanager.db.backup-$(date +%Y%m%d)

# For a fully consistent backup, use SQLite's backup API:
sqlite3 data/psmanager.db ".backup data/psmanager.db.backup"
```

**Automated Backup Script (PowerShell, naturally):**

```powershell
# backup-psmanager.ps1
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$source = "./data/psmanager.db"
$dest = "./backups/psmanager-$timestamp.db"

if (-not (Test-Path "./backups")) {
    New-Item -ItemType Directory -Path "./backups"
}

Copy-Item $source $dest
Write-Output "Backup created: $dest"

# Keep only last 7 backups
Get-ChildItem ./backups/psmanager-*.db |
    Sort-Object LastWriteTime -Descending |
    Select-Object -Skip 7 |
    Remove-Item -Force
```

**Scheduled Backup (cron):**

```bash
# Add to crontab (crontab -e):
0 */6 * * * cd /path/to/psmanager && sqlite3 data/psmanager.db ".backup data/backups/psmanager-$(date +\%Y\%m\%d-\%H\%M).db"
```

### 6.2 Script Export / Import

**Export all scripts to JSON:**

```bash
sqlite3 data/psmanager.db -json "SELECT * FROM scripts;" > scripts-export.json
```

**Export a single script to a .ps1 file:**

```bash
sqlite3 data/psmanager.db "SELECT content FROM scripts WHERE name = 'My Script';" > my-script.ps1
```

**Export all scripts as individual .ps1 files:**

```bash
sqlite3 data/psmanager.db "SELECT name, content FROM scripts;" | while IFS='|' read -r name content; do
  filename=$(echo "$name" | tr ' ' '_' | tr -cd '[:alnum:]_-').ps1
  echo "$content" > "exported-scripts/$filename"
done
```

**Import scripts via the API:**

```bash
curl -X POST http://localhost:3000/api/scripts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Imported Script",
    "description": "Imported from backup",
    "content": "Get-Process | Sort-Object CPU -Descending | Select-Object -First 10",
    "tags": ["imported", "process"]
  }'
```

**Bulk import from JSON:**

```bash
cat scripts-export.json | jq -c '.[]' | while read -r script; do
  curl -s -X POST http://localhost:3000/api/scripts \
    -H "Content-Type: application/json" \
    -d "$script"
done
```

### 6.3 Conversation Backup

**Export all conversations with messages:**

```bash
sqlite3 data/psmanager.db -json "
  SELECT c.id, c.title, c.created_at,
    json_group_array(json_object('role', m.role, 'content', m.content, 'created_at', m.created_at)) AS messages
  FROM conversations c
  LEFT JOIN messages m ON m.conversation_id = c.id
  GROUP BY c.id
  ORDER BY c.updated_at DESC;
" > conversations-export.json
```

### 6.4 Disaster Recovery Steps

```
DISASTER RECOVERY FLOWCHART:

  Is the database file present?
      |
      +-- NO --> Is there a backup?
      |              |
      |              +-- YES --> Restore backup:
      |              |           cp backups/latest.db data/psmanager.db
      |              |           Restart server.
      |              |
      |              +-- NO --> Fresh start:
      |                         npx drizzle-kit push
      |                         (Creates empty tables)
      |
      +-- YES --> Is it corrupted?
                     |
                     +-- YES --> Try recovery:
                     |           sqlite3 data/psmanager.db ".recover" | \
                     |             sqlite3 data/psmanager-recovered.db
                     |           If recovery fails, restore from backup.
                     |
                     +-- NO --> Is the .wal file very large?
                                  |
                                  +-- YES --> Checkpoint the WAL:
                                  |           sqlite3 data/psmanager.db "PRAGMA wal_checkpoint(TRUNCATE);"
                                  |
                                  +-- NO --> Database is healthy.
                                             Issue is elsewhere.
```

### 6.5 Data Migration Guide

**Migrating to a new machine:**

```bash
# On the old machine:
tar czf psmanager-backup.tar.gz \
  .env.local \
  data/psmanager.db \
  package.json \
  package-lock.json

# On the new machine:
tar xzf psmanager-backup.tar.gz
npm install
npm run dev
```

**Migrating to a different database (PostgreSQL):**

```
1. Export data from SQLite:
   sqlite3 data/psmanager.db -json "SELECT * FROM conversations;" > conversations.json
   sqlite3 data/psmanager.db -json "SELECT * FROM messages;" > messages.json
   sqlite3 data/psmanager.db -json "SELECT * FROM scripts;" > scripts.json
   sqlite3 data/psmanager.db -json "SELECT * FROM executions;" > executions.json

2. Update drizzle.config.ts to use PostgreSQL dialect.

3. Update src/db/index.ts to use drizzle-orm/node-postgres.

4. Run migrations: npx drizzle-kit push

5. Import the JSON data into PostgreSQL tables.
```

---

## 7. System Administration

### 7.1 Log File Locations and Formats

PS Manager uses Next.js default logging (stdout/stderr). There are no dedicated log files by default.

**Server logs (development):**

```
Location: stdout of the terminal running "npm run dev"
Format: Next.js request logging
Example:
  ○ Compiling /api/chat ...
  ✓ Compiled /api/chat in 234ms
  GET / 200 in 45ms
  POST /api/chat 200 in 3241ms
```

**Enabling detailed logging:**

```bash
# Enable Next.js verbose logging:
DEBUG=* npm run dev

# Log only specific namespaces:
DEBUG=next:* npm run dev
```

**Redirect logs to a file:**

```bash
npm run dev 2>&1 | tee -a logs/psmanager-$(date +%Y%m%d).log
```

**Structured logging (recommended for production):**

Add to `next.config.ts`:

```typescript
const nextConfig: NextConfig = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};
```

### 7.2 Monitoring Recommendations

**Process Monitoring:**

```bash
# Watch Node.js memory and CPU
while true; do
  ps -o pid,rss,pcpu,comm -p $(pgrep -f "next-server") 2>/dev/null
  sleep 5
done
```

**Database Monitoring:**

```bash
# Check database integrity
sqlite3 data/psmanager.db "PRAGMA integrity_check;"

# Check WAL size
ls -lh data/psmanager.db-wal

# Check page count and freelist
sqlite3 data/psmanager.db "PRAGMA page_count; PRAGMA freelist_count;"
```

**Application Metrics to Track:**

| Metric | How to Check | Warning Threshold |
|--------|-------------|-------------------|
| DB file size | `ls -lh data/psmanager.db` | > 100 MB |
| WAL file size | `ls -lh data/psmanager.db-wal` | > 50 MB |
| Node.js RSS | `ps -o rss -p $(pgrep -f next-server)` | > 512 MB |
| Conversation count | SQL: `SELECT COUNT(*) FROM conversations` | > 1000 |
| Message count | SQL: `SELECT COUNT(*) FROM messages` | > 10000 |
| Execution count | SQL: `SELECT COUNT(*) FROM executions` | > 5000 |

### 7.3 Health Check Endpoints

PS Manager does not include a dedicated health check endpoint out of the box. You can test health by:

```bash
# Check if the server is responding:
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/conversations
# Expected: 200

# Check if the database is accessible:
curl -s http://localhost:3000/api/scripts | head -c 100
# Expected: JSON array (even if empty: [])

# Check if the AI provider is configured:
curl -s -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"ping"}' \
  -o /dev/null -w "%{http_code}"
# Expected: 200 (streaming response)
# If 500: API key not set
```

### 7.4 Resource Usage Guidelines

| Resource | Development | Production | Notes |
|----------|-------------|------------|-------|
| CPU | 1 core | 1-2 cores | Mostly I/O bound |
| RAM | 256 MB | 128-256 MB | Increases with concurrent users |
| Disk (app) | ~300 MB | ~150 MB | node_modules + .next |
| Disk (data) | Variable | Variable | Grows with usage |
| Network | Moderate | Moderate | Mostly Anthropic API traffic |
| Concurrent users | 1-3 | 1-5 | SQLite limits concurrency |

### 7.5 Update Procedures

**Updating Dependencies:**

```bash
# Check for outdated packages:
npm outdated

# Update all packages to latest compatible versions:
npm update

# Update a specific package:
npm install next@latest

# For major version upgrades, check changelogs first:
npm install next@17  # Example: major version bump
```

**Updating the Application:**

```bash
# 1. Backup data first
cp data/psmanager.db data/psmanager.db.pre-update

# 2. Pull latest code
git pull origin main

# 3. Install updated dependencies
npm install

# 4. Run any new migrations
npx drizzle-kit push

# 5. Rebuild (production only)
npm run build

# 6. Restart
npm start  # or: npm run dev
```

---

## 8. Security Hardening

### 8.1 API Key Security

```
CRITICAL: Never commit .env.local to version control.

Verification:
  1. .env.local is listed in .gitignore (confirmed)
  2. .env* is also listed in .gitignore (confirmed)
  3. Run: git log --all --full-history -- .env.local
     Should return nothing (key was never committed)

Best practices:
  - Rotate API keys quarterly
  - Use different keys for development and production
  - Set spending limits in the Anthropic console
  - Monitor API usage for unexpected spikes
  - Never share keys via chat, email, or code comments
```

**If a key is accidentally committed:**

```bash
# 1. Immediately revoke the key at console.anthropic.com
# 2. Generate a new key
# 3. Update .env.local with the new key
# 4. Remove from git history:
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch .env.local' \
  --prune-empty --tag-name-filter cat -- --all
git push --force
# 5. Rotate the compromised key (step 1)
```

### 8.2 Execution Policy Configuration

PS Manager executes arbitrary PowerShell scripts on the server machine. This is the highest security concern.

**Risk Assessment:**

```
+-----------------------------------------------------------------------+
|  SCRIPT EXECUTION SECURITY MODEL                                       |
+-----------------------------------------------------------------------+
|                                                                        |
|  User Input --> AI Generates Script --> User Reviews --> User Confirms |
|                                         (Run Modal)    (EXECUTE btn)  |
|                                                                        |
|  The Run Modal (run-modal.tsx) shows the full script before execution.|
|  The user must explicitly click EXECUTE to proceed.                    |
|                                                                        |
|  HOWEVER: There is NO sandboxing. Scripts run as the Node.js          |
|  process user with full file system and network access.               |
+-----------------------------------------------------------------------+
```

**Recommended Hardening Steps:**

```
1. Run the application as a non-privileged user:
   useradd -r -s /usr/sbin/nologin psmanager
   chown -R psmanager:psmanager /path/to/psmanager
   su -s /bin/bash psmanager -c "npm start"

2. Restrict PowerShell execution (system-wide):
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope LocalMachine

3. Consider constraining PowerShell to a limited session:
   Use PowerShell JEA (Just Enough Administration) to restrict
   available cmdlets.

4. Never run PS Manager as root/Administrator.

5. Add script validation before execution:
   - Scan for dangerous commands (Remove-Item -Recurse, Format-Volume, etc.)
   - Implement an allowlist of permitted cmdlets
   - Add a timeout warning for long-running scripts
```

### 8.3 Network Security

```
1. The application binds to all interfaces by default (0.0.0.0).
   In development, this exposes the app on your local network.

   To bind to localhost only:
   npx next dev --hostname 127.0.0.1

2. There is NO authentication on the web interface or API routes.
   Anyone who can reach port 3000 can:
   - Read all conversations and scripts
   - Execute arbitrary PowerShell on the server
   - Delete data

   For production, add authentication middleware or a reverse proxy
   with auth (e.g., nginx + basic auth, Cloudflare Access, etc.)

3. API routes accept any origin (no CORS restrictions in same-origin mode).
   If deployed behind a proxy serving other domains, add CORS headers.

4. HTTPS is recommended for any non-localhost deployment.
   Use a reverse proxy (nginx, Caddy) with TLS certificates.
```

### 8.4 Data Protection

```
1. Conversation data includes user prompts and AI responses.
   These may contain sensitive information.
   Database file should be protected: chmod 600 data/psmanager.db

2. Execution records include script content and output.
   Output may contain system information, passwords, or tokens
   if the user runs scripts that expose such data.

3. Consider encrypting the database at rest:
   Use SQLCipher instead of better-sqlite3 for encrypted SQLite.

4. Implement data retention policies:
   - Auto-delete executions older than N days
   - Allow users to purge conversation history
   - Consider GDPR implications if handling personal data
```

### 8.5 Access Control

PS Manager does not include built-in authentication or authorization. All API endpoints are publicly accessible to anyone who can reach the server.

**Recommended Additions:**

```
Level 1 - Basic (Reverse Proxy Auth):
  Use nginx or Caddy with HTTP Basic Auth.
  All requests require username/password.

Level 2 - Token-based:
  Add a middleware that checks for an API token:
  const TOKEN = process.env.APP_TOKEN;
  if (req.headers.authorization !== `Bearer ${TOKEN}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

Level 3 - Full Auth:
  Integrate NextAuth.js or similar for session-based authentication
  with login/logout, user accounts, and role-based access.
```

**Security Checklist for Deployment:**

```
[  ] .env.local is NOT in version control
[  ] API key has spending limits set
[  ] Application runs as non-root user
[  ] Port 3000 is not exposed to the internet (or is behind auth)
[  ] HTTPS is enabled for non-localhost access
[  ] Database file permissions are restrictive (chmod 600)
[  ] Script execution is reviewed by user before running
[  ] PowerShell is updated to latest stable version
[  ] Node.js is updated to latest LTS version
[  ] Firewall rules restrict outbound access to api.anthropic.com only
```

---

## 9. Contact & Escalation

### 9.1 How to Report Bugs

**Before reporting, gather this information:**

```
1. Application version: Check the sidebar footer (PS_MGR v1.0)
2. Node.js version: node --version
3. PowerShell version: pwsh --version
4. Operating system: uname -a (macOS/Linux) or winver (Windows)
5. Browser and version: e.g., Chrome 122.0.6261.69
6. Steps to reproduce the bug (exact sequence)
7. Expected behavior vs actual behavior
8. Screenshots or screen recordings
9. Browser console output (F12 > Console tab)
10. Server console output (terminal running npm run dev)
```

**Bug report template:**

```
## Bug Report

**Environment:**
- OS:
- Node.js:
- pwsh:
- Browser:
- PS Manager version:

**Steps to Reproduce:**
1.
2.
3.

**Expected Behavior:**

**Actual Behavior:**

**Console Output:**
```
(paste server and browser console output)
```

**Screenshots:**
(attach if applicable)
```

### 9.2 How to Request Features

**Feature request template:**

```
## Feature Request

**Problem:**
What problem does this feature solve?

**Proposed Solution:**
Describe the feature you would like.

**Alternatives Considered:**
Have you considered any workarounds?

**Priority:**
- [ ] Critical (blocking workflow)
- [ ] High (significantly improves productivity)
- [ ] Medium (nice to have)
- [ ] Low (minor improvement)
```

### 9.3 Community Resources

```
- Next.js Documentation: https://nextjs.org/docs
- Anthropic API Documentation: https://docs.anthropic.com/
- PowerShell Documentation: https://learn.microsoft.com/en-us/powershell/
- Drizzle ORM Documentation: https://orm.drizzle.team/docs/overview
- SQLite Documentation: https://www.sqlite.org/docs.html
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3
- Tailwind CSS 4: https://tailwindcss.com/docs
```

### 9.4 Emergency Procedures

**Application is unresponsive:**

```
1. Stop the server: Ctrl+C in the terminal
2. If Ctrl+C does not work:
   kill -9 $(pgrep -f "next-server")
3. Check for zombie processes:
   ps aux | grep -E "(node|next|pwsh)"
4. Kill any remaining:
   killall -9 node pwsh
5. Restart: npm run dev
```

**Database is corrupted and no backup exists:**

```
1. Attempt recovery:
   sqlite3 data/psmanager.db ".recover" | sqlite3 data/psmanager-recovered.db

2. If recovery fails:
   # Export what you can:
   sqlite3 data/psmanager.db ".dump" > dump.sql 2>/dev/null

3. Last resort -- start fresh:
   mv data/psmanager.db data/psmanager.db.corrupted
   npm run dev  # Creates fresh database
   npx drizzle-kit push  # Ensure tables exist
```

**API key compromised:**

```
1. IMMEDIATELY revoke the key at https://console.anthropic.com/
2. Generate a new key
3. Update .env.local
4. Restart the server
5. Check API usage logs for unauthorized usage
6. If the key was in git history, force-push cleaned history
   (see Section 8.1)
```

**Server is executing a dangerous script:**

```
1. Click the Kill button (square icon) in the output panel
2. If the UI is unresponsive:
   kill $(pgrep pwsh)
3. If that does not work:
   kill -9 $(pgrep pwsh)
4. Review what was executed:
   sqlite3 data/psmanager.db "SELECT script_content FROM executions ORDER BY created_at DESC LIMIT 1;"
5. Assess and remediate any damage
```

---

## Appendix A: Quick Reference Card

```
+-------------------------------------------------------------------+
|              PS MANAGER QUICK REFERENCE                            |
+-------------------------------------------------------------------+
|                                                                    |
|  START:     npm run dev                                            |
|  BUILD:     npm run build && npm start                             |
|  URL:       http://localhost:3000                                  |
|  DB PATH:   data/psmanager.db                                     |
|  ENV FILE:  .env.local                                             |
|                                                                    |
|  API ENDPOINTS:                                                    |
|    POST /api/chat           Send message (SSE response)            |
|    POST /api/execute        Run PowerShell script (SSE response)   |
|    GET  /api/scripts        List all scripts                       |
|    POST /api/scripts        Save new script                        |
|    GET  /api/scripts/:id    Get script by ID                       |
|    PUT  /api/scripts/:id    Update script                          |
|    DELETE /api/scripts/:id  Delete script                          |
|    GET  /api/conversations  List conversations                     |
|    GET  /api/conversations/:id   Get conversation + messages       |
|    DELETE /api/conversations/:id Delete conversation + messages    |
|                                                                    |
|  KEYBOARD SHORTCUTS:                                               |
|    Enter         Send message                                      |
|    Shift+Enter   New line in message                               |
|                                                                    |
|  TROUBLESHOOTING:                                                  |
|    Clear cache:  rm -rf .next && npm run dev                       |
|    Reset DB:     rm data/psmanager.db* && npm run dev              |
|    Check key:    cat .env.local                                    |
|    Check pwsh:   pwsh --version                                    |
|    Check node:   node --version                                    |
|                                                                    |
+-------------------------------------------------------------------+
```

## Appendix B: Troubleshooting Decision Tree

```
PROBLEM: Application not working
          |
          +---> Can you load http://localhost:3000?
                    |
                    +-- NO --> Is the server running?
                    |              |
                    |              +-- NO --> npm run dev
                    |              |          Error? --> Section 2.6
                    |              |
                    |              +-- YES --> Port conflict? --> Section 2.5
                    |
                    +-- YES --> Can you send a chat message?
                                   |
                                   +-- NO --> API key set? --> Section 2.2, 2.3
                                   |
                                   +-- YES --> Is the response streaming?
                                                  |
                                                  +-- NO --> Issue #1 (SSE buffering)
                                                  |
                                                  +-- YES --> Can you execute scripts?
                                                                 |
                                                                 +-- NO --> pwsh installed? --> Section 2.1
                                                                 |
                                                                 +-- YES --> Can you save to library?
                                                                                |
                                                                                +-- NO --> Issue #9
                                                                                |
                                                                                +-- YES --> App is working!
                                                                                            Specific issue?
                                                                                            --> Section 4
```

## Appendix C: Environment Compatibility Matrix

| Component | Minimum Version | Recommended Version | Notes |
|-----------|----------------|--------------------|----|
| Node.js | 18.17.0 | 22.x LTS | Required by Next.js 16 |
| npm | 9.0.0 | 10.x | Comes with Node.js |
| PowerShell | 7.2 | 7.4+ | Must be `pwsh`, not `powershell` |
| Chrome | 90+ | Latest | Primary tested browser |
| Firefox | 90+ | Latest | Full support |
| Safari | 15.4+ | 17+ | WebSocket/SSE support needed |
| Edge | 90+ | Latest | Chromium-based, same as Chrome |
| macOS | 12 (Monterey) | 14+ (Sonoma) | For pwsh ARM64 support |
| Windows | 10 (1903+) | 11 | For PowerShell 7 |
| Linux | Kernel 4.18+ | 5.x+ | glibc 2.28+ for Node.js |

---

*End of PS Manager Support & Troubleshooting Guide*
*Document version: 1.0 -- February 2026*
