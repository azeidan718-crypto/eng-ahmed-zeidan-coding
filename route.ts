import { NextRequest } from "next/server";
import { db, tracks, courses, lessons } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { asc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureSeeded();

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category")?.trim() || "";
  const language = searchParams.get("language")?.trim() || "";
  const level = searchParams.get("level")?.trim() || "";
  const q = searchParams.get("q")?.trim().toLowerCase() || "";

  const allTracks = await db
    .select()
    .from(tracks)
    .orderBy(asc(tracks.orderIndex));

  const allCourses = await db
    .select({
      id: courses.id,
      slug: courses.slug,
      trackId: courses.trackId,
      titleAr: courses.titleAr,
      titleEn: courses.titleEn,
      subtitleAr: courses.subtitleAr,
      descriptionAr: courses.descriptionAr,
      level: courses.level,
      language: courses.language,
      aiInstructorName: courses.aiInstructorName,
      aiInstructorRole: courses.aiInstructorRole,
      durationMinutes: courses.durationMinutes,
      rating: courses.rating,
      enrolledCount: courses.enrolledCount,
      isFeatured: courses.isFeatured,
      tags: courses.tags,
      orderIndex: courses.orderIndex,
      lessonCount: sql<number>`(select count(*)::int from lessons where lessons.course_id = ${courses.id})`,
    })
    .from(courses)
    .orderBy(asc(courses.orderIndex));

  const trackMap = new Map(allTracks.map((t) => [t.id, t]));

  const filtered = allCourses
    .map((c) => ({
      ...c,
      track: trackMap.get(c.trackId) ?? null,
    }))
    .filter((c) => {
      if (category && c.track?.category !== category) return false;
      if (
        language &&
        !c.language.toLowerCase().includes(language.toLowerCase())
      ) {
        return false;
      }
      if (level && c.level !== level) return false;
      if (q) {
        const hay = [
          c.titleAr,
          c.titleEn,
          c.subtitleAr,
          c.descriptionAr,
          c.language,
          ...(c.tags || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

  // Also return lesson count total
  const [{ count: totalLessons }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(lessons);

  return Response.json({
    tracks: allTracks,
    courses: filtered,
    stats: {
      totalCourses: allCourses.length,
      totalLessons,
      totalTracks: allTracks.length,
    },
  });
}
