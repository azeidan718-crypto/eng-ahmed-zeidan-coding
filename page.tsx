import React from "react";
import Link from "next/link";
import { db, tracks, courses, lessons, communityQuestions } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { asc, desc, sql } from "drizzle-orm";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CourseCard from "@/components/CourseCard";
import MultiLangPreview from "@/components/MultiLangPreview";
import AiTutorChat from "@/components/AiTutorChat";
import {
  Network,
  Sparkles,
  PlayCircle,
  Cpu,
  ShieldCheck,
  Terminal,
  ArrowLeft,
  Bot,
  MessageSquare,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  const allTracks = await db
    .select()
    .from(tracks)
    .orderBy(asc(tracks.orderIndex));

  const allCourses = await db
    .select()
    .from(courses)
    .orderBy(asc(courses.orderIndex));

  const [{ lessonTotal }] = await db
    .select({ lessonTotal: sql<number>`count(*)::int` })
    .from(lessons);

  const topQuestions = await db
    .select()
    .from(communityQuestions)
    .orderBy(desc(communityQuestions.upvotes))
    .limit(3);

  const trackMap = new Map(allTracks.map((t) => [t.id, t]));
  const featuredCourses = allCourses
    .filter((c) => c.isFeatured)
    .slice(0, 6)
    .map((c) => ({ ...c, track: trackMap.get(c.trackId) ?? null }));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-800/80 py-14 sm:py-20 tech-grid-bg">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-bold text-cyan-300">
                  <Sparkles className="h-4 w-4" />
                  <span>أول منصة عربية تجمع كل الشبكات والبرمجة بشرح الذكاء الاصطناعي</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.18] tracking-tight text-white">
                  تعلّم <span className="text-cyan-400">كل الشبكات</span> والبرمجة
                  <br />
                  بفيديوهات يشرحها{" "}
                  <span className="bg-gradient-to-l from-cyan-300 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
                    الذكاء الاصطناعي
                  </span>
                </h1>

                <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300">
                  من أساسيات الـ OSI و TCP/IP وهندسة Cisco CCNA وأمن الشبكات والسحابة
                  SDN، إلى فيديوهات برمجية تفاعلية يشرح فيها المعلم الذكي كيفية بناء
                  الذكاء الاصطناعي في{" "}
                  <strong className="text-white">
                    جميع لغات البرمجة (Python, TypeScript, C++, Rust, Go, Java, C#, SQL)
                  </strong>
                  .
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-cyan-500 to-indigo-600 px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-xl shadow-cyan-500/25 hover:brightness-110 transition"
                  >
                    <PlayCircle className="h-5 w-5" />
                    <span>استكشف كل الكورسات والفيديوهات</span>
                  </Link>

                  <Link
                    href="/ai-languages"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/90 px-6 py-3.5 text-sm sm:text-base font-bold text-cyan-300 hover:border-cyan-400/50 hover:bg-slate-800 transition"
                  >
                    <Cpu className="h-5 w-5" />
                    <span>الذكاء الاصطناعي بكل اللغات</span>
                  </Link>
                </div>

                {/* Live PostgreSQL Metrics */}
                <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg">
                  <div className="rounded-2xl border border-slate-800 bg-[#0A1224]/90 p-3.5">
                    <p className="text-2xl font-extrabold text-cyan-400 font-mono">
                      {allCourses.length}+
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">كورس شبكات و AI</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-[#0A1224]/90 p-3.5">
                    <p className="text-2xl font-extrabold text-indigo-400 font-mono">
                      {lessonTotal}+
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">فيديو يشرحه AI</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-[#0A1224]/90 p-3.5">
                    <p className="text-2xl font-extrabold text-emerald-400 font-mono">
                      8+
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">لغات برمجة AI</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative rounded-3xl border border-cyan-500/30 bg-[#091226] p-3 shadow-2xl shadow-cyan-950/50">
                  <img
                    src="/images/network-hero.png"
                    alt="بنية الشبكات والذكاء الاصطناعي"
                    className="w-full rounded-2xl object-cover aspect-[4/3]"
                  />
                  <div className="mt-3 flex items-center justify-between rounded-2xl border border-slate-800 bg-[#070D1B] px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src="/images/ai-instructor.png"
                        alt="المعلم الذكي"
                        className="h-10 w-10 rounded-full border border-cyan-400/50 object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">
                          نور AI & كودا AI
                        </p>
                        <p className="text-[11px] text-cyan-400">
                          معلمون افتراضيون يشرحون الشبكات والكود
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/courses/osi-tcp-ip-mastery"
                      className="rounded-xl bg-cyan-500/15 border border-cyan-400/30 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25"
                    >
                      شاهد الآن
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Core Pillars */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/courses?category=networking"
              className="group rounded-2xl border border-slate-800 bg-[#0A1326] p-6 hover:border-cyan-400/50 transition"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400 mb-4">
                <Network className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-white group-hover:text-cyan-300">
                كل مجالات الشبكات
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                OSI Model، TCP/IP و Subnetting، مسار Cisco CCNA (VLANs, OSPF, BGP)،
                أمن الشبكات و Firewalls و VPN، والشبكات السحابية SDN و 5G.
              </p>
            </Link>

            <Link
              href="/courses?category=programming"
              className="group rounded-2xl border border-slate-800 bg-[#0A1326] p-6 hover:border-emerald-400/50 transition"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 mb-4">
                <Terminal className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-white group-hover:text-emerald-300">
                فيديوهات برمجة يشرحها الذكاء الاصطناعي
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                استوديو فيديو ذكي يشرح الكود سطراً بسطر مع صوت عربي تفاعلي ومخططات
                شبكية متحركة، ومختبر كود واختبار فهم لكل درس.
              </p>
            </Link>

            <Link
              href="/ai-languages"
              className="group rounded-2xl border border-slate-800 bg-[#0A1326] p-6 hover:border-indigo-400/50 transition"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 mb-4">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-white group-hover:text-indigo-300">
                الذكاء الاصطناعي في كل لغات البرمجة
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                لا يقتصر على بايثون! تعلّم بناء النماذج العصبية والوكلاء والشبكات
                الذكية في Python و TS/JS و C++ و Rust و Go و Java و C# و SQL و Swift.
              </p>
            </Link>
          </div>
        </section>

        {/* Featured Courses */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                أبرز كورسات الشبكات والبرمجة والـ AI
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                اختر أي كورس لفتح مشغل الفيديو التفاعلي المشروح بالذكاء الاصطناعي
              </p>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-400 hover:text-cyan-300"
            >
              <span>عرض جميع الكورسات ({allCourses.length})</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        {/* Multi-Language AI Matrix Preview */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <MultiLangPreview />
        </section>

        {/* Live AI Tutor + Community Q&A */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <div className="mb-4 flex items-center gap-2">
                <Bot className="h-5 w-5 text-cyan-400" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  جرّب المعلم الذكي مباشرة الآن
                </h2>
              </div>
              <AiTutorChat />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-indigo-400" />
                  <h2 className="text-xl font-extrabold text-white">
                    أسئلة المجتمع وإجابات AI
                  </h2>
                </div>
                <Link
                  href="/community"
                  className="text-xs font-bold text-cyan-400 hover:underline"
                >
                  المختبر والمجتمع ←
                </Link>
              </div>

              <div className="space-y-3">
                {topQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-800 bg-[#0A1224] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-indigo-300 font-semibold">
                        {q.category} • {q.language}
                      </span>
                      <span className="text-slate-400">▲ {q.upvotes}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{q.titleAr}</h3>
                    <p className="text-xs leading-relaxed text-cyan-200/90 bg-cyan-950/30 border border-cyan-500/15 rounded-xl p-3">
                      {q.aiAnswerAr}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
