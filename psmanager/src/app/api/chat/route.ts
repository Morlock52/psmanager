import { createProvider } from "@/lib/ai/provider";
import { SYSTEM_PROMPT } from "@/lib/ai/system-prompt";
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateId, now } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { message, conversationId } = body as { message: unknown; conversationId: unknown };

  if (!message || typeof message !== "string" || message.length > 50_000) {
    return Response.json({ error: "Message must be a non-empty string (max 50KB)" }, { status: 400 });
  }

  if (conversationId !== undefined && conversationId !== null && typeof conversationId !== "string") {
    return Response.json({ error: "Invalid conversationId" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return Response.json({ error: "ANTHROPIC_API_KEY not set" }, { status: 500 });
  }

  let convId = conversationId;

  if (!convId) {
    convId = generateId();
    await db.insert(conversations).values({
      id: convId,
      title: [...message].slice(0, 50).join(""),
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
