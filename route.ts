import { NextRequest } from "next/server";
import { db, communityQuestions } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { generateAiTutorResponse } from "@/lib/ai-engine";
import { desc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(communityQuestions)
    .orderBy(desc(communityQuestions.upvotes), desc(communityQuestions.createdAt));

  return Response.json({ questions: rows });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  try {
    const body = (await req.json()) as {
      authorName?: string;
      category?: string;
      language?: string;
      titleAr?: string;
      bodyAr?: string;
    };

    const authorName = body.authorName?.trim() || "طالب بالمنصة";
    const category = body.category?.trim() || "شبكات";
    const language = body.language?.trim() || "Networking";
    const titleAr = body.titleAr?.trim() || "";
    const bodyAr = body.bodyAr?.trim() || "";

    if (!titleAr || !bodyAr) {
      return Response.json(
        { error: "يرجى كتابة عنوان السؤال والتفاصيل." },
        { status: 400 }
      );
    }

    const aiReply = await generateAiTutorResponse({
      question: `${titleAr}\n${bodyAr}`,
      language,
    });

    const [created] = await db
      .insert(communityQuestions)
      .values({
        authorName,
        category,
        language,
        titleAr,
        bodyAr,
        aiAnswerAr: aiReply.answer,
        upvotes: 1,
      })
      .returning();

    return Response.json({ question: created }, { status: 201 });
  } catch {
    return Response.json({ error: "تعذر نشر السؤال" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as { id?: number };
    if (!body.id) {
      return Response.json({ error: "Missing id" }, { status: 400 });
    }
    const [updated] = await db
      .update(communityQuestions)
      .set({ upvotes: sql`${communityQuestions.upvotes} + 1` })
      .where(eq(communityQuestions.id, body.id))
      .returning();

    return Response.json({ question: updated });
  } catch {
    return Response.json({ error: "Failed to upvote" }, { status: 500 });
  }
}
