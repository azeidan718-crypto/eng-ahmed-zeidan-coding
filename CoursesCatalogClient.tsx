"use client";

import React, { useMemo, useState } from "react";
import CourseCard, { type CourseCardData } from "./CourseCard";
import { Search, Filter, Layers } from "lucide-react";

interface TrackItem {
  id: number;
  slug: string;
  titleAr: string;
  category: string;
  descriptionAr: string;
}

export default function CoursesCatalogClient({
  tracks,
  courses,
  initialCategory = "",
}: {
  tracks: TrackItem[];
  courses: CourseCardData[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [level, setLevel] = useState("");
  const [language, setLanguage] = useState("");
  const [query, setQuery] = useState("");

  const languages = useMemo(() => {
    const set = new Set(courses.map((c) => c.language));
    return Array.from(set);
  }, [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (category && c.track?.category !== category) return false;
      if (level && c.level !== level) return false;
      if (language && c.language !== language) return false;
      if (q) {
        const hay = [
          c.titleAr,
          c.subtitleAr,
          c.language,
          ...(c.tags || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, category, level, language, query]);

  const categories = [
    { id: "", label: "كل المسارات" },
    { id: "networking", label: "مسارات الشبكات" },
    { id: "programming", label: "برمجة الشبكات" },
    { id: "ai-languages", label: "الذكاء الاصطناعي بكل اللغات" },
  ];

  return (
    <div className="space-y-8">
      {/* Track Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {tracks.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCategory(t.category)}
            className={`text-right rounded-2xl border p-4 transition cursor-pointer ${
              category === t.category
                ? "border-cyan-400/60 bg-cyan-500/10"
                : "border-slate-800 bg-[#0A1224] hover:border-slate-700"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 mb-1">
              <Layers className="h-3.5 w-3.5" />
              <span>
                {t.category === "networking"
                  ? "شبكات"
                  : t.category === "programming"
                  ? "برمجة"
                  : "ذكاء اصطناعي"}
              </span>
            </div>
            <p className="text-sm font-bold text-white leading-snug">
              {t.titleAr}
            </p>
          </button>
        ))}
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-800 bg-[#091225] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  category === cat.id
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[230px] max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن OSI, CCNA, Rust, PyTorch..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 pr-10 pl-4 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            تصفية متقدمة:
          </span>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="اللغة أو التخصص"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200"
          >
            <option value="">كل اللغات والتخصصات</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="المستوى"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200"
          >
            <option value="">كل المستويات</option>
            <option value="مبتدئ">مبتدئ</option>
            <option value="متوسط">متوسط</option>
            <option value="متقدم">متقدم</option>
          </select>

          {(category || level || language || query) && (
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setLevel("");
                setLanguage("");
                setQuery("");
              }}
              className="text-cyan-400 hover:underline cursor-pointer"
            >
              إعادة ضبط الفلاتر
            </button>
          )}

          <span className="mr-auto text-slate-400">
            النتائج: <strong className="text-white">{filtered.length}</strong> كورس
          </span>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
          لا توجد كورسات مطابقة لبحثك حالياً — جرّب إزالة بعض الفلاتر.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </div>
  );
}
