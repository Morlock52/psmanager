# PowerShell Script Manager — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an AI-powered PowerShell script manager web app with chat-based script generation, execution, and library management.

**Architecture:** Next.js App Router with API routes for backend logic. SQLite via Drizzle ORM for local storage. Configurable AI provider (starting with Claude API). PowerShell execution via Node.js child_process with SSE streaming. Monaco editor for script viewing/editing.

**Tech Stack:** Next.js 15+, TypeScript, Tailwind CSS, Drizzle ORM, better-sqlite3, @monaco-editor/react, @anthropic-ai/sdk, Server-Sent Events

---

### Task 1: Project Scaffolding

**Files:**
- Create: entire Next.js project structure
- Create: `drizzle.config.ts`
- Create: `src/db/schema.ts`
- Create: `src/db/index.ts`

**Step 1: Create Next.js project**

Run:
```bash
cd /Users/morlock/cc/feb8
npx create-next-app@latest psmanager --typescript --eslint --tailwind --app --src-dir --import-alias "@/*" --use-npm
```

**Step 2: Install dependencies**

Run:
```bash
cd /Users/morlock/cc/feb8/psmanager
npm install drizzle-orm better-sqlite3 @anthropic-ai/sdk @monaco-editor/react lucide-react
npm install -D drizzle-kit @types/better-sqlite3
```

**Step 3: Create database schema**

Create `src/db/schema.ts`:
```typescript
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const conversations = sqliteTable("conversations", {
  id: text("id").primaryKey(),
  title: text("title").notNull().default("New Chat"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull().references(() => conversations.id),
  role: text("role", { enum: ["user", "assistant"] }).notNull(),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const scripts = sqliteTable("scripts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  content: text("content").notNull(),
  tags: text("tags").notNull().default("[]"),
  conversationId: text("conversation_id").references(() => conversations.id),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const executions = sqliteTable("executions", {
  id: text("id").primaryKey(),
  scriptContent: text("script_content").notNull(),
  params: text("params").notNull().default("{}"),
  stdout: text("stdout").notNull().default(""),
  stderr: text("stderr").notNull().default(""),
  exitCode: integer("exit_code"),
  duration: integer("duration"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
```

**Step 4: Create database connection**

Create `src/db/index.ts`:
```typescript
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";
import path from "path";

const dbPath = path.join(process.cwd(), "data", "psmanager.db");
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });
```

**Step 5: Create Drizzle config**

Create `drizzle.config.ts`:
```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: "./data/psmanager.db",
  },
});
```

**Step 6: Create data directory and generate migrations**

Run:
```bash
mkdir -p data
npx drizzle-kit generate
npx drizzle-kit push
```

**Step 7: Add .gitignore entries**

Append to `.gitignore`:
```
data/
.env.local
```

**Step 8: Create .env.local**

Create `.env.local`:
```
ANTHROPIC_API_KEY=your-key-here
```

**Step 9: Commit**

```bash
git add .
git commit -m "feat: scaffold Next.js project with Drizzle + SQLite schema"
```

---

### Task 2: AI Provider Abstraction

**Files:**
- Create: `src/lib/ai/types.ts`
- Create: `src/lib/ai/claude-provider.ts`
- Create: `src/lib/ai/provider.ts`

**Step 1: Create AI types**

Create `src/lib/ai/types.ts`:
```typescript
export interface AIMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIStreamChunk {
  type: "text" | "done";
  content: string;
}

export interface AIProvider {
  chat(messages: AIMessage[], systemPrompt: string): AsyncGenerator<AIStreamChunk>;
}
```

**Step 2: Create Claude provider**

Create `src/lib/ai/claude-provider.ts`:
```typescript
import Anthropic from "@anthropic-ai/sdk";
import { AIProvider, AIMessage, AIStreamChunk } from "./types";

export class ClaudeProvider implements AIProvider {
  private client: Anthropic;
  private model: string;

  constructor(apiKey: string, model = "claude-sonnet-4-5-20250929") {
    this.client = new Anthropic({ apiKey });
    this.model = model;
  }

  async *chat(messages: AIMessage[], systemPrompt: string): AsyncGenerator<AIStreamChunk> {
    const stream = this.client.messages.stream({
      model: this.model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        yield { type: "text", content: event.delta.text };
      }
    }

    yield { type: "done", content: "" };
  }
}
```

**Step 3: Create provider factory**

Create `src/lib/ai/provider.ts`:
```typescript
import { AIProvider } from "./types";
import { ClaudeProvider } from "./claude-provider";

export type ProviderType = "claude";

export function createProvider(type: ProviderType, apiKey: string): AIProvider {
  switch (type) {
    case "claude":
      return new ClaudeProvider(apiKey);
    default:
      throw new Error(`Unknown provider: ${type}`);
  }
}
```

**Step 4: Create system prompt**

Create `src/lib/ai/system-prompt.ts`:
```typescript
export const SYSTEM_PROMPT = `You are a PowerShell expert assistant. You help users write, debug, explain, and optimize PowerShell scripts.

When generating scripts:
- Write clean, well-commented PowerShell code
- Use approved verbs (Get-, Set-, New-, Remove-, etc.)
- Include error handling with try/catch where appropriate
- Use parameter blocks for reusable scripts
- Follow PowerShell best practices and style guidelines

When explaining scripts:
- Break down each section clearly
- Explain PowerShell-specific concepts
- Highlight potential issues or improvements

When debugging:
- Analyze error messages carefully
- Suggest specific fixes with corrected code
- Explain what went wrong and why

Format code in fenced code blocks with the powershell language tag.
When you provide a script, always wrap it in a code block like:

\`\`\`powershell
# Your script here
\`\`\`

Keep explanations concise but thorough.`;
```

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add AI provider abstraction with Claude implementation"
```

---

### Task 3: Chat API Route

**Files:**
- Create: `src/app/api/chat/route.ts`
- Create: `src/lib/utils.ts`

**Step 1: Create utility helpers**

Create `src/lib/utils.ts`:
```typescript
import { randomUUID } from "crypto";

export function generateId(): string {
  return randomUUID();
}

export function now(): Date {
  return new Date();
}
```

**Step 2: Create chat API route with SSE streaming**

Create `src/app/api/chat/route.ts`:
```typescript
import { createProvider } from "@/lib/ai/provider";
import { SYSTEM_PROMPT } from "@/lib/ai/system-prompt";
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateId, now } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { message, conversationId } = await req.json();
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return Response.json({ error: "ANTHROPIC_API_KEY not set" }, { status: 500 });
  }

  let convId = conversationId;

  if (!convId) {
    convId = generateId();
    await db.insert(conversations).values({
      id: convId,
      title: message.slice(0, 50),
      createdAt: now(),
      updatedAt: now(),
    });
  }

  const userMsgId = generateId();
  await db.insert(messages).values({
    id: userMsgId,
    conversationId: convId,
    role: "user",
    content: message,
    createdAt: now(),
  });

  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, convId))
    .orderBy(messages.createdAt);

  const provider = createProvider("claude", apiKey);
  const aiMessages = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const encoder = new TextEncoder();
  let fullResponse = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "meta", conversationId: convId })}\n\n`)
        );

        for await (const chunk of provider.chat(aiMessages, SYSTEM_PROMPT)) {
          if (chunk.type === "text") {
            fullResponse += chunk.content;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: "text", content: chunk.content })}\n\n`)
            );
          }
        }

        const assistantMsgId = generateId();
        await db.insert(messages).values({
          id: assistantMsgId,
          conversationId: convId,
          role: "assistant",
          content: fullResponse,
          createdAt: now(),
        });

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
        controller.close();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "error", content: errMsg })}\n\n`)
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
```

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add streaming chat API route with conversation persistence"
```

---

### Task 4: Script Execution API Route

**Files:**
- Create: `src/app/api/execute/route.ts`

**Step 1: Create execution API route with SSE streaming**

Create `src/app/api/execute/route.ts`:
```typescript
import { spawn } from "child_process";
import { db } from "@/db";
import { executions } from "@/db/schema";
import { generateId, now } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { script } = await req.json();

  if (!script || typeof script !== "string") {
    return Response.json({ error: "Script is required" }, { status: 400 });
  }

  const executionId = generateId();
  const startTime = Date.now();
  const encoder = new TextEncoder();
  let stdout = "";
  let stderr = "";

  const stream = new ReadableStream({
    start(controller) {
      const ps = spawn("pwsh", ["-NoProfile", "-NonInteractive", "-Command", script], {
        timeout: 60000,
      });

      ps.stdout.on("data", (data: Buffer) => {
        const text = data.toString();
        stdout += text;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "stdout", content: text })}\n\n`)
        );
      });

      ps.stderr.on("data", (data: Buffer) => {
        const text = data.toString();
        stderr += text;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "stderr", content: text })}\n\n`)
        );
      });

      ps.on("close", async (code) => {
        const duration = Date.now() - startTime;

        await db.insert(executions).values({
          id: executionId,
          scriptContent: script,
          stdout,
          stderr,
          exitCode: code,
          duration,
          createdAt: now(),
        });

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "done", exitCode: code, duration })}\n\n`
          )
        );
        controller.close();
      });

      ps.on("error", (error) => {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", content: error.message })}\n\n`
          )
        );
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
```

**Step 2: Commit**

```bash
git add .
git commit -m "feat: add PowerShell execution API with SSE streaming"
```

---

### Task 5: Conversations & Scripts API Routes

**Files:**
- Create: `src/app/api/conversations/route.ts`
- Create: `src/app/api/conversations/[id]/route.ts`
- Create: `src/app/api/scripts/route.ts`
- Create: `src/app/api/scripts/[id]/route.ts`

**Step 1: Conversations list endpoint**

Create `src/app/api/conversations/route.ts`:
```typescript
import { db } from "@/db";
import { conversations } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  const result = await db
    .select()
    .from(conversations)
    .orderBy(desc(conversations.updatedAt));
  return Response.json(result);
}
```

**Step 2: Single conversation with messages**

Create `src/app/api/conversations/[id]/route.ts`:
```typescript
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const conv = await db.select().from(conversations).where(eq(conversations.id, id)).get();
  if (!conv) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt);

  return Response.json({ ...conv, messages: msgs });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(messages).where(eq(messages.conversationId, id));
  await db.delete(conversations).where(eq(conversations.id, id));
  return Response.json({ ok: true });
}
```

**Step 3: Scripts CRUD**

Create `src/app/api/scripts/route.ts`:
```typescript
import { db } from "@/db";
import { scripts } from "@/db/schema";
import { desc } from "drizzle-orm";
import { generateId, now } from "@/lib/utils";

export async function GET() {
  const result = await db.select().from(scripts).orderBy(desc(scripts.updatedAt));
  return Response.json(result);
}

export async function POST(req: Request) {
  const body = await req.json();
  const id = generateId();

  await db.insert(scripts).values({
    id,
    name: body.name,
    description: body.description || null,
    content: body.content,
    tags: JSON.stringify(body.tags || []),
    conversationId: body.conversationId || null,
    createdAt: now(),
    updatedAt: now(),
  });

  return Response.json({ id });
}
```

Create `src/app/api/scripts/[id]/route.ts`:
```typescript
import { db } from "@/db";
import { scripts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { now } from "@/lib/utils";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const script = await db.select().from(scripts).where(eq(scripts.id, id)).get();
  if (!script) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(script);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  await db
    .update(scripts)
    .set({
      name: body.name,
      description: body.description,
      content: body.content,
      tags: JSON.stringify(body.tags || []),
      updatedAt: now(),
    })
    .where(eq(scripts.id, id));

  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(scripts).where(eq(scripts.id, id));
  return Response.json({ ok: true });
}
```

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add conversations and scripts CRUD API routes"
```

---

### Task 6: Chat UI Components

**Files:**
- Create: `src/components/chat/chat-panel.tsx`
- Create: `src/components/chat/message-bubble.tsx`
- Create: `src/components/chat/code-block.tsx`
- Create: `src/components/chat/chat-input.tsx`
- Create: `src/hooks/use-chat.ts`

**Step 1: Create the chat hook**

Create `src/hooks/use-chat.ts`:
```typescript
"use client";

import { useState, useCallback, useRef } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
      };
      setMessages((prev) => [...prev, assistantMsg]);

      try {
        abortRef.current = new AbortController();

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: content, conversationId }),
          signal: abortRef.current.signal,
        });

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) throw new Error("No response stream");

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const lines = decoder.decode(value).split("\n");
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = JSON.parse(line.slice(6));

            if (data.type === "meta") {
              setConversationId(data.conversationId);
            } else if (data.type === "text") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsg.id
                    ? { ...m, content: m.content + data.content }
                    : m
                )
              );
            }
          }
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id
                ? { ...m, content: "Error: Failed to get response." }
                : m
            )
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [conversationId]
  );

  const loadConversation = useCallback(async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`);
    const data = await res.json();
    setConversationId(id);
    setMessages(
      data.messages.map((m: { id: string; role: string; content: string }) => ({
        id: m.id,
        role: m.role,
        content: m.content,
      }))
    );
  }, []);

  const newChat = useCallback(() => {
    setMessages([]);
    setConversationId(null);
  }, []);

  return { messages, isLoading, conversationId, sendMessage, loadConversation, newChat };
}
```

**Step 2: Create code block component with actions**

Create `src/components/chat/code-block.tsx`:
```tsx
"use client";

import { useState } from "react";
import { Copy, Play, Save, Check } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language: string;
  onRun?: (code: string) => void;
  onSave?: (code: string) => void;
}

export function CodeBlock({ code, language, onRun, onSave }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 my-2 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-800 text-xs text-zinc-400">
        <span>{language}</span>
        <div className="flex gap-1">
          <button
            onClick={handleCopy}
            className="p-1 hover:text-white transition-colors"
            title="Copy"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          {language === "powershell" && onRun && (
            <button
              onClick={() => onRun(code)}
              className="p-1 hover:text-green-400 transition-colors"
              title="Run"
            >
              <Play size={14} />
            </button>
          )}
          {language === "powershell" && onSave && (
            <button
              onClick={() => onSave(code)}
              className="p-1 hover:text-blue-400 transition-colors"
              title="Save to Library"
            >
              <Save size={14} />
            </button>
          )}
        </div>
      </div>
      <pre className="p-3 overflow-x-auto text-sm">
        <code className="text-zinc-100">{code}</code>
      </pre>
    </div>
  );
}
```

**Step 3: Create message bubble with markdown/code parsing**

Create `src/components/chat/message-bubble.tsx`:
```tsx
"use client";

import { CodeBlock } from "./code-block";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  onRunScript?: (code: string) => void;
  onSaveScript?: (code: string) => void;
}

function parseContent(
  content: string,
  onRun?: (code: string) => void,
  onSave?: (code: string) => void
) {
  const parts: React.ReactNode[] = [];
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={lastIndex} className="whitespace-pre-wrap">
          {content.slice(lastIndex, match.index)}
        </span>
      );
    }

    const language = match[1] || "text";
    const code = match[2].trim();
    parts.push(
      <CodeBlock
        key={match.index}
        code={code}
        language={language}
        onRun={onRun}
        onSave={onSave}
      />
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push(
      <span key={lastIndex} className="whitespace-pre-wrap">
        {content.slice(lastIndex)}
      </span>
    );
  }

  return parts;
}

export function MessageBubble({ role, content, onRunScript, onSaveScript }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-3 ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-zinc-800 text-zinc-100"
        }`}
      >
        {isUser ? (
          <span className="whitespace-pre-wrap">{content}</span>
        ) : (
          parseContent(content, onRunScript, onSaveScript)
        )}
      </div>
    </div>
  );
}
```

**Step 4: Create chat input**

Create `src/components/chat/chat-input.tsx`:
```tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex items-end gap-2 p-4 border-t border-zinc-800">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Describe what you need..."
        rows={1}
        disabled={disabled}
        className="flex-1 resize-none rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !input.trim()}
        className="p-3 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
      >
        <Send size={18} />
      </button>
    </div>
  );
}
```

**Step 5: Create chat panel**

Create `src/components/chat/chat-panel.tsx`:
```tsx
"use client";

import { useRef, useEffect } from "react";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  onSend: (message: string) => void;
  onRunScript: (code: string) => void;
  onSaveScript: (code: string) => void;
}

export function ChatPanel({ messages, isLoading, onSend, onRunScript, onSaveScript }: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-zinc-500">
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">PowerShell Script Manager</h2>
              <p className="text-sm">Describe what you need and I&apos;ll write the script.</p>
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            role={msg.role}
            content={msg.content}
            onRunScript={onRunScript}
            onSaveScript={onSaveScript}
          />
        ))}
        <div ref={bottomRef} />
      </div>
      <ChatInput onSend={onSend} disabled={isLoading} />
    </div>
  );
}
```

**Step 6: Commit**

```bash
git add .
git commit -m "feat: add chat UI components with streaming and code block actions"
```

---

### Task 7: Sidebar Component

**Files:**
- Create: `src/components/sidebar/sidebar.tsx`

**Step 1: Create sidebar**

Create `src/components/sidebar/sidebar.tsx`:
```tsx
"use client";

import { useState, useEffect } from "react";
import { Plus, MessageSquare, FolderCode, Settings, Trash2 } from "lucide-react";

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

interface SidebarProps {
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onNavigate: (view: "chat" | "library" | "settings") => void;
  activeView: string;
}

export function Sidebar({
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onNavigate,
  activeView,
}: SidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  const loadConversations = async () => {
    const res = await fetch("/api/conversations");
    const data = await res.json();
    setConversations(data);
  };

  useEffect(() => {
    loadConversations();
  }, [activeConversationId]);

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    loadConversations();
    if (activeConversationId === id) onNewChat();
  };

  return (
    <div className="w-64 h-full bg-zinc-900 border-r border-zinc-800 flex flex-col">
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm transition-colors"
        >
          <Plus size={16} />
          New Chat
        </button>
      </div>

      <nav className="px-3 mb-2">
        <button
          onClick={() => onNavigate("chat")}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            activeView === "chat" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
          }`}
        >
          <MessageSquare size={16} />
          Chat
        </button>
        <button
          onClick={() => onNavigate("library")}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            activeView === "library" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
          }`}
        >
          <FolderCode size={16} />
          Script Library
        </button>
        <button
          onClick={() => onNavigate("settings")}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            activeView === "settings" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
          }`}
        >
          <Settings size={16} />
          Settings
        </button>
      </nav>

      <div className="flex-1 overflow-y-auto px-3">
        <p className="text-xs text-zinc-500 px-3 py-1">Recent Chats</p>
        {conversations.map((conv) => (
          <button
            key={conv.id}
            onClick={() => onSelectConversation(conv.id)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors group ${
              activeConversationId === conv.id
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
            }`}
          >
            <span className="truncate">{conv.title}</span>
            <button
              onClick={(e) => deleteConversation(conv.id, e)}
              className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
            >
              <Trash2 size={14} />
            </button>
          </button>
        ))}
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add .
git commit -m "feat: add sidebar with conversation history and navigation"
```

---

### Task 8: Execution Panel & Run Confirmation Modal

**Files:**
- Create: `src/components/execution/run-modal.tsx`
- Create: `src/components/execution/output-panel.tsx`
- Create: `src/hooks/use-execution.ts`

**Step 1: Create execution hook**

Create `src/hooks/use-execution.ts`:
```typescript
"use client";

import { useState, useCallback, useRef } from "react";

interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  duration: number | null;
  running: boolean;
}

export function useExecution() {
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const execute = useCallback(async (script: string) => {
    setResult({ stdout: "", stderr: "", exitCode: null, duration: null, running: true });
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script }),
        signal: abortRef.current.signal,
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No stream");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const lines = decoder.decode(value).split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));

          if (data.type === "stdout") {
            setResult((prev) =>
              prev ? { ...prev, stdout: prev.stdout + data.content } : prev
            );
          } else if (data.type === "stderr") {
            setResult((prev) =>
              prev ? { ...prev, stderr: prev.stderr + data.content } : prev
            );
          } else if (data.type === "done") {
            setResult((prev) =>
              prev
                ? { ...prev, exitCode: data.exitCode, duration: data.duration, running: false }
                : prev
            );
          } else if (data.type === "error") {
            setResult((prev) =>
              prev ? { ...prev, stderr: data.content, running: false } : prev
            );
          }
        }
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        setResult((prev) =>
          prev ? { ...prev, stderr: (error as Error).message, running: false } : prev
        );
      }
    }
  }, []);

  const kill = useCallback(() => {
    abortRef.current?.abort();
    setResult((prev) => (prev ? { ...prev, running: false } : prev));
  }, []);

  const clear = useCallback(() => setResult(null), []);

  return { result, execute, kill, clear };
}
```

**Step 2: Create run confirmation modal**

Create `src/components/execution/run-modal.tsx`:
```tsx
"use client";

import { X, Play, AlertTriangle } from "lucide-react";

interface RunModalProps {
  script: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RunModal({ script, onConfirm, onCancel }: RunModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-zinc-700">
          <div className="flex items-center gap-2 text-yellow-400">
            <AlertTriangle size={20} />
            <span className="font-semibold">Confirm Script Execution</span>
          </div>
          <button onClick={onCancel} className="text-zinc-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="text-sm text-zinc-400 mb-3">
            Review the script below before running it on your machine:
          </p>
          <pre className="bg-zinc-950 rounded-lg p-4 overflow-x-auto text-sm text-zinc-100">
            <code>{script}</code>
          </pre>
        </div>

        <div className="flex items-center justify-end gap-3 p-4 border-t border-zinc-700">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm transition-colors"
          >
            <Play size={16} />
            Run Script
          </button>
        </div>
      </div>
    </div>
  );
}
```

**Step 3: Create output panel**

Create `src/components/execution/output-panel.tsx`:
```tsx
"use client";

import { X, Square, CheckCircle, XCircle, Loader2 } from "lucide-react";

interface OutputPanelProps {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  duration: number | null;
  running: boolean;
  onKill: () => void;
  onClose: () => void;
}

export function OutputPanel({
  stdout,
  stderr,
  exitCode,
  duration,
  running,
  onKill,
  onClose,
}: OutputPanelProps) {
  return (
    <div className="h-full flex flex-col bg-zinc-900 border-l border-zinc-800">
      <div className="flex items-center justify-between p-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          {running ? (
            <>
              <Loader2 size={16} className="text-blue-400 animate-spin" />
              <span className="text-sm text-blue-400">Running...</span>
            </>
          ) : exitCode === 0 ? (
            <>
              <CheckCircle size={16} className="text-green-400" />
              <span className="text-sm text-green-400">
                Success ({duration}ms)
              </span>
            </>
          ) : (
            <>
              <XCircle size={16} className="text-red-400" />
              <span className="text-sm text-red-400">
                Failed (exit {exitCode})
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1">
          {running && (
            <button
              onClick={onKill}
              className="p-1 text-red-400 hover:text-red-300"
              title="Kill process"
            >
              <Square size={16} />
            </button>
          )}
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 font-mono text-sm">
        {stdout && <pre className="text-zinc-100 whitespace-pre-wrap">{stdout}</pre>}
        {stderr && <pre className="text-red-400 whitespace-pre-wrap mt-2">{stderr}</pre>}
        {!stdout && !stderr && !running && (
          <span className="text-zinc-500">No output</span>
        )}
      </div>
    </div>
  );
}
```

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add script execution UI with confirmation modal and output panel"
```

---

### Task 9: Main Layout & Page Assembly

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`

**Step 1: Update globals.css for dark theme**

Replace `src/app/globals.css`:
```css
@import "tailwindcss";

body {
  background-color: #09090b;
  color: #fafafa;
}
```

**Step 2: Update layout**

Replace `src/app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PS Manager — AI PowerShell Script Manager",
  description: "Generate, debug, and manage PowerShell scripts with AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
```

**Step 3: Build main page**

Replace `src/app/page.tsx`:
```tsx
"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ChatPanel } from "@/components/chat/chat-panel";
import { OutputPanel } from "@/components/execution/output-panel";
import { RunModal } from "@/components/execution/run-modal";
import { useChat } from "@/hooks/use-chat";
import { useExecution } from "@/hooks/use-execution";

export default function Home() {
  const chat = useChat();
  const execution = useExecution();
  const [activeView, setActiveView] = useState<"chat" | "library" | "settings">("chat");
  const [pendingScript, setPendingScript] = useState<string | null>(null);

  const handleRunScript = (code: string) => {
    setPendingScript(code);
  };

  const handleConfirmRun = () => {
    if (pendingScript) {
      execution.execute(pendingScript);
      setPendingScript(null);
    }
  };

  const handleSaveScript = async (code: string) => {
    const name = prompt("Script name:");
    if (!name) return;
    await fetch("/api/scripts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        content: code,
        conversationId: chat.conversationId,
      }),
    });
  };

  return (
    <div className="flex h-screen">
      <Sidebar
        activeConversationId={chat.conversationId}
        onNewChat={chat.newChat}
        onSelectConversation={chat.loadConversation}
        onNavigate={setActiveView}
        activeView={activeView}
      />

      <main className="flex-1 flex">
        <div className={`flex-1 ${execution.result ? "border-r border-zinc-800" : ""}`}>
          {activeView === "chat" && (
            <ChatPanel
              messages={chat.messages}
              isLoading={chat.isLoading}
              onSend={chat.sendMessage}
              onRunScript={handleRunScript}
              onSaveScript={handleSaveScript}
            />
          )}
          {activeView === "library" && (
            <div className="flex items-center justify-center h-full text-zinc-500">
              Script Library — coming in next task
            </div>
          )}
          {activeView === "settings" && (
            <div className="flex items-center justify-center h-full text-zinc-500">
              Settings — coming in next task
            </div>
          )}
        </div>

        {execution.result && (
          <div className="w-96">
            <OutputPanel
              stdout={execution.result.stdout}
              stderr={execution.result.stderr}
              exitCode={execution.result.exitCode}
              duration={execution.result.duration}
              running={execution.result.running}
              onKill={execution.kill}
              onClose={execution.clear}
            />
          </div>
        )}
      </main>

      {pendingScript && (
        <RunModal
          script={pendingScript}
          onConfirm={handleConfirmRun}
          onCancel={() => setPendingScript(null)}
        />
      )}
    </div>
  );
}
```

**Step 4: Commit**

```bash
git add .
git commit -m "feat: assemble main layout with sidebar, chat, and execution panels"
```

---

### Task 10: Script Library View

**Files:**
- Create: `src/components/library/library-panel.tsx`
- Create: `src/components/library/script-card.tsx`
- Modify: `src/app/page.tsx` (replace placeholder)

**Step 1: Create script card**

Create `src/components/library/script-card.tsx`:
```tsx
"use client";

import { Play, Trash2, Tag } from "lucide-react";

interface Script {
  id: string;
  name: string;
  description: string | null;
  content: string;
  tags: string;
  updatedAt: string;
}

interface ScriptCardProps {
  script: Script;
  onRun: (content: string) => void;
  onDelete: (id: string) => void;
  onSelect: (script: Script) => void;
}

export function ScriptCard({ script, onRun, onDelete, onSelect }: ScriptCardProps) {
  const tags: string[] = JSON.parse(script.tags || "[]");

  return (
    <div
      onClick={() => onSelect(script)}
      className="border border-zinc-800 rounded-lg p-4 hover:border-zinc-600 transition-colors cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-medium text-zinc-100 truncate">{script.name}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onRun(script.content); }}
            className="p-1 text-zinc-400 hover:text-green-400"
            title="Run"
          >
            <Play size={14} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(script.id); }}
            className="p-1 text-zinc-400 hover:text-red-400"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {script.description && (
        <p className="text-sm text-zinc-400 mb-2 line-clamp-2">{script.description}</p>
      )}

      {tags.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          <Tag size={12} className="text-zinc-500" />
          {tags.map((tag) => (
            <span key={tag} className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
```

**Step 2: Create library panel**

Create `src/components/library/library-panel.tsx`:
```tsx
"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { ScriptCard } from "./script-card";

interface Script {
  id: string;
  name: string;
  description: string | null;
  content: string;
  tags: string;
  updatedAt: string;
}

interface LibraryPanelProps {
  onRunScript: (content: string) => void;
}

export function LibraryPanel({ onRunScript }: LibraryPanelProps) {
  const [scripts, setScripts] = useState<Script[]>([]);
  const [search, setSearch] = useState("");

  const loadScripts = async () => {
    const res = await fetch("/api/scripts");
    setScripts(await res.json());
  };

  useEffect(() => {
    loadScripts();
  }, []);

  const deleteScript = async (id: string) => {
    await fetch(`/api/scripts/${id}`, { method: "DELETE" });
    loadScripts();
  };

  const filtered = scripts.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.content.toLowerCase().includes(search.toLowerCase()) ||
      (s.description || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-zinc-800">
        <h1 className="text-lg font-semibold mb-3">Script Library</h1>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scripts..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <div className="text-center text-zinc-500 mt-8">
            {scripts.length === 0
              ? "No scripts saved yet. Generate one in chat!"
              : "No scripts match your search."}
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((script) => (
              <ScriptCard
                key={script.id}
                script={script}
                onRun={onRunScript}
                onDelete={deleteScript}
                onSelect={() => {}}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

**Step 3: Wire into page.tsx**

In `src/app/page.tsx`, replace the library placeholder:
```tsx
// Replace: {activeView === "library" && ( ... placeholder ... )}
// With the LibraryPanel component import and usage
```

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add script library view with search and card display"
```

---

### Task 11: Smoke Test & Polish

**Step 1: Run dev server**

Run: `npm run dev`

**Step 2: Verify the following manually:**
- App loads at http://localhost:3000
- Dark theme renders correctly
- Sidebar shows navigation buttons
- Chat input accepts text and sends to API
- AI responds with streaming text
- Code blocks show with Run/Copy/Save buttons
- Run button opens confirmation modal
- Execution output streams in the right panel
- Script library shows saved scripts
- Conversations persist and load from sidebar

**Step 3: Fix any build errors or lint issues**

Run: `npm run build`

Fix any TypeScript or ESLint errors that surface.

**Step 4: Commit**

```bash
git add .
git commit -m "fix: resolve build errors and polish UI"
```

---

## Summary

| Task | What it builds | Est. files |
|------|---------------|------------|
| 1 | Project scaffold, DB schema, config | 5 |
| 2 | AI provider abstraction | 4 |
| 3 | Chat API with SSE streaming | 2 |
| 4 | Script execution API with SSE | 1 |
| 5 | Conversations & scripts CRUD | 4 |
| 6 | Chat UI components + hook | 6 |
| 7 | Sidebar with conversation list | 1 |
| 8 | Execution UI (modal, output, hook) | 3 |
| 9 | Main layout assembly | 3 |
| 10 | Script library view | 2 |
| 11 | Smoke test & polish | 0 |
