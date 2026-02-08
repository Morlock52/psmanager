import { db } from "@/db";
import { scripts } from "@/db/schema";
import { desc } from "drizzle-orm";
import { generateId, now } from "@/lib/utils";

export async function GET() {
  const result = await db.select().from(scripts).orderBy(desc(scripts.updatedAt));
  return Response.json(result);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.name || typeof body.name !== "string") {
    return Response.json({ error: "Script name is required" }, { status: 400 });
  }
  if (!body.content || typeof body.content !== "string") {
    return Response.json({ error: "Script content is required" }, { status: 400 });
  }

  const id = generateId();

  await db.insert(scripts).values({
    id,
    name: body.name,
    description: typeof body.description === "string" ? body.description : null,
    content: body.content,
    tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
    conversationId: typeof body.conversationId === "string" ? body.conversationId : null,
    createdAt: now(),
    updatedAt: now(),
  });

  return Response.json({ id });
}
