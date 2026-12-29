"use client";

import React, { useState } from "react";
import { AI_LANGUAGE_MATRIX, type LanguageAiProfile } from "@/lib/ai-engine";
import AiTutorChat from "./AiTutorChat";
import { Play, Volume2, Terminal, Cpu, Network, Sparkles } from "lucide-react";

export default function AiLanguagesLabClient() {
  const [selected, setSelected] = useState<LanguageAiProfile>(
    AI_LANGUAGE_MATRIX[0]
  );
  const [codeMode, setCodeMode] = useState<"neural" | "network">("neural");
  const [output, setOutput] = useState<string | null>(null);

  const speakExplanation = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${selected.aiConceptTitleAr}. ${selected.aiExplanationAr}`
    );
    utter.lang = "ar-SA";
    const voices = window.speechSynthesis.getVoices();
    const ar = voices.find((v) => v.lang.startsWith("ar"));
    if (ar) utter.voice = ar;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-12">
      {/* Interactive Language Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5" dir="ltr">
        {AI_LANGUAGE_MATRIX.map((lang) => (
          <button
            key={lang.id}
            type="button"
            onClick={() => {
              setSelected(lang);
              setOutput(null);
            }}
            className={`rounded-2xl border px-3 py-3 text-center transition cursor-pointer ${
              lang.id === selected.id
                ? "border-cyan-400 bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/20"
                : "border-slate-800 bg-[#0A1224] text-slate-300 hover:border-slate-700"
            }`}
          >
            <p className="font-mono text-xs sm:text-sm font-extrabold">
              {lang.name}
            </p>
            <p className="text-[10px] text-cyan-300/90 mt-1 font-sans">
              Speed {lang.speedRating}%
            </p>
          </button>
        ))}
      </div>

      {/* Selected Language Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl border border-cyan-500/25 bg-[#091225] p-6 sm:p-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300 mb-2">
                <Sparkles className="h-3.5 w-3.5" />
                {selected.badge}
              </span>
              <h2 className="text-2xl font-extrabold text-white" dir="ltr">
                AI in {selected.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={speakExplanation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-3 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-500/25 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>استمع لشرح AI</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
            <h3 className="text-sm font-bold text-cyan-300">
              {selected.aiConceptTitleAr}
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {selected.aiExplanationAr}
            </p>
            <p className="text-xs text-slate-400 pt-2 border-t border-slate-800">
              <strong className="text-white">أفضل استخدام:</strong>{" "}
              {selected.bestForAr}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-400 mb-2">
              المكتبات والأطر الرئيسية:
            </p>
            <div className="flex flex-wrap gap-2" dir="ltr">
              {selected.ecosystem.map((lib) => (
                <span
                  key={lib}
                  className="rounded-lg border border-slate-700 bg-[#050A15] px-3 py-1 text-xs font-mono text-cyan-300"
                >
                  {lib}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-800 bg-[#050A15] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#081022] px-4 py-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCodeMode("neural")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  codeMode === "neural"
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-900 text-slate-300"
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>نموذج ذكاء اصطناعي</span>
              </button>
              <button
                type="button"
                onClick={() => setCodeMode("network")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  codeMode === "network"
                    ? "bg-indigo-500 text-white"
                    : "bg-slate-900 text-slate-300"
                }`}
              >
                <Network className="h-3.5 w-3.5" />
                <span>ذكاء اصطناعي للشبكات</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOutput(selected.expectedOutput)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>تشغيل</span>
            </button>
          </div>

          <pre
            dir="ltr"
            className="flex-1 p-5 font-mono text-xs sm:text-sm text-cyan-100 overflow-x-auto leading-relaxed"
          >
            {codeMode === "neural" ? selected.neuralCode : selected.networkAiCode}
          </pre>

          {output && (
            <div className="border-t border-emerald-500/30 bg-emerald-950/25 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300 mb-1">
                <Terminal className="h-3.5 w-3.5" />
                <span>ناتج التشغيل:</span>
              </div>
              <pre dir="ltr" className="font-mono text-xs text-emerald-100 whitespace-pre-wrap">
                {output}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="rounded-3xl border border-slate-800 bg-[#091224] overflow-hidden">
        <div className="border-b border-slate-800 px-6 py-4">
          <h3 className="text-lg font-extrabold text-white">
            جدول مقارنة الذكاء الاصطناعي عبر جميع لغات البرمجة
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-900/90 text-xs text-slate-400">
              <tr>
                <th className="px-5 py-3">اللغة</th>
                <th className="px-5 py-3">الدور في الـ AI والشبكات</th>
                <th className="px-5 py-3">أشهر المكتبات</th>
                <th className="px-5 py-3">الأداء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {AI_LANGUAGE_MATRIX.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-mono font-bold text-cyan-300" dir="ltr">
                    {row.name}
                  </td>
                  <td className="px-5 py-3.5 text-slate-300">{row.bestForAr}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-indigo-300" dir="ltr">
                    {row.ecosystem.slice(0, 3).join(", ")}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-emerald-300">
                    {row.speedRating}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contextual AI Tutor for Language Translation */}
      <AiTutorChat
        defaultLanguage={selected.name}
        placeholder="اطلب من الذكاء الاصطناعي شرح أو تحويل أي كود AI إلى لغة أخرى..."
        quickPrompts={[
          "اشرح كيف يعمل الذكاء الاصطناعي في لغة Go",
          "لماذا نستخدم C++ و Rust لتشغيل نماذج LLM؟",
          "كيف أدمج الذكاء الاصطناعي في Java Spring AI و C#؟",
          "كيف أبحث بالمعنى باستخدام SQL pgvector؟",
        ]}
      />
    </div>
  );
}
