import { NextRequest } from "next/server";
import { db, enrollments, lessonProgress, courses } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { and, eq, sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      { error: "سجّل الدخول أولاً لحفظ تقدمك في الكورس." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      action: "enroll" | "lesson-progress";
      courseId?: number;
      lessonId?: number;
      completed?: boolean;
      watchedSeconds?: number;
      quizPassed?: boolean;
      personalNote?: string;
    };

    if (body.action === "enroll" && body.courseId) {
      const [existing] = await db
        .select()
        .from(enrollments)
        .where(
          and(
            eq(enrollments.userId, user.id),
            eq(enrollments.courseId, body.courseId)
          )
        )
        .limit(1);

      if (!existing) {
        await db.insert(enrollments).values({
          userId: user.id,
          courseId: body.courseId,
        });
        await db
          .update(courses)
          .set({ enrolledCount: sql`${courses.enrolledCount} + 1` })
          .where(eq(courses.id, body.courseId));
      }
      return Response.json({ enrolled: true });
    }

    if (body.action === "lesson-progress" && body.lessonId) {
      const [existing] = await db
        .select()
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, user.id),
            eq(lessonProgress.lessonId, body.lessonId)
          )
        )
        .limit(1);

      if (existing) {
        const [updated] = await db
          .update(lessonProgress)
          .set({
            completed: existing.completed || Boolean(body.completed),
            watchedSeconds:
              body.watchedSeconds !== undefined
                ? Math.max(existing.watchedSeconds, body.watchedSeconds)
                : existing.watchedSeconds,
            quizPassed: body.quizPassed ?? existing.quizPassed,
            personalNote:
              body.personalNote !== undefined
                ? body.personalNote
                : existing.personalNote,
            updatedAt: new Date(),
          })
          .where(eq(lessonProgress.id, existing.id))
          .returning();

        return Response.json({ progress: updated });
      } else {
        const [created] = await db
          .insert(lessonProgress)
          .values({
            userId: user.id,
            lessonId: body.lessonId,
            completed: body.completed ?? false,
            watchedSeconds: body.watchedSeconds ?? 0,
            quizPassed: body.quizPassed ?? false,
            personalNote: body.personalNote ?? "",
          })
          .returning();

        return Response.json({ progress: created });
      }
    }

    return Response.json({ error: "طلب غير صالح" }, { status: 400 });
  } catch {
    return Response.json({ error: "تعذر حفظ التقدم" }, { status: 500 });
  }
}
