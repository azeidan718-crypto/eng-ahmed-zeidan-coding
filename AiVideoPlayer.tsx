"use client";

import React, { useEffect, useRef, useState } from "react";
import type { VideoScene } from "@/db/schema";
import NetworkDiagramSvg from "./NetworkDiagramSvg";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SkipBack,
  Captions,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface AiVideoPlayerProps {
  lessonId: number;
  lessonTitleAr: string;
  aiInstructorName: string;
  durationSeconds: number;
  scenes: VideoScene[];
  onProgress?: (watchedSeconds: number, completed: boolean) => void;
}

export default function AiVideoPlayer({
  lessonId,
  lessonTitleAr,
  aiInstructorName,
  durationSeconds,
  scenes,
  onProgress,
}: AiVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const lastSpokenSceneRef = useRef<number>(-1);
  const completedSentRef = useRef<boolean>(false);

  const safeScenes: VideoScene[] =
    scenes.length > 0
      ? scenes
      : [
          {
            startSec: 0,
            endSec: durationSeconds || 60,
            sceneType: "concept",
            titleAr: lessonTitleAr,
            subtitleAr: "شرح تفاعلي بالذكاء الاصطناعي",
            narrationAr: "أهلاً بك في هذا الدرس المشروح بالذكاء الاصطناعي.",
            bulletPointsAr: ["تحليل المفاهيم الأساسية خطوة بخطوة"],
          },
        ];

  const totalDur = Math.max(
    durationSeconds,
    safeScenes[safeScenes.length - 1]?.endSec || 60
  );

  const activeSceneIdx = Math.max(
    0,
    safeScenes.findIndex(
      (s, idx) =>
        currentSec >= s.startSec &&
        (currentSec < s.endSec || idx === safeScenes.length - 1)
    )
  );
  const activeScene = safeScenes[activeSceneIdx] ?? safeScenes[0];

  // Reset when lesson changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentSec(0);
    lastSpokenSceneRef.current = -1;
    completedSentRef.current = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [lessonId]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + 0.5 * speed;
        if (next >= totalDur) {
          setIsPlaying(false);
          if (!completedSentRef.current) {
            completedSentRef.current = true;
            onProgress?.(totalDur, true);
          }
          return totalDur;
        }
        return next;
      });
    }, 500);
    return () => clearInterval(interval);
  }, [isPlaying, speed, totalDur, onProgress]);

  // Web Speech API AI Voice Narration synced to active scene
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (!isPlaying || !voiceEnabled) {
      window.speechSynthesis.cancel();
      if (!isPlaying) lastSpokenSceneRef.current = -1;
      return;
    }

    if (lastSpokenSceneRef.current !== activeSceneIdx && activeScene) {
      lastSpokenSceneRef.current = activeSceneIdx;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(activeScene.narrationAr);
      utter.lang = "ar-SA";
      utter.rate = speed;
      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find((v) => v.lang.startsWith("ar"));
      if (arVoice) utter.voice = arVoice;
      window.speechSynthesis.speak(utter);
    }
  }, [isPlaying, voiceEnabled, activeSceneIdx, activeScene, speed]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const jumpToScene = (idx: number) => {
    const target = safeScenes[idx];
    if (!target) return;
    lastSpokenSceneRef.current = -1;
    setCurrentSec(target.startSec);
  };

  const progressPct = Math.min(100, (currentSec / totalDur) * 100);

  return (
    <div className="overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#091124] shadow-2xl shadow-cyan-950/30">
      {/* Top Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-[#0B152C] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="relative h-9 w-9 overflow-hidden rounded-full border border-cyan-400/50">
            <img
              src="/images/ai-instructor.png"
              alt={aiInstructorName}
              className="h-full w-full object-cover"
            />
            {isPlaying && (
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B152C]" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                {aiInstructorName}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                <Sparkles className="h-3 w-3" />
                شرح فيديو AI تفاعلي
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              المشهد {activeSceneIdx + 1} من {safeScenes.length}: {activeScene.titleAr}
            </p>
          </div>
        </div>

        {/* AI Voice Waveform Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 px-2.5 py-1.5 border border-slate-800">
            <span className="text-[11px] text-slate-400 ml-1">
              {isPlaying && voiceEnabled ? "الصوت الذكي نشط" : "جاهز للشرح"}
            </span>
            {[0.1, 0.25, 0.4, 0.15, 0.35].map((delay, i) => (
              <span
                key={i}
                style={{
                  animationDelay: `${delay}s`,
                  animationPlayState: isPlaying ? "running" : "paused",
                }}
                className={`w-1 rounded-full bg-cyan-400 transition-all ${
                  isPlaying ? "h-4 voice-bar" : "h-1.5 opacity-40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Video Canvas */}
      <div className="relative min-h-[360px] sm:min-h-[410px] tech-grid-bg p-5 sm:p-8 flex flex-col justify-between">
        {/* Scene Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-md bg-indigo-500/15 border border-indigo-400/25 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 mb-2">
              {activeScene.sceneType === "diagram"
                ? "مخطط معماري متحرك"
                : activeScene.sceneType === "code"
                ? "تحليل الكود سطر بسطر"
                : activeScene.sceneType === "summary"
                ? "خلاصة الذكاء الاصطناعي"
                : "مفهوم أساسي"}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              {activeScene.titleAr}
            </h3>
            <p className="text-sm text-cyan-300/90 mt-0.5">
              {activeScene.subtitleAr}
            </p>
          </div>

          {!isPlaying && currentSec === 0 && (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-cyan-500 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 transition cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>ابدأ شرح الفيديو بالذكاء الاصطناعي</span>
            </button>
          )}
        </div>

        {/* Scene Body */}
        <div className="my-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Visual / Diagram / Code Column */}
          {(activeScene.sceneType === "diagram" ||
            activeScene.sceneType === "code") && (
            <div className="lg:col-span-7 rounded-xl border border-slate-700/70 bg-[#050A15]/95 p-4 shadow-inner">
              {activeScene.sceneType === "diagram" ? (
                <NetworkDiagramSvg type={activeScene.diagramType} />
              ) : (
                <div dir="ltr" className="font-mono text-xs sm:text-sm overflow-x-auto">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 text-[11px] text-slate-400">
                    <span>{activeScene.codeLang || "code"}</span>
                    <span className="text-cyan-400">AI Highlighted Walkthrough</span>
                  </div>
                  <pre className="space-y-1">
                    {(activeScene.codeSnippet || "")
                      .split("\n")
                      .map((line, idx) => {
                        const lineNum = idx + 1;
                        const isHi = activeScene.highlightLines?.includes(lineNum);
                        return (
                          <div
                            key={lineNum}
                            className={`flex gap-3 rounded px-2 py-0.5 ${
                              isHi
                                ? "bg-cyan-500/15 border-l-2 border-cyan-400 text-cyan-100"
                                : "text-slate-300"
                            }`}
                          >
                            <span className="w-6 select-none text-right text-slate-600">
                              {lineNum}
                            </span>
                            <code className="whitespace-pre">{line}</code>
                          </div>
                        );
                      })}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Bullet Points Column */}
          <div
            className={`${
              activeScene.sceneType === "diagram" ||
              activeScene.sceneType === "code"
                ? "lg:col-span-5"
                : "lg:col-span-12 max-w-3xl"
            } space-y-3`}
          >
            {activeScene.bulletPointsAr.map((bp, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/75 p-3.5"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan-400 mt-0.5" />
                <p className="text-sm font-medium leading-relaxed text-slate-200">
                  {bp}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Synchronized Arabic Captions */}
        {showCaptions && (
          <div className="rounded-xl border border-cyan-500/20 bg-black/65 px-4 py-3 text-center backdrop-blur-md">
            <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-100">
              {activeScene.narrationAr}
            </p>
          </div>
        )}
      </div>

      {/* Chapter Pills & Seekbar */}
      <div className="border-t border-slate-800 bg-[#070E1E] px-4 pt-3 pb-4 space-y-3">
        {/* Scene Quick Jump Chips */}
        <div className="flex flex-wrap gap-2">
          {safeScenes.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToScene(idx)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                idx === activeSceneIdx
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              {idx + 1}. {s.titleAr}
            </button>
          ))}
        </div>

        {/* Timeline Slider */}
        <div className="flex items-center gap-3" dir="ltr">
          <span className="font-mono text-xs text-slate-400 w-11">
            {formatTime(currentSec)}
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              type="range"
              min={0}
              max={totalDur}
              step={0.5}
              value={currentSec}
              onChange={(e) => {
                lastSpokenSceneRef.current = -1;
                setCurrentSec(Number(e.target.value));
              }}
              aria-label="الجدول الزمني للفيديو"
              className="w-full accent-cyan-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
            />
            <div
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-1.5 rounded-lg bg-cyan-500/40"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-mono text-xs text-slate-400 w-11 text-right">
            {formatTime(totalDur)}
          </span>
        </div>

        {/* Bottom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 transition cursor-pointer"
              aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => jumpToScene(Math.max(0, activeSceneIdx - 1))}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-slate-300 hover:text-white cursor-pointer"
              title="المشهد السابق"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                jumpToScene(Math.min(safeScenes.length - 1, activeSceneIdx + 1))
              }
              className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-slate-300 hover:text-white cursor-pointer"
              title="المشهد التالي"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentSec(0);
                lastSpokenSceneRef.current = -1;
              }}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-slate-300 hover:text-white cursor-pointer"
              title="إعادة من البداية"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                voiceEnabled
                  ? "border-cyan-400/30 bg-cyan-500/15 text-cyan-300"
                  : "border-slate-800 bg-slate-900 text-slate-400"
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span>{voiceEnabled ? "صوت AI مفعل" : "صامت"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCaptions((c) => !c)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                showCaptions
                  ? "border-indigo-400/30 bg-indigo-500/15 text-indigo-300"
                  : "border-slate-800 bg-slate-900 text-slate-400"
              }`}
            >
              <Captions className="h-4 w-4" />
              <span>الترجمة</span>
            </button>

            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              aria-label="سرعة الشرح"
              className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs font-mono text-slate-200"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1.0x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
