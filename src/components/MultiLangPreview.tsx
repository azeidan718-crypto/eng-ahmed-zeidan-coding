"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AI_LANGUAGE_MATRIX } from "@/lib/ai-engine";
import { Play, Cpu, ArrowLeft, Terminal } from "lucide-react";

export default function MultiLangPreview() {
  const [selectedId, setSelectedId] = useState(AI_LANGUAGE_MATRIX[0].id);
  const [simulatedOut, setSimulatedOut] = useState<string | null>(null);

  const active =
    AI_LANGUAGE_MATRIX.find((l) => l.id === selectedId) || AI_LANGUAGE_MATRIX[0];

  const handleRun = () => {
    setSimulatedOut(active.expectedOutput);
  };

  return (
    <div className="rounded-3xl border border-cyan-500/20 bg-[#091225] p-6 sm:p-8 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/25 px-3 py-1 text-xs font-semibold text-indigo-300 mb-2">
            <Cpu className="h-3.5 w-3.5" />
            مختبر الذكاء الاصطناعي متعدد اللغات
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            فيديوهات وشرح الذكاء الاصطناعي في كل لغات البرمجة
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            اختر أي لغة برمجة لترى كيف يبني الذكاء الاصطناعي فيها الشبكات العصبية
            وأنظمة الشبكات الذكية.
          </p>
        </div>

        <Link
          href="/ai-languages"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-bold text-cyan-300 hover:bg-cyan-500/20 transition"
        >
          <span>افتح المختبر الكامل</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      {/* Language Tabs */}
      <div className="flex flex-wrap gap-2 mb-6" dir="ltr">
        {AI_LANGUAGE_MATRIX.map((lang) => (
          <button
            key={lang.id}
            type="button"
            onClick={() => {
              setSelectedId(lang.id);
              setSimulatedOut(null);
            }}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-mono font-bold transition cursor-pointer ${
              lang.id === active.id
                ? "bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-500/40"
            }`}
          >
            {lang.name}
          </button>
        ))}
      </div>

      {/* Active Language Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-white" dir="ltr">
                {active.name}
              </h3>
              <span className="rounded-full bg-cyan-500/15 px-3 py-0.5 text-xs font-semibold text-cyan-300">
                {active.badge}
              </span>
            </div>

            <p className="text-sm font-bold text-cyan-200">
              {active.aiConceptTitleAr}
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              {active.aiExplanationAr}
            </p>

            <div>
              <p className="text-xs font-semibold text-slate-400 mb-2">
                أهم مكتبات الـ AI والشبكات:
              </p>
              <div className="flex flex-wrap gap-1.5" dir="ltr">
                {active.ecosystem.map((lib) => (
                  <span
                    key={lib}
                    className="rounded-md border border-slate-700 bg-[#060B16] px-2.5 py-1 text-xs font-mono text-cyan-300"
                  >
                    {lib}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-800">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>سرعة التنفيذ والأداء</span>
                <span className="font-mono text-cyan-300">{active.speedRating}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-cyan-400 to-indigo-500"
                  style={{ width: `${active.speedRating}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>سهولة التطوير والكتابة</span>
                <span className="font-mono text-emerald-300">{active.easeRating}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${active.easeRating}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-800 bg-[#040812] overflow-hidden">
          <div
            dir="ltr"
            className="flex items-center justify-between border-b border-slate-800 bg-[#081022] px-4 py-2.5"
          >
            <span className="font-mono text-xs text-slate-400">
              ai_example.{active.id === "cpp" ? "cpp" : active.id === "rust" ? "rs" : active.id === "go" ? "go" : active.id === "java" ? "java" : active.id === "csharp" ? "cs" : active.id === "sql" ? "sql" : active.id === "typescript" ? "ts" : "py"}
            </span>
            <button
              type="button"
              onClick={handleRun}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-sans font-bold text-emerald-300 hover:bg-emerald-500/30 transition cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>تشغيل ومحاكاة الناتج</span>
            </button>
          </div>

          <pre
            dir="ltr"
            className="flex-1 p-4 font-mono text-xs sm:text-sm text-cyan-100 overflow-x-auto leading-relaxed"
          >
            {active.neuralCode}
          </pre>

          {simulatedOut && (
            <div className="border-t border-emerald-500/30 bg-emerald-950/25 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300 mb-1">
                <Terminal className="h-3.5 w-3.5" />
                <span>ناتج التنفيذ الذكي:</span>
              </div>
              <pre dir="ltr" className="font-mono text-xs text-emerald-100 whitespace-pre-wrap">
                {simulatedOut}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
