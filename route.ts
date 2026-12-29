import { db, enrollments, courses, lessonProgress, lessons } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ user: null, enrollments: [], stats: null });
  }

  const userEnrollments = await db
    .select({
      courseId: courses.id,
      slug: courses.slug,
      titleAr: courses.titleAr,
      language: courses.language,
      level: courses.level,
      durationMinutes: courses.durationMinutes,
      enrolledAt: enrollments.enrolledAt,
      totalLessons: sql<number>`(select count(*)::int from lessons where lessons.course_id = ${courses.id})`,
      completedLessons: sql<number>`(
        select count(*)::int from lesson_progress lp
        inner join lessons l on l.id = lp.lesson_id
        where l.course_id = ${courses.id} and lp.user_id = ${user.id} and lp.completed = true
      )`,
    })
    .from(enrollments)
    .innerJoin(courses, eq(enrollments.courseId, courses.id))
    .where(eq(enrollments.userId, user.id));

  const progressRows = await db
    .select({
      lessonId: lessonProgress.lessonId,
      completed: lessonProgress.completed,
      quizPassed: lessonProgress.quizPassed,
      watchedSeconds: lessonProgress.watchedSeconds,
      personalNote: lessonProgress.personalNote,
      lessonTitleAr: lessons.titleAr,
    })
    .from(lessonProgress)
    .innerJoin(lessons, eq(lessonProgress.lessonId, lessons.id))
    .where(eq(lessonProgress.userId, user.id));

  const completedCount = progressRows.filter((p) => p.completed).length;
  const quizzesPassed = progressRows.filter((p) => p.quizPassed).length;

  return Response.json({
    user,
    enrollments: userEnrollments,
    progress: progressRows,
    stats: {
      enrolledCount: userEnrollments.length,
      completedLessons: completedCount,
      quizzesPassed,
    },
  });
}
