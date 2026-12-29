import Link from "next/link";
import { eq, sql, and } from "drizzle-orm";
import { db, courses, enrollments, lessons, lessonProgress } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getSessionUser } from "@/lib/auth";
import PageShell from "@/components/PageShell";
import AuthForm from "@/components/AuthForm";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) {
    return (
      <PageShell title="حسابي وتقدمي" subtitle="سجّل الدخول أو أنشئ حساباً لحفظ تقدمك">
        <AuthForm />
      </PageShell>
    );
  }

  const mine = await db
    .select({
      id: courses.id,
      slug: courses.slug,
      titleAr: courses.titleAr,
      total: sql<number>`count(${lessons.id})::int`,
      done: sql<number>`count(*) filter (where ${lessonProgress.completed})::int`,
    })
    .from(enrollments)
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .leftJoin(lessons, eq(lessons.courseId, courses.id))
    .leftJoin(lessonProgress, and(eq(lessonProgress.lessonId, lessons.id), eq(lessonProgress.userId, user.id)))
    .where(eq(enrollments.userId, user.id))
    .groupBy(courses.id);

  return (
    <PageShell title={`أهلاً ${user.name}`} subtitle={user.email}>
      <LogoutButton />
      {mine.length === 0 ? (
        <p className="text-sm text-slate-400">
          لم تسجّل في أي كورس بعد. <Link href="/courses" className="text-cyan-400 underline">استعرض الكورسات</Link>
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {mine.map((c) => (
            <Link key={c.id} href={`/courses/${c.slug}`} className="rounded-2xl border border-slate-800 bg-[#0A1326] p-5 space-y-3 hover:border-cyan-400/50">
              <h2 className="font-bold text-white">{c.titleAr}</h2>
              <div className="h-2 rounded-full bg-slate-800">
                <div className="h-2 rounded-full bg-cyan-400" style={{ width: `${c.total ? (c.done / c.total) * 100 : 0}%` }} />
              </div>
              <p className="text-xs text-slate-400">أتممت {c.done} من {c.total} دروس</p>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
