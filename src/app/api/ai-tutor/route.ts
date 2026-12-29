import { cookies } from "next/headers";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db, aiTutorMessages, courses, lessons } from "@/db";
import { getSessionKey, GUEST_COOKIE } from "@/lib/auth";
import { generateAiTutorResponse } from "@/lib/ai-engine";

const toId = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null;
};

export async function GET(req: Request) {
  const lessonId = toId(new URL(req.url).searchParams.get("lessonId"));
  const key = await getSessionKey();
  const rows = await db
    .select()
    .from(aiTutorMessages)
    .where(and(eq(aiTutorMessages.sessionKey, key), lessonId ? eq(aiTutorMessages.lessonId, lessonId) : isNull(aiTutorMessages.lessonId)))
    .orderBy(desc(aiTutorMessages.id))
    .limit(40);
  return Response.json({ messages: rows.reverse() });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const question = String(body?.question ?? "").trim().slice(0, 2000);
  if (!question) return Response.json({ error: "اكتب سؤالك أولاً" }, { status: 400 });

  const courseId = toId(body?.courseId);
  const lessonId = toId(body?.lessonId);
  const language = body?.language ? String(body.language).slice(0, 80) : undefined;
  const [course] = courseId ? await db.select().from(courses).where(eq(courses.id, courseId)).limit(1) : [];
  const [lesson] = lessonId ? await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1) : [];

  const key = await getSessionKey();
  if (key.startsWith("guest_")) {
    (await cookies()).set(GUEST_COOKIE, key, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  }

  const reply = await generateAiTutorResponse({
    question,
    language,
    courseTitle: course?.titleAr,
    lessonTitle: lesson?.titleAr,
  });
  const base = { sessionKey: key, courseId, lessonId };
  const [userMessage, assistantMessage] = await db
    .insert(aiTutorMessages)
    .values([
      { ...base, role: "user", content: question },
      { ...base, role: "assistant", content: reply.answer, codeSnippet: reply.suggestedCode, language: reply.codeLang },
    ])
    .returning();
  return Response.json({ userMessage, assistantMessage });
}
