import React from "react";
import Link from "next/link";
import { Clock, PlayCircle, Star, Users, Sparkles } from "lucide-react";

export interface CourseCardData {
  id: number;
  slug: string;
  titleAr: string;
  subtitleAr: string;
  level: string;
  language: string;
  aiInstructorName: string;
  durationMinutes: number;
  rating: string;
  enrolledCount: number;
  tags: string[];
  lessonCount?: number;
  track?: {
    titleAr: string;
    category: string;
    accentColor: string;
  } | null;
}

export default function CourseCard({ course }: { course: CourseCardData }) {
  const categoryBadge =
    course.track?.category === "networking"
      ? "شبكات واتصالات"
      : course.track?.category === "programming"
      ? "برمجة شبكات"
      : "AI بكل اللغات";

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0B1325]/90 p-5 hover:border-cyan-400/50 hover:bg-[#0E1830] transition-all shadow-lg shadow-black/30"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 border border-cyan-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
            <Sparkles className="h-3 w-3" />
            {categoryBadge}
          </span>
          <span className="rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-indigo-300">
            {course.language}
          </span>
        </div>

        <h3 className="text-lg font-bold leading-snug text-white group-hover:text-cyan-300 transition">
          {course.titleAr}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400 line-clamp-2">
          {course.subtitleAr}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(course.tags || []).slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-900/90 px-2 py-0.5 text-[11px] font-mono text-slate-300 border border-slate-800"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="text-cyan-300/90 font-medium">
            {course.aiInstructorName}
          </span>
          <span className="rounded-md bg-slate-900 px-2 py-0.5 text-slate-300">
            {course.level}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              {course.durationMinutes} د
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-slate-500" />
              {course.enrolledCount.toLocaleString("en-US")}
            </span>
            <span className="flex items-center gap-1 text-amber-400">
              <Star className="h-3.5 w-3.5 fill-current" />
              {course.rating}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-bold text-cyan-400 group-hover:translate-x-[-2px] transition">
            <PlayCircle className="h-4 w-4" />
            شاهد الشرح
          </span>
        </div>
      </div>
    </Link>
  );
}
