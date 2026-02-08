import { spawn, ChildProcessWithoutNullStreams } from "child_process";
import { db } from "@/db";
import { executions } from "@/db/schema";
import { generateId, now } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_OUTPUT_SIZE = 5 * 1024 * 1024; // 5MB max output buffer

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { script } = body as { script: unknown };

  if (!script || typeof script !== "string" || script.length > 100_000) {
    return Response.json({ error: "Script must be a non-empty string (max 100KB)" }, { status: 400 });
  }

  const executionId = generateId();
  const startTime = Date.now();
  const encoder = new TextEncoder();
  let stdout = "";
  let stderr = "";
  let closed = false;
  let psProcess: ChildProcessWithoutNullStreams | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const ps = spawn("pwsh", ["-NoProfile", "-NonInteractive", "-Command", script], {
        timeout: 60000,
      });
      psProcess = ps;

      ps.stdout.on("data", (data: Buffer) => {
        if (closed) return;
        const text = data.toString();
        if (stdout.length < MAX_OUTPUT_SIZE) {
          stdout += text.slice(0, MAX_OUTPUT_SIZE - stdout.length);
        }
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "stdout", content: text })}\n\n`)
        );
      });

      ps.stderr.on("data", (data: Buffer) => {
        if (closed) return;
        const text = data.toString();
        if (stderr.length < MAX_OUTPUT_SIZE) {
          stderr += text.slice(0, MAX_OUTPUT_SIZE - stderr.length);
        }
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "stderr", content: text })}\n\n`)
        );
      });

      ps.on("close", async (code) => {
        if (closed) return;
        closed = true;
        const duration = Date.now() - startTime;

        try {
          await db.insert(executions).values({
            id: executionId,
            scriptContent: script,
            stdout,
            stderr,
            exitCode: code,
            duration,
            createdAt: now(),
          });
        } catch {
          // DB insert failure should not prevent stream completion
        }

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "done", exitCode: code, duration })}\n\n`
          )
        );
        controller.close();
      });

      ps.on("error", (error) => {
        if (closed) return;
        closed = true;
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", content: error.message })}\n\n`
          )
        );
        controller.close();
      });
    },
    cancel() {
      // Kill the process when client disconnects
      if (psProcess && !closed) {
        psProcess.kill("SIGTERM");
        closed = true;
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
