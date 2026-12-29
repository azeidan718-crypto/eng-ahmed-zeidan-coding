import { eq, sql } from "drizzle-orm";
import { db, communityQuestions } from "@/db";
import { generateAiTutorResponse } from "@/lib/ai-engine";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
  const titleAr = text(body?.titleAr, 200);
  const bodyAr = text(body?.bodyAr, 3000);
  if (!titleAr || !bodyAr) return Response.json({ error: "العنوان والسؤال مطلوبان" }, { status: 400 });
  const language = text(body?.language, 40) || "Networking";
  const reply = await generateAiTutorResponse({ question: `${titleAr}\n${bodyAr}`, language });
  const [question] = await db
    .insert(communityQuestions)
    .values({
      authorName: text(body?.authorName, 60) || "طالب بالمنصة",
      category: text(body?.category, 40) || "شبكات",
      language,
      titleAr,
      bodyAr,
      aiAnswerAr: reply.answer,
    })
    .returning();
  return Response.json({ question });
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id <= 0) return Response.json({ error: "طلب غير صالح" }, { status: 400 });
  await db.update(communityQuestions).set({ upvotes: sql`${communityQuestions.upvotes} + 1` }).where(eq(communityQuestions.id, id));
  return Response.json({ ok: true });
}
