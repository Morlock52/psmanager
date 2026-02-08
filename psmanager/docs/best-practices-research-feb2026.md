# Best Practices Research -- February 2026

Compiled: 2026-02-08

---

## Table of Contents

1. [Next.js 16 App Router Best Practices](#1-nextjs-16-app-router-best-practices)
2. [React 19 Patterns and Hooks](#2-react-19-patterns-and-hooks)
3. [Next.js API Route Security](#3-nextjs-api-route-security)
4. [Tailwind CSS 4 New Features and Patterns](#4-tailwind-css-4-new-features-and-patterns)
5. [Drizzle ORM SQLite Best Practices](#5-drizzle-orm-sqlite-best-practices)
6. [Server-Sent Events (SSE) in Next.js](#6-server-sent-events-sse-in-nextjs)
7. [Error Boundary Patterns in React 19](#7-error-boundary-patterns-in-react-19)
8. [Cyberpunk UI Design Trends and CSS Effects](#8-cyberpunk-ui-design-trends-and-css-effects)

---

## 1. Next.js 16 App Router Best Practices

### Key Findings

Next.js 16 is a major release that ships Turbopack as the default bundler, renames middleware.ts to proxy.ts, introduces Cache Components with the "use cache" directive, requires fully async request APIs, and bundles React 19.2 features (View Transitions, useEffectEvent, Activity component).

### Critical Breaking Changes

**Async Request APIs (MANDATORY)**
All request-time APIs are now fully async. Synchronous access is removed entirely:

```typescript
// WRONG -- will not compile in Next.js 16
export default function Page({ params }) {
  const slug = params.slug;
}

// CORRECT
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params;
}

// Same applies to cookies, headers, draftMode
import { cookies, headers } from 'next/headers';

export default async function Layout() {
  const cookieStore = await cookies();
  const headersList = await headers();
}
```

**Turbopack is Default**
Remove --turbopack flags from scripts. If you need webpack, explicitly opt in:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "build:webpack": "next build --webpack"
  }
}
```

**Middleware Renamed to Proxy**
```typescript
// OLD: middleware.ts
export function middleware(request: NextRequest) { ... }

// NEW: proxy.ts
export function proxy(request: NextRequest) {
  // ONLY for routing: rewrites, redirects, headers
  // NOT for authentication or business logic
  return NextResponse.redirect(new URL('/home', request.url));
}
```

Config renames:
- `skipMiddlewareUrlNormalize` becomes `skipProxyUrlNormalize`

**Parallel Routes Require default.js**
Every parallel route slot must have an explicit default.js or the build will fail:

```tsx
// app/@modal/default.tsx
import { notFound } from 'next/navigation';
export default function Default() {
  notFound();
}
```

### Cache Components ("use cache" Directive)

This replaces the old PPR/dynamicIO experimental flags:

```typescript
// next.config.ts
const nextConfig: NextConfig = {
  cacheComponents: true,
};
```

Three levels of caching:

```typescript
// File level -- cache all exports
'use cache'
export default async function Page() {
  const data = await fetchData();
  return <div>{data}</div>;
}

// Component level
export async function CachedSidebar() {
  'use cache'
  const items = await getNavItems();
  return <nav>{items.map(...)}</nav>;
}

// Function level
export async function getData() {
  'use cache'
  const res = await fetch('/api/data');
  return res.json();
}
```

Cache lifetime control:

```typescript
import { cacheLife, cacheTag } from 'next/cache';

async function BlogPost({ id }) {
  'use cache'
  cacheLife('hours');        // Built-in profiles: 'minutes', 'hours', 'days', 'max'
  cacheTag(`post-${id}`);   // Tag for targeted revalidation
  const post = await getPost(id);
  return <article>{post.content}</article>;
}
```

New cache invalidation APIs:

```typescript
'use server'
import { revalidateTag, updateTag, refresh } from 'next/cache';

// revalidateTag now requires a cacheLife profile for SWR behavior
export async function revalidateBlog() {
  revalidateTag('blog-posts', 'max');
}

// updateTag gives read-your-writes semantics (Server Actions only)
export async function updateProfile(userId: string, data: Profile) {
  await db.users.update(userId, data);
  updateTag(`user-${userId}`);
}

// refresh re-runs uncached data
export async function markRead(id: string) {
  await db.notifications.markAsRead(id);
  refresh();
}
```

### React Compiler (Stable)

```typescript
// next.config.ts
const nextConfig: NextConfig = {
  reactCompiler: true,
};
```

Install the compiler:
```bash
npm install babel-plugin-react-compiler@latest
```

This automatically memoizes components, eliminating the need for manual useMemo/useCallback in most cases.

### New Routing Optimizations

- Layout deduplication: shared layouts downloaded once when prefetching multiple URLs
- Incremental prefetching: only prefetches parts not already in cache
- Automatic cancellation: prefetch requests cancel when links leave viewport

### Removed Features

| Feature | Replacement |
|---------|-------------|
| AMP support | Removed entirely |
| `next lint` | Use ESLint/Biome directly |
| `serverRuntimeConfig` / `publicRuntimeConfig` | Environment variables |
| `next/legacy/image` | `next/image` |
| `images.domains` | `images.remotePatterns` |
| `experimental.dynamicIO` | `cacheComponents` |
| `experimental.ppr` | Cache Components |

### Environment Requirements

- Node.js 20.9+ (Node 18 dropped)
- TypeScript 5.1.0+
- Chrome 111+, Safari 16.4+, Firefox 111+

### Common Mistakes to Avoid

1. Putting auth logic in proxy.ts -- use layouts or route handlers instead
2. Forgetting to await params/searchParams/cookies/headers
3. Not adding default.js to parallel route slots
4. Using `images.domains` instead of `images.remotePatterns`
5. Not enabling `cacheComponents` when using "use cache" directives
6. Reading cookies/headers inside "use cache" scopes (read outside and pass as args)

---

## 2. React 19 Patterns and Hooks

### Key Findings

React 19.2 (bundled with Next.js 16) brings Activity component, useEffectEvent, cacheSignal, View Transitions, and improved SSR with partial pre-rendering. The React Compiler eliminates manual memoization. New hooks for form handling replace many useEffect patterns.

### React 19.2 New Features

**Activity Component**
Controls visibility and lifecycle of UI sections:

```tsx
import { Activity } from 'react';

function App() {
  const [currentTab, setCurrentTab] = useState('home');

  return (
    <div>
      <Activity mode={currentTab === 'home' ? 'visible' : 'hidden'}>
        <HomePage />
      </Activity>
      <Activity mode={currentTab === 'settings' ? 'visible' : 'hidden'}>
        <SettingsPage />
      </Activity>
    </div>
  );
}
```

When hidden: children are hidden, effects unmount, updates deferred until idle.
When visible: children show, effects mount, updates process normally.
State is preserved across visibility changes (unlike conditional rendering).

**useEffectEvent Hook**
Separates event logic from effect dependencies:

```tsx
function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      onConnected();
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);  // theme is NOT a dependency -- no unnecessary reconnects
}
```

Rules:
- Only declare in the same component/hook as its associated effect
- Never include in dependency arrays
- Conceptually "event-like" -- fires from within effects

**cacheSignal (Server Components)**
Signals when a cache lifetime is over for cleanup:

```tsx
import { cache, cacheSignal } from 'react';

const dedupedFetch = cache(fetch);

async function DataComponent() {
  const data = await dedupedFetch(url, { signal: cacheSignal() });
  return <div>{data}</div>;
}
```

### Form Handling Hooks

**useActionState**
```tsx
'use client';
import { useActionState } from 'react';

async function submitForm(prevState: State, formData: FormData) {
  const name = formData.get('name');
  try {
    await saveToServer(name);
    return { success: true, error: null };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

function MyForm() {
  const [state, formAction, isPending] = useActionState(submitForm, {
    success: false,
    error: null,
  });

  return (
    <form action={formAction}>
      <input name="name" />
      <button disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </button>
      {state.error && <p className="text-red-500">{state.error}</p>}
      {state.success && <p className="text-green-500">Saved!</p>}
    </form>
  );
}
```

**useFormStatus**
Must be used inside a child component of a form element:

```tsx
'use client';
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending, data, method, action } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  );
}

function MyForm() {
  return (
    <form action={serverAction}>
      <input name="email" type="email" />
      <SubmitButton />
    </form>
  );
}
```

**useOptimistic**
```tsx
'use client';
import { useOptimistic } from 'react';

function TodoList({ todos, addTodo }) {
  const [optimisticTodos, addOptimistic] = useOptimistic(
    todos,
    (currentTodos, newTodo) => [...currentTodos, { ...newTodo, pending: true }]
  );

  async function handleAdd(formData: FormData) {
    const title = formData.get('title') as string;
    addOptimistic({ id: crypto.randomUUID(), title, pending: true });
    await addTodo(title);  // Server action
  }

  return (
    <div>
      <form action={handleAdd}>
        <input name="title" />
        <button type="submit">Add</button>
      </form>
      <ul>
        {optimisticTodos.map(todo => (
          <li key={todo.id} style={{ opacity: todo.pending ? 0.5 : 1 }}>
            {todo.title}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

**use() API**
Read promises and context in render:

```tsx
import { use, Suspense } from 'react';

function UserProfile({ userPromise }) {
  const user = use(userPromise);  // Suspends until resolved
  return <h1>{user.name}</h1>;
}

function Page() {
  const userPromise = fetchUser(1);  // Start fetching
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserProfile userPromise={userPromise} />
    </Suspense>
  );
}

// Also works for context (replaces useContext)
function ThemedButton() {
  const theme = use(ThemeContext);
  return <button className={theme.className}>Click</button>;
}
```

### useId Prefix Change

The prefix changed from `:r:` / `<<r>>` to `_r_` for CSS selector and View Transition compatibility. If you were targeting useId-generated IDs in CSS or tests, update your selectors.

### eslint-plugin-react-hooks v6

Now uses flat config by default:

```javascript
// eslint.config.js (flat config -- new default)
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  reactHooks.configs.recommended,
];

// Legacy config (if needed)
// extends: ['plugin:react-hooks/recommended-legacy']
```

### Common Mistakes to Avoid

1. Using useEffect for data fetching (use Server Components or the use() hook instead)
2. Manual memoization when React Compiler is enabled (unnecessary overhead)
3. Putting useFormStatus in the same component as the form (must be a child)
4. Not wrapping use() consumers in Suspense boundaries
5. Including useEffectEvent functions in dependency arrays
6. Conditional rendering instead of Activity for state-preserving show/hide

---

## 3. Next.js API Route Security

### Key Findings

Next.js 16 restructures the security model: proxy.ts handles routing only (not auth), Server Actions get automatic CSRF protection, and a dedicated Data Access Layer pattern is recommended. The March 2025 middleware vulnerability shaped the new proxy.ts design.

### Security Architecture

```
proxy.ts (routing only)
    |
    v
Layout / Page (coarse auth checks)
    |
    v
Server Actions / Route Handlers (fine-grained auth)
    |
    v
Data Access Layer (authorization + data retrieval)
    |
    v
Database
```

### proxy.ts Security Rules

proxy.ts (formerly middleware.ts) should ONLY handle:
- Redirects and rewrites
- Setting/modifying headers
- Coarse-grained routing (e.g., redirect unauthenticated to /login)

It should NOT handle:
- Full session management
- Complex authorization
- Database queries
- Business logic

```typescript
// proxy.ts -- CORRECT: lightweight routing only
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('session-token');

  // Coarse check: has any token at all?
  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
};
```

### Data Access Layer Pattern

Create a dedicated module for all data access with built-in authorization:

```typescript
// lib/dal.ts
import { cookies } from 'next/headers';
import { verifySession } from './auth';
import { db } from './db';

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session-token')?.value;

  if (!sessionToken) return null;

  const session = await verifySession(sessionToken);
  if (!session) return null;

  return db.query.users.findFirst({
    where: { id: session.userId },
    columns: {
      id: true,
      name: true,
      email: true,
      role: true,
      // Never expose: passwordHash, internalNotes
    },
  });
}

export async function getUserScripts(userId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  // Authorization: only own scripts or admin
  if (currentUser.id !== userId && currentUser.role !== 'admin') {
    throw new Error('Forbidden');
  }

  return db.query.scripts.findMany({
    where: { authorId: userId },
  });
}
```

### Server Action Security

Server Actions get automatic CSRF protection (Origin vs Host header comparison). Additional hardening:

```typescript
'use server';
import { getCurrentUser } from '@/lib/dal';
import { z } from 'zod';

const CreateScriptSchema = z.object({
  name: z.string().min(1).max(255),
  content: z.string().max(50000),
  category: z.enum(['utility', 'automation', 'monitoring']),
});

export async function createScript(formData: FormData) {
  // 1. Authentication
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');

  // 2. Input validation
  const parsed = CreateScriptSchema.safeParse({
    name: formData.get('name'),
    content: formData.get('content'),
    category: formData.get('category'),
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  // 3. Authorization (role check)
  if (!user.permissions.includes('create:scripts')) {
    throw new Error('Forbidden');
  }

  // 4. Data operation through DAL
  const script = await db.insert(scripts).values({
    ...parsed.data,
    authorId: user.id,
  });

  return { success: true, scriptId: script.id };
}
```

### Route Handler Security

```typescript
// app/api/scripts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/dal';

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Validate query params -- never trust client input
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));

  const scripts = await getUserScripts(user.id);
  return NextResponse.json(scripts);
}
```

### Webhook Signature Verification

```typescript
// app/api/webhooks/stripe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  // Verify webhook signature
  const expectedSignature = crypto
    .createHmac('sha256', process.env.STRIPE_WEBHOOK_SECRET!)
    .update(body)
    .digest('hex');

  if (!crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(body);
  // Process verified webhook...
}
```

### Content Security Policy

```typescript
// proxy.ts
export function proxy(request: NextRequest) {
  const nonce = crypto.randomUUID();
  const response = NextResponse.next();

  response.headers.set(
    'Content-Security-Policy',
    `default-src 'self'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:;`
  );

  return response;
}
```

### Common Mistakes to Avoid

1. Relying on proxy.ts for authentication (use DAL + layouts/route handlers)
2. Not validating and sanitizing all user input (searchParams, params, headers)
3. Exposing sensitive data fields in API responses (always use column selection)
4. Skipping webhook signature verification
5. Not using timing-safe comparison for secrets
6. Trusting client-side role/permission data

---

## 4. Tailwind CSS 4 New Features and Patterns

### Key Findings

Tailwind CSS v4 is a ground-up rewrite with a new Oxide engine. Full builds are 3.78x faster, incremental builds with no new CSS are 182x faster (microseconds). Configuration is now CSS-first with the @theme directive. Uses OKLCH colors, native cascade layers, and built-in container queries.

### Setup (Simplified)

```css
/* styles/globals.css -- this is ALL you need */
@import "tailwindcss";
```

```javascript
// postcss.config.mjs
export default {
  plugins: ["@tailwindcss/postcss"],
};
```

Or with Vite:
```typescript
// vite.config.ts
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [tailwindcss()],
});
```

No tailwind.config.js needed. No content configuration. Templates are auto-discovered.

### CSS-First Configuration with @theme

```css
@import "tailwindcss";

@theme {
  /* Custom colors */
  --color-cyber-cyan: oklch(0.85 0.18 192);
  --color-cyber-magenta: oklch(0.65 0.28 350);
  --color-cyber-yellow: oklch(0.93 0.18 100);
  --color-cyber-void: oklch(0.1 0.01 260);

  /* Custom fonts */
  --font-display: "Orbitron", monospace;
  --font-mono: "JetBrains Mono", monospace;

  /* Custom spacing */
  --spacing: 0.25rem;

  /* Custom breakpoints */
  --breakpoint-3xl: 1920px;

  /* Custom easing */
  --ease-glitch: cubic-bezier(0.25, 0.46, 0.45, 0.94);

  /* Animations */
  --animate-glow: glow 2s ease-in-out infinite alternate;
}
```

All @theme values become CSS custom properties accessible everywhere:
```html
<div style="color: var(--color-cyber-cyan)">Accessible as CSS vars</div>
```

### Key New Utilities

**Container Queries (built-in, no plugin):**
```html
<div class="@container">
  <div class="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-4">
    <!-- Responds to container size, not viewport -->
  </div>
</div>

<!-- Range queries -->
<div class="@container">
  <div class="@min-sm:@max-lg:flex @min-lg:grid">
    <!-- Between sm and lg: flex. Above lg: grid -->
  </div>
</div>
```

**3D Transforms:**
```html
<div class="perspective-distant">
  <div class="rotate-x-12 rotate-z-6 transform-3d hover:rotate-x-0 transition-transform">
    <!-- 3D card effect -->
  </div>
</div>
```

**Gradient Enhancements:**
```html
<!-- Angular gradients -->
<div class="bg-linear-45 from-cyan-500 via-purple-500 to-pink-500"></div>

<!-- OKLCH interpolation (more vivid) -->
<div class="bg-linear-to-r/oklch from-cyan-500 to-magenta-500"></div>

<!-- Conic gradients -->
<div class="bg-conic from-red-500 via-yellow-500 to-green-500"></div>

<!-- Radial gradients -->
<div class="bg-radial-[at_25%_25%] from-white to-zinc-900"></div>
```

**@starting-style (animate on first render):**
```html
<div popover id="menu" class="transition-discrete starting:open:opacity-0 starting:open:scale-95">
  <!-- Animates in when popover opens, no JS needed -->
</div>
```

**not-* Variant:**
```html
<div class="not-hover:opacity-75 hover:opacity-100">
  Dimmed unless hovered
</div>

<div class="not-supports-[backdrop-filter]:bg-black/80 supports-[backdrop-filter]:backdrop-blur-lg">
  Progressive enhancement
</div>
```

**Inset Shadows and Rings:**
```html
<div class="inset-shadow-sm inset-ring inset-ring-white/10">
  Inner glow effect
</div>
```

**nth-* Variants:**
```html
<ul>
  <li class="nth-odd:bg-gray-900 nth-even:bg-gray-800">Items</li>
</ul>
```

**field-sizing (auto-growing inputs):**
```html
<textarea class="field-sizing-content">Auto-grows with content</textarea>
```

### Migration from v3

Critical renames:
```html
<!-- Gradients -->
bg-gradient-to-r  -->  bg-linear-to-r

<!-- Configuration -->
tailwind.config.js  -->  @theme in CSS

<!-- Directives -->
@tailwind base;
@tailwind components;
@tailwind utilities;
-->
@import "tailwindcss";
```

Automated migration:
```bash
npx @tailwindcss/upgrade
```

### Breaking Changes

1. Colors are now OKLCH (Display P3) -- slightly different appearance than v3 RGB
2. `bg-gradient-*` renamed to `bg-linear-*`
3. No more tailwind.config.js (CSS-first @theme)
4. `@tailwind` directives replaced by `@import "tailwindcss"`
5. `@tailwindcss/container-queries` plugin removed (built-in now)
6. Content detection is automatic (no `content: []`)
7. Browser support: Safari 16.4+, Chrome 111+, Firefox 128+

### Common Mistakes to Avoid

1. Creating a tailwind.config.js (use @theme in CSS instead)
2. Using `bg-gradient-to-r` (renamed to `bg-linear-to-r`)
3. Installing `@tailwindcss/container-queries` plugin (built-in now)
4. Manually specifying content paths (auto-detected now)
5. Using old `@tailwind` directives instead of `@import "tailwindcss"`
6. Forgetting to add `@source` for node_modules packages that use Tailwind classes

---

## 5. Drizzle ORM SQLite Best Practices

### Key Findings

Drizzle ORM provides near-zero overhead on top of SQL. The v2 Relational Query API (defineRelations) enables nested queries without N+1 problems. Prepared statements with placeholders can outperform raw better-sqlite3. Use text() with mode: 'json' for JSON data, not blob(). LibSQL is preferred over better-sqlite3 for production.

### Schema Definition

```typescript
// db/schema.ts
import * as t from 'drizzle-orm/sqlite-core';

export const users = t.sqliteTable('users', {
  id: t.integer().primaryKey({ autoIncrement: true }),
  name: t.text().notNull(),
  email: t.text().notNull().unique(),
  role: t.text({ enum: ['admin', 'user', 'viewer'] }).notNull().default('user'),
  passwordHash: t.text('password_hash').notNull(),
  settings: t.text({ mode: 'json' }).$type<UserSettings>(),
  createdAt: t.integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: t.integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const scripts = t.sqliteTable('scripts', {
  id: t.integer().primaryKey({ autoIncrement: true }),
  name: t.text().notNull(),
  content: t.text().notNull(),
  category: t.text().notNull(),
  authorId: t.integer('author_id').notNull(),
  version: t.integer().notNull().default(1),
  isPublic: t.integer('is_public', { mode: 'boolean' }).notNull().default(false),
  metadata: t.text({ mode: 'json' }).$type<ScriptMetadata>(),
  createdAt: t.integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
}, (table) => [
  t.index('idx_scripts_author').on(table.authorId),
  t.index('idx_scripts_category').on(table.category),
  t.index('idx_scripts_public').on(table.isPublic),
]);

export const tags = t.sqliteTable('tags', {
  id: t.integer().primaryKey({ autoIncrement: true }),
  name: t.text().notNull().unique(),
});

export const scriptsToTags = t.sqliteTable('scripts_to_tags', {
  scriptId: t.integer('script_id').notNull(),
  tagId: t.integer('tag_id').notNull(),
}, (table) => [
  t.primaryKey({ columns: [table.scriptId, table.tagId] }),
  t.index('idx_scripts_tags_composite').on(table.scriptId, table.tagId),
]);
```

### Relations (v2 API with defineRelations)

```typescript
// db/relations.ts
import { defineRelations } from 'drizzle-orm';
import { users, scripts, tags, scriptsToTags } from './schema';

export const relations = defineRelations(
  { users, scripts, tags, scriptsToTags },
  (r) => ({
    users: {
      scripts: r.many.scripts(),
    },
    scripts: {
      author: r.one.users({
        from: r.scripts.authorId,
        to: r.users.id,
      }),
      tags: r.many.tags({
        from: r.scripts.id.through(r.scriptsToTags.scriptId),
        to: r.tags.id.through(r.scriptsToTags.tagId),
      }),
    },
    tags: {
      scripts: r.many.scripts({
        from: r.tags.id.through(r.scriptsToTags.tagId),
        to: r.scripts.id.through(r.scriptsToTags.scriptId),
      }),
    },
  })
);
```

### Database Initialization

```typescript
// db/index.ts
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { relations } from './relations';

const sqlite = new Database('app.db');
sqlite.pragma('journal_mode = WAL');       // Write-Ahead Logging for concurrency
sqlite.pragma('foreign_keys = ON');         // Enforce FK constraints
sqlite.pragma('busy_timeout = 5000');       // Wait up to 5s for locks

export const db = drizzle(sqlite, { relations });
```

### Prepared Statements (Critical for Performance)

```typescript
import { eq, sql, and, like } from 'drizzle-orm';

// Simple prepared statement
const getUser = db
  .select()
  .from(users)
  .where(eq(users.id, sql.placeholder('id')))
  .prepare();

// Usage -- SQL parsed once, binary reused on every call
const user = getUser.get({ id: 42 });

// Complex prepared statement with multiple placeholders
const searchScripts = db
  .select()
  .from(scripts)
  .where(
    and(
      eq(scripts.authorId, sql.placeholder('authorId')),
      like(scripts.name, sql.placeholder('search'))
    )
  )
  .limit(sql.placeholder('limit'))
  .offset(sql.placeholder('offset'))
  .prepare();

const results = searchScripts.all({
  authorId: 1,
  search: '%backup%',
  limit: 20,
  offset: 0,
});

// Relational query with prepared statement
const getUserWithScripts = db.query.users.findFirst({
  where: { id: { eq: sql.placeholder('id') } },
  with: {
    scripts: {
      limit: sql.placeholder('scriptLimit'),
      orderBy: { createdAt: 'desc' },
    },
  },
}).prepare();

const result = await getUserWithScripts.execute({ id: 1, scriptLimit: 10 });
```

### Relational Query Patterns

```typescript
// Nested queries with filtering
const publicScripts = await db.query.scripts.findMany({
  where: { isPublic: true },
  columns: {
    id: true,
    name: true,
    category: true,
    createdAt: true,
  },
  with: {
    author: {
      columns: { id: true, name: true },
    },
    tags: true,
  },
  orderBy: { createdAt: 'desc' },
  limit: 20,
});

// Computed fields with extras
const usersWithCounts = await db.query.users.findMany({
  extras: {
    scriptCount: (table) =>
      db.$count(scripts, eq(scripts.authorId, table.id)),
  },
});
```

### Driver Selection Guide

| Driver | Use Case | Async | Remote DB |
|--------|----------|-------|-----------|
| better-sqlite3 | Local dev, small apps | No (sync) | No |
| libsql | Production, Turso | Yes | Yes |
| bun:sqlite | Bun runtime | No (sync) | No |

### Data Type Best Practices

```typescript
// USE text with mode: 'json' for JSON (supports JSON functions)
settings: t.text({ mode: 'json' }).$type<Settings>(),

// DO NOT use blob with mode: 'json' (no JSON function support)
// settings: t.blob({ mode: 'json' }),  // AVOID

// Booleans: SQLite has no boolean type
isActive: t.integer({ mode: 'boolean' }),

// Timestamps: store as integer (Unix epoch) for sorting
createdAt: t.integer({ mode: 'timestamp' }),

// BigInt: use blob mode for BigInt instances
largeNumber: t.blob({ mode: 'bigint' }),
```

### Migration Best Practices

SQLite has limited ALTER TABLE support. Many changes require creating a new table, copying data, and dropping the old one. Drizzle's `generate` command does not automatically handle these cases.

```bash
# Generate migration files
npx drizzle-kit generate

# Push schema directly (development only)
npx drizzle-kit push

# Apply migrations (production)
npx drizzle-kit migrate
```

For complex schema changes in production, write manual migration scripts.

### Common Mistakes to Avoid

1. Using blob({ mode: 'json' }) instead of text({ mode: 'json' })
2. Forgetting indexes on foreign key columns
3. Not using prepared statements for frequently-run queries
4. Not setting WAL mode on SQLite for concurrent access
5. Missing composite indexes on junction tables
6. Using delete() without a where clause (deletes ALL rows)
7. Not enabling foreign_keys pragma (off by default in SQLite)

---

## 6. Server-Sent Events (SSE) in Next.js

### Key Findings

SSE provides one-way server-to-client streaming over HTTP. The implementation uses Next.js Route Handlers with ReadableStream. Critical: you must return the Response immediately (not after async processing completes) to avoid buffering. Use `force-dynamic` to prevent caching. HTTP/2 is recommended to avoid the 6-connection browser limit.

### Server Implementation (Route Handler)

```typescript
// app/api/events/route.ts
import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';  // SSE needs long-lived connections

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection confirmation
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`)
      );

      // Set up periodic updates
      const interval = setInterval(() => {
        try {
          const data = {
            type: 'heartbeat',
            timestamp: Date.now(),
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          clearInterval(interval);
          controller.close();
        }
      }, 30000); // Heartbeat every 30s to keep connection alive

      // Clean up on client disconnect
      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Content-Encoding': 'none',
      'X-Accel-Buffering': 'no',  // Disable nginx/proxy buffering
    },
  });
}
```

### SSE with Named Events and IDs

```typescript
// Server: sending typed events with IDs for reconnection
function sendSSEMessage(
  controller: ReadableStreamDefaultController,
  encoder: TextEncoder,
  event: string,
  data: unknown,
  id?: string,
) {
  let message = '';
  if (id) message += `id: ${id}\n`;
  message += `event: ${event}\n`;
  message += `data: ${JSON.stringify(data)}\n\n`;
  controller.enqueue(encoder.encode(message));
}

// Usage in stream
sendSSEMessage(controller, encoder, 'script-update', {
  scriptId: 123,
  status: 'completed',
}, 'evt-001');

sendSSEMessage(controller, encoder, 'notification', {
  message: 'Script execution finished',
  level: 'success',
}, 'evt-002');
```

### Client Implementation

```typescript
// components/SSEProvider.tsx
'use client';
import { useEffect, useState, useCallback, useRef } from 'react';

interface SSEMessage {
  type: string;
  data: unknown;
}

export function useSSE(url: string) {
  const [messages, setMessages] = useState<SSEMessage[]>([]);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const eventSourceRef = useRef<EventSource | null>(null);
  const retryCount = useRef(0);
  const maxRetries = 5;

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setStatus('connected');
      retryCount.current = 0;
    };

    // Default message handler
    eventSource.onmessage = (event) => {
      const parsed = JSON.parse(event.data);
      setMessages(prev => [...prev.slice(-99), parsed]); // Keep last 100
    };

    // Named event handlers
    eventSource.addEventListener('script-update', (event) => {
      const data = JSON.parse(event.data);
      // Handle script updates specifically
    });

    eventSource.addEventListener('notification', (event) => {
      const data = JSON.parse(event.data);
      // Handle notifications
    });

    eventSource.onerror = () => {
      setStatus('disconnected');
      eventSource.close();

      // Exponential backoff reconnection
      if (retryCount.current < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, retryCount.current), 30000);
        retryCount.current++;
        setTimeout(connect, delay);
      }
    };
  }, [url]);

  useEffect(() => {
    connect();
    return () => {
      eventSourceRef.current?.close();
    };
  }, [connect]);

  return { messages, status };
}
```

### Critical: Avoiding the Buffering Problem

The most common issue with SSE in Next.js is that the entire response is buffered until the route handler completes. The solution is to return the Response immediately, and do all async work inside the ReadableStream's start() callback:

```typescript
// WRONG -- buffers everything
export async function GET() {
  const data = [];
  for await (const chunk of generateChunks()) {
    data.push(chunk);
  }
  // All chunks arrive at once after this function returns
  return new Response(/* ... */);
}

// CORRECT -- stream immediately
export async function GET() {
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      for await (const chunk of generateChunks()) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
      }
      controller.close();
    },
  });

  // Response returned IMMEDIATELY, stream writes happen after
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Content-Encoding': 'none',
    },
  });
}
```

### SSE Message Format Reference

```
data: simple text message\n\n

data: {"json":"object"}\n\n

event: custom-event\ndata: {"type":"update"}\n\n

id: 42\nevent: notification\ndata: {"msg":"hello"}\n\n

: this is a comment (keepalive)\n\n

retry: 5000\n\n
```

### Deployment Considerations

- **Vercel**: Serverless functions have execution time limits (10s default, 300s Pro). Use Vercel's Edge Runtime or streaming functions.
- **Self-hosted**: No time limits, but configure nginx/reverse proxy to disable buffering:
  ```
  proxy_buffering off;
  proxy_cache off;
  ```
- **HTTP/2**: Recommended to avoid the 6-connection-per-domain limit in HTTP/1.1

### Common Mistakes to Avoid

1. Doing async work before returning the Response (causes buffering)
2. Forgetting `Content-Encoding: none` header (proxies may buffer)
3. Not handling client disconnection (req.signal abort event)
4. Missing heartbeat messages (connections may time out silently)
5. Not implementing reconnection with exponential backoff on client
6. Using SSE on Vercel serverless without considering timeout limits
7. Forgetting `export const dynamic = 'force-dynamic'`

---

## 7. Error Boundary Patterns in React 19

### Key Findings

React 19 changes error boundary behavior: rendering stops after the first error (siblings are not attempted). Duplicate error logs are eliminated. react-error-boundary v6.1.0 is the current library with full React 19 support. Actions automatically propagate errors to the nearest error boundary.

### React 19 Behavior Change

In React 18, if multiple siblings threw errors, each was attempted and logged separately (with duplicates). In React 19, rendering bails out after the first error, and only one error is logged.

This means:
- Error boundaries catch fewer errors per render cycle
- Error logging code that deduplicated can be simplified
- Tests expecting multiple error logs need updating

### react-error-boundary v6 Patterns

```bash
npm install react-error-boundary@latest
```

**Basic Error Boundary:**
```tsx
import { ErrorBoundary } from 'react-error-boundary';

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div role="alert" className="p-4 bg-red-900/20 border border-red-500 rounded">
      <h2 className="text-red-400 font-bold">Something went wrong</h2>
      <pre className="text-sm text-red-300 mt-2">{error.message}</pre>
      <button
        onClick={resetErrorBoundary}
        className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded"
      >
        Try again
      </button>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={(error, info) => {
        // Log to error tracking service
        console.error('Error boundary caught:', error, info.componentStack);
      }}
      onReset={(details) => {
        // Reset app state when user clicks "Try again"
        if (details.reason === 'imperative-api') {
          // Reset triggered by resetErrorBoundary()
        }
      }}
    >
      <MainApp />
    </ErrorBoundary>
  );
}
```

**Strategic Placement Pattern:**
```tsx
// Layout-level boundary (catches route-wide errors)
function DashboardLayout({ children }) {
  return (
    <ErrorBoundary FallbackComponent={FullPageError}>
      <Sidebar />
      <main>
        {/* Feature-level boundary (isolates widget errors) */}
        <ErrorBoundary FallbackComponent={WidgetError}>
          <ScriptList />
        </ErrorBoundary>

        <ErrorBoundary FallbackComponent={WidgetError}>
          <RecentActivity />
        </ErrorBoundary>
      </main>
    </ErrorBoundary>
  );
}
```

**useErrorBoundary for Async Errors:**
```tsx
import { useErrorBoundary } from 'react-error-boundary';

function ScriptRunner({ scriptId }) {
  const { showBoundary } = useErrorBoundary();

  async function handleRun() {
    try {
      const result = await executeScript(scriptId);
      setOutput(result);
    } catch (error) {
      // Propagates to nearest ErrorBoundary
      showBoundary(error);
    }
  }

  return <button onClick={handleRun}>Run Script</button>;
}
```

**Integration with Suspense:**
```tsx
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

function DataSection() {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Optionally invalidate cache or reset queries
      }}
    >
      <Suspense fallback={<LoadingSkeleton />}>
        <AsyncDataComponent />
      </Suspense>
    </ErrorBoundary>
  );
}
```

**React 19 Actions Automatic Integration:**
```tsx
// Actions automatically catch and propagate to error boundaries
function CreateScriptForm() {
  // If createScript throws, the nearest ErrorBoundary catches it
  return (
    <form action={createScript}>
      <input name="name" />
      <button type="submit">Create</button>
    </form>
  );
}

// Wrap in error boundary for graceful handling
function Page() {
  return (
    <ErrorBoundary FallbackComponent={FormErrorFallback}>
      <CreateScriptForm />
    </ErrorBoundary>
  );
}
```

**Custom Retry with Suspense:**
```tsx
function RetryableSection({ children, maxRetries = 3 }) {
  const [retryCount, setRetryCount] = useState(0);

  return (
    <ErrorBoundary
      FallbackComponent={({ error, resetErrorBoundary }) => (
        <div>
          <p>Error: {error.message}</p>
          {retryCount < maxRetries ? (
            <button onClick={() => {
              setRetryCount(c => c + 1);
              resetErrorBoundary();
            }}>
              Retry ({maxRetries - retryCount} attempts left)
            </button>
          ) : (
            <p>Max retries reached. Please refresh the page.</p>
          )}
        </div>
      )}
      resetKeys={[retryCount]}
    >
      <Suspense fallback={<div>Loading...</div>}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}
```

### Common Mistakes to Avoid

1. Not placing error boundaries at multiple levels (route + feature)
2. Expecting sibling components to render after one throws (React 19 bails out)
3. Using try/catch in event handlers without showBoundary (errors silently swallowed)
4. Forgetting that error boundaries do NOT catch errors in event handlers, async code, SSR, or the error boundary itself -- use showBoundary for those cases
5. Not providing a reset mechanism (users get stuck on error UI)
6. Duplicate error logging logic (React 19 already deduplicates)

---

## 8. Cyberpunk UI Design Trends and CSS Effects

### Key Findings

Cyberpunk/Cyber Neon is a dominant UI trend in 2026. Key elements: deep black backgrounds, neon OKLCH colors (cyan, magenta, yellow, green), glitch effects, scanlines, and CRT aesthetics. Cybercore CSS is a new framework for this style. Kinetic typography and tactile/3D elements are trending alongside cyberpunk aesthetics.

### Color Palette

```css
@theme {
  /* Core cyberpunk colors (OKLCH for Tailwind v4) */
  --color-neon-cyan: oklch(0.85 0.18 192);       /* #00f0ff equivalent */
  --color-neon-magenta: oklch(0.65 0.28 350);     /* #ff2a6d equivalent */
  --color-neon-yellow: oklch(0.93 0.18 100);      /* #fcee0a equivalent */
  --color-neon-green: oklch(0.82 0.20 155);       /* #05ffa1 equivalent */

  /* Background tones */
  --color-void: oklch(0.08 0.01 260);             /* #0a0a0f deep black */
  --color-void-light: oklch(0.12 0.01 260);       /* Slightly lighter */
  --color-surface: oklch(0.15 0.02 260);          /* Card backgrounds */
  --color-surface-hover: oklch(0.18 0.02 260);    /* Hover state */

  /* Hex equivalents for reference */
  /* cyan: #00f0ff, magenta: #ff2a6d, yellow: #fcee0a, green: #05ffa1 */
}
```

### Neon Glow Effect (CSS)

```css
/* Neon text glow */
.neon-text {
  color: var(--color-neon-cyan);
  text-shadow:
    0 0 7px var(--color-neon-cyan),
    0 0 10px var(--color-neon-cyan),
    0 0 21px var(--color-neon-cyan),
    0 0 42px oklch(0.7 0.18 192),
    0 0 82px oklch(0.6 0.18 192);
}

/* Neon border glow */
.neon-border {
  border: 1px solid var(--color-neon-cyan);
  box-shadow:
    0 0 5px var(--color-neon-cyan),
    inset 0 0 5px var(--color-neon-cyan),
    0 0 20px oklch(0.7 0.18 192 / 0.3);
}

/* Neon button with pulse */
.neon-button {
  background: transparent;
  border: 2px solid var(--color-neon-cyan);
  color: var(--color-neon-cyan);
  padding: 0.75rem 2rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-family: var(--font-display);
  transition: all 0.3s ease;
  box-shadow: 0 0 10px oklch(0.7 0.18 192 / 0.3);
}

.neon-button:hover {
  background: oklch(0.7 0.18 192 / 0.15);
  box-shadow:
    0 0 20px oklch(0.7 0.18 192 / 0.5),
    inset 0 0 20px oklch(0.7 0.18 192 / 0.1);
}
```

### Glitch Effect (Pure CSS)

```css
.glitch {
  position: relative;
  font-size: 3rem;
  font-weight: 900;
  text-transform: uppercase;
  color: white;
}

.glitch::before,
.glitch::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.glitch::before {
  color: #00f0ff;  /* Cyan channel */
  z-index: -1;
  animation: glitch-anim 3s infinite linear alternate-reverse;
}

.glitch::after {
  color: #ff2a6d;  /* Magenta channel */
  z-index: -2;
  animation: glitch-anim 2s infinite linear alternate-reverse;
}

@keyframes glitch-anim {
  0% { clip-path: polygon(0 0%, 100% 0%, 100% 5%, 0 5%); transform: translate(-2px, -1px); }
  10% { clip-path: polygon(0 15%, 100% 15%, 100% 15%, 0 15%); transform: translate(1px, 2px); }
  20% { clip-path: polygon(0 10%, 100% 10%, 100% 20%, 0 20%); transform: translate(-1px, -2px); }
  30% { clip-path: polygon(0 1%, 100% 1%, 100% 2%, 0 2%); transform: translate(0px, 1px); }
  40% { clip-path: polygon(0 35%, 100% 35%, 100% 35%, 0 35%); transform: translate(-2px, 0px); }
  50% { clip-path: polygon(0 45%, 100% 45%, 100% 46%, 0 46%); transform: translate(0px, -1px); }
  60% { clip-path: polygon(0 50%, 100% 50%, 100% 70%, 0 70%); transform: translate(2px, 1px); }
  70% { clip-path: polygon(0 70%, 100% 70%, 100% 70%, 0 70%); transform: translate(-1px, 2px); }
  80% { clip-path: polygon(0 80%, 100% 80%, 100% 85%, 0 85%); transform: translate(1px, -1px); }
  90% { clip-path: polygon(0 85%, 100% 85%, 100% 85%, 0 85%); transform: translate(0px, 2px); }
  100% { clip-path: polygon(0 90%, 100% 90%, 100% 100%, 0 100%); transform: translate(-2px, 0px); }
}
```

Usage:
```html
<h1 class="glitch" data-text="SYSTEM ONLINE">SYSTEM ONLINE</h1>
```

### Scanline Effect

```css
.scanlines {
  position: relative;
  overflow: hidden;
}

.scanlines::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    oklch(0 0 0 / 0.05) 2px,
    oklch(0 0 0 / 0.05) 4px
  );
  pointer-events: none;
  z-index: 10;
}

/* Animated scan beam */
.scan-beam::before {
  content: '';
  position: absolute;
  top: -100%;
  left: 0;
  width: 100%;
  height: 5%;
  background: linear-gradient(
    to bottom,
    transparent,
    oklch(0.85 0.18 192 / 0.1),
    transparent
  );
  animation: scan 4s linear infinite;
  pointer-events: none;
  z-index: 11;
}

@keyframes scan {
  from { top: -5%; }
  to { top: 105%; }
}
```

### CRT Monitor Effect

```css
.crt {
  position: relative;
  overflow: hidden;
  border-radius: 1rem;
}

/* Screen curvature */
.crt::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at center,
    transparent 60%,
    oklch(0 0 0 / 0.4) 100%
  );
  pointer-events: none;
  z-index: 10;
}

/* Flicker effect */
.crt::after {
  content: '';
  position: absolute;
  inset: 0;
  background: oklch(0 0 0 / 0.03);
  animation: flicker 0.15s infinite;
  pointer-events: none;
  z-index: 11;
}

@keyframes flicker {
  0% { opacity: 0.27861; }
  5% { opacity: 0.34769; }
  10% { opacity: 0.23604; }
  15% { opacity: 0.90626; }
  20% { opacity: 0.18128; }
  25% { opacity: 0.83891; }
  30% { opacity: 0.65583; }
  35% { opacity: 0.67807; }
  40% { opacity: 0.26559; }
  45% { opacity: 0.84693; }
  50% { opacity: 0.96019; }
  55% { opacity: 0.08594; }
  60% { opacity: 0.20313; }
  65% { opacity: 0.71988; }
  70% { opacity: 0.53455; }
  75% { opacity: 0.37288; }
  80% { opacity: 0.71428; }
  85% { opacity: 0.70419; }
  90% { opacity: 0.7003; }
  95% { opacity: 0.36108; }
  100% { opacity: 0.24387; }
}
```

### Tailwind v4 Cyberpunk Utility Classes

```css
@import "tailwindcss";

@theme {
  --color-neon-cyan: oklch(0.85 0.18 192);
  --color-neon-magenta: oklch(0.65 0.28 350);
  --color-neon-yellow: oklch(0.93 0.18 100);
  --color-neon-green: oklch(0.82 0.20 155);
  --color-void: oklch(0.08 0.01 260);
  --color-surface: oklch(0.15 0.02 260);

  --font-display: "Orbitron", "Rajdhani", sans-serif;
  --font-mono: "JetBrains Mono", "Fira Code", monospace;

  --animate-glow-pulse: glow-pulse 2s ease-in-out infinite alternate;
  --animate-glitch: glitch-anim 3s infinite linear alternate-reverse;
}

/* Custom glow utility */
@utility neon-glow-* {
  text-shadow:
    0 0 7px var(--color-neon-*),
    0 0 10px var(--color-neon-*),
    0 0 21px var(--color-neon-*);
}
```

Usage in components:
```html
<!-- Cyberpunk card -->
<div class="bg-surface border border-neon-cyan/30 rounded-lg p-6
            shadow-[0_0_15px_oklch(0.7_0.18_192_/_0.2)]
            hover:shadow-[0_0_30px_oklch(0.7_0.18_192_/_0.4)]
            transition-shadow duration-300">
  <h2 class="font-display text-neon-cyan uppercase tracking-widest text-lg">
    Script Manager
  </h2>
  <p class="font-mono text-white/70 text-sm mt-2">
    Status: <span class="text-neon-green">ONLINE</span>
  </p>
</div>

<!-- Glitch heading -->
<h1 class="font-display text-4xl font-black text-white uppercase tracking-wider
           animate-glitch"
    data-text="POWERSHELL HQ">
  POWERSHELL HQ
</h1>
```

### Cybercore CSS Framework

A lightweight, zero-JS framework for cyberpunk UIs (released January 2026):

```html
<!-- Installation -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/cybercore-css/dist/cybercore.min.css">

<!-- Components -->
<button class="cyber-btn">DEFAULT ACTION</button>
<button class="cyber-btn--magenta">DANGER</button>
<button class="cyber-btn--green">CONFIRM</button>

<div class="cyber-card">
  <div class="cyber-card__header">SYSTEM STATUS</div>
  <div class="cyber-card__body">All systems operational</div>
</div>

<div class="cyber-terminal">
  <div class="cyber-terminal__header">
    <span class="cyber-terminal__dot"></span>
    <span>TERMINAL</span>
  </div>
  <div class="cyber-terminal__body">
    <span class="cyber-terminal__prompt">$</span> run diagnostics
    <span class="cyber-terminal__cursor"></span>
  </div>
</div>

<h1 class="cyber-glitch" data-text="NIGHT CITY">NIGHT CITY</h1>

<div class="cyber-neon-border">Neon border effect</div>
<div class="cyber-neon-border--magenta">Magenta variant</div>

<div class="cyber-scanlines">Content with scan lines</div>
```

### 2026 Broader Design Trends to Incorporate

1. **Kinetic Typography**: Headlines that stretch, bounce, or liquify on scroll
2. **Tactile/3D Elements**: Buttons that look like they deform when pressed (jelly, chrome, clay)
3. **Digital Texture**: Surfaces with visible grain, noise, and materiality
4. **Micro-interactions**: Every element responds to user interaction
5. **Dark mode as default**: Deep blacks with high-contrast neon accents

### Common Mistakes to Avoid

1. Overusing glitch effects (motion sickness, accessibility)
2. Not respecting `prefers-reduced-motion` media query
3. Neon colors without dark backgrounds (lose impact on light themes)
4. Too many simultaneous animations (performance and visual noise)
5. Forgetting contrast ratios for accessibility (neon on dark can fail WCAG)
6. Using only hex colors instead of OKLCH (missing Display P3 gamut)

---

## Cross-Cutting Recommendations

### Technology Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js | 16 |
| UI Library | React | 19.2 |
| Styling | Tailwind CSS | 4.0 |
| ORM | Drizzle | Latest (v2 relations) |
| Database | SQLite (better-sqlite3 or libsql) | - |
| Error Handling | react-error-boundary | 6.1.0 |
| Real-time | Server-Sent Events | Native |
| Design System | Custom cyberpunk + Cybercore CSS patterns | - |

### Architecture Principles

1. **Server-first**: Use Server Components by default; Client Components only for interactivity
2. **Explicit caching**: "use cache" directive with cacheLife/cacheTag for precise control
3. **DAL pattern**: All data access through a dedicated layer with built-in auth
4. **Prepared statements**: Pre-compile frequent queries for maximum performance
5. **Progressive enhancement**: SSE for real-time, graceful fallback for non-JS
6. **Error isolation**: Error boundaries at route and feature levels
7. **Accessibility**: prefers-reduced-motion, WCAG contrast ratios, semantic HTML
