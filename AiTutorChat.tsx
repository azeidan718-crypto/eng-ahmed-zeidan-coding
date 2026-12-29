"use client";

import React, { useEffect, useState } from "react";
import { Send, Sparkles, Bot, User, Code2 } from "lucide-react";

interface ChatMessage {
  id: number;
  role: string;
  content: string;
  codeSnippet?: string | null;
  language?: string | null;
}

interface AiTutorChatProps {
  courseId?: number;
  lessonId?: number;
  defaultLanguage?: string;
  placeholder?: string;
  quickPrompts?: string[];
}

export default function AiTutorChat({
  courseId,
  lessonId,
  defaultLanguage,
  placeholder = "اسأل المعلم الذكي عن الشبكات أو اشرح كود AI بأي لغة...",
  quickPrompts = [
    "اشرح الفرق بين TCP و UDP بمثال عملي",
    "احسب شبكة 192.168.10.0/26",
    "كيف يعمل الذكاء الاصطناعي في لغة Rust؟",
    "ما وظيفة VLANs ومنفذ Trunk 802.1Q؟",
  ],
}: AiTutorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const qs = lessonId ? `?lessonId=${lessonId}` : "";
    fetch(`/api/ai-tutor${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.messages) setMessages(data.messages);
      })
      .catch(() => {});
  }, [lessonId]);

  const sendQuestion = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setLoading(true);
    setInput("");

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          courseId,
          lessonId,
          language: defaultLanguage,
        }),
      });
      const data = await res.json();
      if (data.userMessage && data.assistantMessage) {
        setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-cyan-500/20 bg-[#0A1224] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0E1830] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              المعلم الذكي التفاعلي (AI Tutor)
            </h4>
            <p className="text-[11px] text-slate-400">
              شرح الشبكات، الكود، وحسابات IP لحظياً وحفظ المحادثة
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
          <Sparkles className="h-3 w-3" />
          متصل
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/70 bg-[#080F1E] px-4 py-2.5">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => sendQuestion(qp)}
            className="rounded-lg border border-slate-700/70 bg-slate-900/90 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 transition cursor-pointer"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 max-h-[340px] overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
            اسأل المعلم الذكي أي سؤال في الشبكات أو البرمجة أو الذكاء الاصطناعي بأي
            لغة وسيشرح لك فوراً مع أمثلة كود.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${
                m.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  m.role === "user"
                    ? "bg-indigo-500/20 text-indigo-300"
                    : "bg-cyan-500/20 text-cyan-300"
                }`}
              >
                {m.role === "user" ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-indigo-600/20 border border-indigo-400/25 text-slate-100"
                    : "bg-slate-900/95 border border-slate-800 text-slate-200"
                }`}
              >
                <div className="whitespace-pre-line">{m.content}</div>
                {m.codeSnippet && (
                  <div
                    dir="ltr"
                    className="mt-3 rounded-xl border border-slate-700 bg-[#050A15] p-3 font-mono text-xs text-cyan-100 overflow-x-auto"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-cyan-400 mb-1.5">
                      <Code2 className="h-3.5 w-3.5" />
                      <span>{m.language || "code"}</span>
                    </div>
                    <pre className="whitespace-pre">{m.codeSnippet}</pre>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="text-xs text-cyan-400 animate-pulse">
            جاري تفكير المعلم الذكي وإعداد الشرح...
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2 border-t border-slate-800 bg-[#070D1B] p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span>اسأل AI</span>
        </button>
      </form>
    </div>
  );
}
