import { notFound } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db, tracks, courses, lessons, quizzes, enrollments, lessonProgress } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getSessionUser } from "@/lib/auth";
import PageShell from "@/components/PageShell";
import CourseClassroomClient from "@/components/CourseClassroomClient";

export const dynamic = "force-dynamic";

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  await ensureSeeded();
  const { slug } = await params;
  const [course] = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  if (!course) notFound();

  const [track] = await db.select().from(tracks).where(eq(tracks.id, course.trackId)).limit(1);
  const rows = await db.select().from(lessons).where(eq(lessons.courseId, course.id)).orderBy(asc(lessons.orderIndex));
  const ids = rows.map((l) => l.id);
  const quizRows = ids.length ? await db.select().from(quizzes).where(inArray(quizzes.lessonId, ids)) : [];

  const user = await getSessionUser();
  const progressRows = user && ids.length
    ? await db.select().from(lessonProgress).where(and(eq(lessonProgress.userId, user.id), inArray(lessonProgress.lessonId, ids)))
    : [];
  const enrolled = user
    ? (await db.select().from(enrollments).where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, course.id))).limit(1)).length > 0
    : false;

  return (
    <PageShell>
      <CourseClassroomClient
        key={course.id}
        course={course}
        trackTitleAr={track?.titleAr ?? ""}
        initialEnrolled={enrolled}
        isLoggedIn={Boolean(user)}
        initialLessons={rows.map((l) => ({
          ...l,
          codeExercise: l.codeExercise ?? null,
          quiz: quizRows.find((q) => q.lessonId === l.id) ?? null,
          progress: progressRows.find((p) => p.lessonId === l.id) ?? null,
        }))}
      />
    </PageShell>
  );
}
