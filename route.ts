import { NextRequest } from "next/server";
import {
  db,
  courses,
  tracks,
  lessons,
  quizzes,
  enrollments,
  lessonProgress,
} from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getSessionUser } from "@/lib/auth";
import { asc, eq, and, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  await ensureSeeded();
  const { slug } = await context.params;

  const [course] = await db
    .select()
    .from(courses)
    .where(eq(courses.slug, slug))
    .limit(1);

  if (!course) {
    return Response.json({ error: "Course not found" }, { status: 404 });
  }

  const [track] = await db
    .select()
    .from(tracks)
    .where(eq(tracks.id, course.trackId))
    .limit(1);

  const courseLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.courseId, course.id))
    .orderBy(asc(lessons.orderIndex));

  const lessonIds = courseLessons.map((l) => l.id);
  const courseQuizzes =
    lessonIds.length > 0
      ? await db
          .select()
          .from(quizzes)
          .where(inArray(quizzes.lessonId, lessonIds))
      : [];

  const quizByLesson = new Map(courseQuizzes.map((q) => [q.lessonId, q]));

  const user = await getSessionUser();
  let enrolled = false;
  const progressByLesson = new Map<
    number,
    {
      completed: boolean;
      watchedSeconds: number;
      quizPassed: boolean;
      personalNote: string;
    }
  >();

  if (user) {
    const [enrollment] = await db
      .select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.userId, user.id),
          eq(enrollments.courseId, course.id)
        )
      )
      .limit(1);
    enrolled = Boolean(enrollment);

    if (lessonIds.length > 0) {
      const rows = await db
        .select()
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, user.id),
            inArray(lessonProgress.lessonId, lessonIds)
          )
        );
      for (const r of rows) {
        progressByLesson.set(r.lessonId, {
          completed: r.completed,
          watchedSeconds: r.watchedSeconds,
          quizPassed: r.quizPassed,
          personalNote: r.personalNote,
        });
      }
    }
  }

  return Response.json({
    course,
    track: track ?? null,
    enrolled,
    lessons: courseLessons.map((l) => ({
      ...l,
      quiz: quizByLesson.get(l.id) ?? null,
      progress: progressByLesson.get(l.id) ?? null,
    })),
  });
}
