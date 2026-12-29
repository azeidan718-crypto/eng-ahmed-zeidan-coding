import { NextRequest, NextResponse } from "next/server";
import { db, aiTutorMessages, courses, lessons } from "@/db";
import { getSessionKey, GUEST_COOKIE } from "@/lib/auth";
import { generateAiTutorResponse } from "@/lib/ai-engine";
import { asc, eq, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sessionKey = await getSessionKey();
  const { searchParams } = new URL(req.url);
  const lessonIdStr = searchParams.get("lessonId");

  const conditions = [eq(aiTutorMessages.sessionKey, sessionKey)];
  if (lessonIdStr && Number(lessonIdStr) > 0) {
    conditions.push(eq(aiTutorMessages.lessonId, Number(lessonIdStr)));
  }

  const messages = await db
    .select()
    .from(aiTutorMessages)
    .where(and(...conditions))
    .orderBy(asc(aiTutorMessages.createdAt))
    .limit(50);

  const res = NextResponse.json({ messages });
  if (sessionKey.startsWith("guest_")) {
    res.cookies.set(GUEST_COOKIE, sessionKey, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}

export async function POST(req: NextRequest) {
  const sessionKey = await getSessionKey();
  try {
    const body = (await req.json()) as {
      question?: string;
      courseId?: number;
      lessonId?: number;
      language?: string;
      codeSnippet?: string;
    };

    const question = body.question?.trim() || "";
    if (!question) {
      return Response.json(
        { error: "اكتب سؤالك للمعلم الذكي أولاً." },
        { status: 400 }
      );
    }

    let courseTitle: string | undefined;
    let lessonTitle: string | undefined;

    if (body.courseId) {
      const [c] = await db
        .select({ titleAr: courses.titleAr })
        .from(courses)
        .where(eq(courses.id, body.courseId))
        .limit(1);
      courseTitle = c?.titleAr;
    }

    if (body.lessonId) {
      const [l] = await db
        .select({ titleAr: lessons.titleAr })
        .from(lessons)
        .where(eq(lessons.id, body.lessonId))
        .limit(1);
      lessonTitle = l?.titleAr;
    }

    const [userMsg] = await db
      .insert(aiTutorMessages)
      .values({
        sessionKey,
        courseId: body.courseId ?? null,
        lessonId: body.lessonId ?? null,
        language: body.language ?? null,
        role: "user",
        content: question,
        codeSnippet: body.codeSnippet ?? null,
      })
      .returning();

    const aiReply = await generateAiTutorResponse({
      question,
      courseTitle,
      lessonTitle,
      language: body.language,
      codeSnippet: body.codeSnippet,
    });

    const [assistantMsg] = await db
      .insert(aiTutorMessages)
      .values({
        sessionKey,
        courseId: body.courseId ?? null,
        lessonId: body.lessonId ?? null,
        language: aiReply.codeLang ?? body.language ?? null,
        role: "assistant",
        content: aiReply.answer,
        codeSnippet: aiReply.suggestedCode ?? null,
      })
      .returning();

    const res = NextResponse.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
    });

    if (sessionKey.startsWith("guest_")) {
      res.cookies.set(GUEST_COOKIE, sessionKey, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return res;
  } catch {
    return Response.json(
      { error: "حدث خطأ أثناء استجابة المعلم الذكي" },
      { status: 500 }
    );
  }
}
