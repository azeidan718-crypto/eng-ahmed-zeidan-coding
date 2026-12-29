import { asc, sql } from "drizzle-orm";
import { db, tracks, courses, lessons } from "@/db";
import { ensureSeeded } from "@/db/seed";
import PageShell from "@/components/PageShell";
import CoursesCatalogClient from "@/components/CoursesCatalogClient";

export const dynamic = "force-dynamic";

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  await ensureSeeded();
  const { category } = await searchParams;
  const allTracks = await db.select().from(tracks).orderBy(asc(tracks.orderIndex));
  const allCourses = await db.select().from(courses).orderBy(asc(courses.orderIndex));
  const counts = await db
    .select({ courseId: lessons.courseId, total: sql<number>`count(*)::int` })
    .from(lessons)
    .groupBy(lessons.courseId);
  const trackMap = new Map(allTracks.map((t) => [t.id, t]));
  const countMap = new Map(counts.map((c) => [c.courseId, c.total]));

  return (
    <PageShell title="كورسات الشبكات والبرمجة" subtitle="اختر مساراً أو ابحث عن الكورس الذي تريده">
      <CoursesCatalogClient
        key={category ?? ""}
        tracks={allTracks}
        courses={allCourses.map((c) => ({
          ...c,
          lessonCount: countMap.get(c.id) ?? 0,
          track: trackMap.get(c.trackId) ?? null,
        }))}
        initialCategory={category}
      />
    </PageShell>
  );
}
