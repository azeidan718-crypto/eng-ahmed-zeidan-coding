"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { VideoScene, CodeExercise } from "@/db/schema";
import AiVideoPlayer from "./AiVideoPlayer";
import AiTutorChat from "./AiTutorChat";
import {
  CheckCircle2,
  Circle,
  Play,
  Code2,
  HelpCircle,
  BookOpen,
  Bot,
  FileText,
  Sparkles,
  BookmarkCheck,
  Terminal,
  ArrowRight,
} from "lucide-react";

export interface LessonData {
  id: number;
  orderIndex: number;
  titleAr: string;
  titleEn: string;
  durationSeconds: number;
  aiSummaryAr: string;
  narrationScriptAr: string;
  videoScenes: VideoScene[];
  codeExercise: CodeExercise | null;
  quiz: {
    id: number;
    questionAr: string;
    optionsAr: string[];
    correctIndex: number;
    explanationAr: string;
  } | null;
  progress: {
    completed: boolean;
    watchedSeconds: number;
    quizPassed: boolean;
    personalNote: string;
  } | null;
}

interface CourseInfo {
  id: number;
  slug: string;
  titleAr: string;
  subtitleAr: string;
  descriptionAr: string;
  level: string;
  language: string;
  aiInstructorName: string;
  aiInstructorRole: string;
  durationMinutes: number;
  tags: string[];
}

export default function CourseClassroomClient({
  course,
  trackTitleAr,
  initialLessons,
  initialEnrolled,
  isLoggedIn,
}: {
  course: CourseInfo;
  trackTitleAr: string;
  initialLessons: LessonData[];
  initialEnrolled: boolean;
  isLoggedIn: boolean;
}) {
  const [lessonsState, setLessonsState] = useState<LessonData[]>(initialLessons);
  const [activeIdx, setActiveIdx] = useState(0);
  const [enrolled, setEnrolled] = useState(initialEnrolled);
  const [activeTab, setActiveTab] = useState<
    "summary" | "lab" | "quiz" | "tutor"
  >("summary");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const activeLesson = lessonsState[activeIdx] || lessonsState[0];

  // Lab state
  const [labCode, setLabCode] = useState(
    activeLesson?.codeExercise?.starterCode || ""
  );
  const [labOutput, setLabOutput] = useState<{
    output: string;
    aiAnalysisAr: string;
  } | null>(null);

  // Quiz state
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);

  // Notes state
  const [noteText, setNoteText] = useState(
    activeLesson?.progress?.personalNote || ""
  );

  const selectLesson = (idx: number) => {
    setActiveIdx(idx);
    const l = lessonsState[idx];
    setLabCode(l?.codeExercise?.starterCode || "");
    setLabOutput(null);
    setSelectedOpt(null);
    setQuizChecked(false);
    setNoteText(l?.progress?.personalNote || "");
    setStatusMsg(null);
  };

  const handleEnroll = async () => {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "enroll", courseId: course.id }),
    });
    if (res.status === 401) {
      setStatusMsg("سجّل الدخول من صفحة (حسابي وتقدمي) لحفظ تسجيلك وتقدمك.");
      return;
    }
    if (res.ok) {
      setEnrolled(true);
      setStatusMsg("تم تسجيلك في الكورس بنجاح!");
    }
  };

  const saveLessonProgress = async (patch: {
    completed?: boolean;
    watchedSeconds?: number;
    quizPassed?: boolean;
    personalNote?: string;
  }) => {
    if (!activeLesson) return;
    // Optimistically update local state
    setLessonsState((prev) =>
      prev.map((l, idx) =>
        idx === activeIdx
          ? {
              ...l,
              progress: {
                completed: Boolean(l.progress?.completed || patch.completed),
                watchedSeconds:
                  patch.watchedSeconds ?? l.progress?.watchedSeconds ?? 0,
                quizPassed: patch.quizPassed ?? l.progress?.quizPassed ?? false,
                personalNote:
                  patch.personalNote ?? l.progress?.personalNote ?? "",
              },
            }
          : l
      )
    );

    if (!isLoggedIn) return;
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "lesson-progress",
        lessonId: activeLesson.id,
        ...patch,
      }),
    });
  };

  const handleRunLab = async () => {
    if (!activeLesson?.codeExercise) return;
    const res = await fetch("/api/code-run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: labCode,
        expectedOutput: activeLesson.codeExercise.expectedOutput,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setLabOutput(data);
    }
  };

  const handleCheckQuiz = async () => {
    if (selectedOpt === null || !activeLesson?.quiz) return;
    setQuizChecked(true);
    if (selectedOpt === activeLesson.quiz.correctIndex) {
      await saveLessonProgress({ quizPassed: true, completed: true });
    }
  };

  if (!activeLesson) {
    return (
      <div className="rounded-2xl border border-slate-800 p-10 text-center text-slate-400">
        لا توجد دروس مضافة لهذا الكورس بعد.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Header */}
      <div className="rounded-3xl border border-slate-800 bg-[#0A1326] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400 font-semibold">
              <Link href="/courses" className="inline-flex items-center gap-1 hover:underline">
                <ArrowRight className="h-3.5 w-3.5" />
                كل الكورسات
              </Link>
              <span>/</span>
              <span>{trackTitleAr}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {course.titleAr}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              {course.descriptionAr}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded-lg bg-cyan-500/15 border border-cyan-400/25 px-3 py-1 text-xs font-bold text-cyan-300">
                {course.aiInstructorName}
              </span>
              <span className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-1 text-xs font-mono text-indigo-300">
                {course.language}
              </span>
              <span className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-1 text-xs text-slate-300">
                المستوى: {course.level}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={handleEnroll}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition cursor-pointer ${
                enrolled
                  ? "bg-emerald-500/20 border border-emerald-400/40 text-emerald-300"
                  : "bg-gradient-to-l from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20 hover:brightness-110"
              }`}
            >
              <BookmarkCheck className="h-4 w-4" />
              <span>{enrolled ? "مسجّل في الكورس ✓" : "سجّل في الكورس مجاناً"}</span>
            </button>
            {statusMsg && (
              <p className="text-xs text-cyan-300">{statusMsg}</p>
            )}
          </div>
        </div>
      </div>

      {/* Main Classroom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Syllabus Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#091224] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              محتوى الكورس ({lessonsState.length} دروس)
            </h2>
          </div>

          <div className="space-y-2">
            {lessonsState.map((l, idx) => {
              const isActive = idx === activeIdx;
              const done = l.progress?.completed;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => selectLesson(idx)}
                  className={`w-full text-right flex items-start gap-3 rounded-xl border p-3.5 transition cursor-pointer ${
                    isActive
                      ? "border-cyan-400/50 bg-cyan-500/10"
                      : "border-slate-800/80 bg-slate-900/60 hover:border-slate-700"
                  }`}
                >
                  <div className="mt-0.5">
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : isActive ? (
                      <Play className="h-5 w-5 text-cyan-400 fill-current" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white leading-snug">
                      {l.orderIndex}. {l.titleAr}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1 font-mono">
                      {Math.ceil(l.durationSeconds / 60)} دقيقة • شرح AI
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Video Player + Tabs */}
        <div className="lg:col-span-8 space-y-6">
          <AiVideoPlayer
            key={activeLesson.id}
            lessonId={activeLesson.id}
            lessonTitleAr={activeLesson.titleAr}
            aiInstructorName={course.aiInstructorName}
            durationSeconds={activeLesson.durationSeconds}
            scenes={activeLesson.videoScenes}
            onProgress={(sec, completed) =>
              saveLessonProgress({ watchedSeconds: sec, completed })
            }
          />

          {/* Interactive Tabs */}
          <div className="rounded-2xl border border-slate-800 bg-[#0A1224] overflow-hidden">
            <div className="flex flex-wrap border-b border-slate-800 bg-[#070E1D] px-2 pt-2 gap-1">
              {[
                { id: "summary" as const, label: "ملخص وملاحظات الدرس", icon: FileText },
                { id: "lab" as const, label: "المختبر البرمجي", icon: Code2 },
                { id: "quiz" as const, label: "الاختبار الذكي", icon: HelpCircle },
                { id: "tutor" as const, label: "اسأل المعلم الذكي", icon: Bot },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                      activeTab === t.id
                        ? "bg-[#0A1224] text-cyan-300 border-t border-x border-slate-800"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-6">
              {activeTab === "summary" && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-4 space-y-2">
                    <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4" />
                      ملخص الذكاء الاصطناعي للدرس
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {activeLesson.aiSummaryAr}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-white">
                      النص الكامل لشرح الفيديو:
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-300 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                      {activeLesson.narrationScriptAr}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">
                        ملاحظاتك الشخصية على هذا الدرس
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          saveLessonProgress({
                            completed: true,
                            personalNote: noteText,
                          })
                        }
                        className="rounded-lg bg-emerald-500/20 border border-emerald-400/30 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                      >
                        حفظ الملاحظة وإتمام الدرس ✓
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="دوّن أهم نقاط الدرس أو الأوامر البرمجية هنا..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                    {!isLoggedIn && (
                      <p className="text-[11px] text-amber-300/90">
                        ملاحظة: لحفظ ملاحظاتك وتقدمك بشكل دائم، قم بتسجيل الدخول
                        من صفحة (حسابي وتقدمي).
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "lab" && (
                <div className="space-y-4">
                  {activeLesson.codeExercise ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-white">
                            {activeLesson.codeExercise.titleAr}
                          </h3>
                          <p className="text-xs text-slate-400">
                            عدّل الكود أو شغّله مباشرة لمحاكاة الناتج وشرح الذكاء
                            الاصطناعي
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRunLab}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>تشغيل وتحليل بالذكاء الاصطناعي</span>
                        </button>
                      </div>

                      <textarea
                        dir="ltr"
                        rows={8}
                        value={labCode}
                        onChange={(e) => setLabCode(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#050A15] p-4 font-mono text-xs sm:text-sm text-cyan-100 focus:border-cyan-400 focus:outline-none"
                      />

                      {labOutput && (
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                            <Terminal className="h-4 w-4" />
                            <span>المخرجات:</span>
                          </div>
                          <pre
                            dir="ltr"
                            className="font-mono text-xs text-emerald-100 bg-black/40 p-3 rounded-lg overflow-x-auto"
                          >
                            {labOutput.output}
                          </pre>
                          <p className="text-xs text-slate-200">
                            {labOutput.aiAnalysisAr}
                          </p>
                        </div>
                      )}

                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                        <p className="text-xs font-bold text-cyan-300 mb-1">
                          شرح الذكاء الاصطناعي للمختبر:
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {activeLesson.codeExercise.aiExplanationAr}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-slate-400">
                      لا يوجد مختبر كود مرفق بهذا الدرس.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "quiz" && (
                <div className="space-y-4">
                  {activeLesson.quiz ? (
                    <>
                      <h3 className="text-base font-bold text-white">
                        {activeLesson.quiz.questionAr}
                      </h3>
                      <div className="space-y-2.5">
                        {activeLesson.quiz.optionsAr.map((opt, idx) => {
                          const isSelected = selectedOpt === idx;
                          const isCorrect =
                            quizChecked &&
                            idx === activeLesson.quiz!.correctIndex;
                          const isWrong =
                            quizChecked &&
                            isSelected &&
                            idx !== activeLesson.quiz!.correctIndex;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setSelectedOpt(idx);
                                setQuizChecked(false);
                              }}
                              className={`w-full text-right rounded-xl border p-3.5 text-sm font-medium transition cursor-pointer ${
                                isCorrect
                                  ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                                  : isWrong
                                  ? "border-rose-400 bg-rose-500/15 text-rose-200"
                                  : isSelected
                                  ? "border-cyan-400 bg-cyan-500/15 text-white"
                                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={selectedOpt === null}
                        onClick={handleCheckQuiz}
                        className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 cursor-pointer"
                      >
                        تحقق من الإجابة
                      </button>

                      {quizChecked && (
                        <div
                          className={`rounded-xl border p-4 text-sm ${
                            selectedOpt === activeLesson.quiz.correctIndex
                              ? "border-emerald-400/40 bg-emerald-950/30 text-emerald-200"
                              : "border-amber-400/40 bg-amber-950/30 text-amber-200"
                          }`}
                        >
                          <p className="font-bold mb-1">
                            {selectedOpt === activeLesson.quiz.correctIndex
                              ? "✅ إجابة صحيحة! أحسنت."
                              : "💡 إجابة غير دقيقة — إليك شرح المعلم الذكي:"}
                          </p>
                          <p>{activeLesson.quiz.explanationAr}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-slate-400">
                      لا يوجد اختبار لهذا الدرس.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "tutor" && (
                <AiTutorChat
                  courseId={course.id}
                  lessonId={activeLesson.id}
                  defaultLanguage={course.language}
                  quickPrompts={[
                    `لخص لي أهم فكرة في درس: ${activeLesson.titleAr}`,
                    `اشرح الكود الموجود في هذا الدرس بلغة ${course.language}`,
                    "أعطني مثالاً واقعياً من سوق العمل على هذا الدرس",
                  ]}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
