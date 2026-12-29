"use client";

import React, { useMemo, useState } from "react";
import { Network, MessageSquare, ThumbsUp, Send, Sparkles, Calculator } from "lucide-react";

interface CommunityQuestionItem {
  id: number;
  authorName: string;
  category: string;
  language: string;
  titleAr: string;
  bodyAr: string;
  aiAnswerAr: string;
  upvotes: number;
}

function calcCidr(ipStr: string, prefix: number) {
  const octets = ipStr.trim().split(".").map(Number);
  if (
    octets.length !== 4 ||
    octets.some((o) => Number.isNaN(o) || o < 0 || o > 255) ||
    prefix < 0 ||
    prefix > 32
  ) {
    return null;
  }

  const ipInt =
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | wildcardInt) >>> 0;
  const toIp = (n: number) =>
    [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");

  const total = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? total : Math.max(0, total - 2);

  return {
    network: toIp(netInt),
    broadcast: toIp(bcastInt),
    mask: toIp(maskInt),
    wildcard: toIp(wildcardInt),
    firstHost: prefix >= 31 ? toIp(netInt) : toIp((netInt + 1) >>> 0),
    lastHost: prefix >= 31 ? toIp(bcastInt) : toIp((bcastInt - 1) >>> 0),
    usable,
  };
}

export default function CommunityHubClient({
  initialQuestions,
}: {
  initialQuestions: CommunityQuestionItem[];
}) {
  // Subnet Calculator state
  const [ipInput, setIpInput] = useState("192.168.10.25");
  const [prefixInput, setPrefixInput] = useState(26);
  const cidrResult = useMemo(
    () => calcCidr(ipInput, prefixInput),
    [ipInput, prefixInput]
  );

  // Community Q&A state
  const [questions, setQuestions] =
    useState<CommunityQuestionItem[]>(initialQuestions);
  const [authorName, setAuthorName] = useState("");
  const [category, setCategory] = useState("شبكات");
  const [language, setLanguage] = useState("Networking");
  const [titleAr, setTitleAr] = useState("");
  const [bodyAr, setBodyAr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim() || !bodyAr.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || "طالب بالمنصة",
          category,
          language,
          titleAr,
          bodyAr,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.question) {
          setQuestions((prev) => [data.question, ...prev]);
          setTitleAr("");
          setBodyAr("");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (id: number) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, upvotes: q.upvotes + 1 } : q))
    );
    await fetch("/api/community", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  };

  return (
    <div className="space-y-12">
      {/* Live IPv4 Subnetting & CIDR Lab */}
      <section className="rounded-3xl border border-cyan-500/25 bg-[#091225] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300 mb-2">
              <Calculator className="h-3.5 w-3.5" />
              <span>أداة هندسة الشبكات التفاعلية</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">
              حاسبة تقسيم الشبكات (IPv4 Subnetting & CIDR Lab)
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              أدخل أي عنوان IP وقناع CIDR لحساب عنوان الشبكة و Wildcard Mask
              والأجهزة المتاحة فوراً.
            </p>
          </div>
          <Network className="h-10 w-10 text-cyan-400/70 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end" dir="ltr">
          <div className="md:col-span-6">
            <label className="block text-xs font-mono text-slate-400 mb-1.5">
              IPv4 Address
            </label>
            <input
              type="text"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block text-xs font-mono text-slate-400 mb-1.5">
              CIDR Prefix: /{prefixInput}
            </label>
            <input
              type="range"
              min={8}
              max={30}
              value={prefixInput}
              onChange={(e) => setPrefixInput(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        {cidrResult ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "عنوان الشبكة", val: cidrResult.network },
              { label: "قناع الشبكة", val: cidrResult.mask },
              { label: "عنوان البث", val: cidrResult.broadcast },
              { label: "Wildcard Mask", val: cidrResult.wildcard },
              {
                label: "نطاق الأجهزة",
                val: `${cidrResult.firstHost} - ${cidrResult.lastHost}`,
              },
              {
                label: "الأجهزة المتاحة",
                val: cidrResult.usable.toLocaleString("en-US"),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-800 bg-[#050A15] p-3.5"
              >
                <p className="text-[11px] text-slate-400 mb-1">{item.label}</p>
                <p
                  dir="ltr"
                  className="font-mono text-xs sm:text-sm font-bold text-cyan-300 break-all"
                >
                  {item.val}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-rose-400">يرجى إدخال عنوان IPv4 صحيح مثل 192.168.1.0</p>
        )}
      </section>

      {/* Community Q&A + Ask Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Post Question Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl border border-slate-800 bg-[#0A1224] p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            <h2 className="text-xl font-extrabold text-white">
              اسأل المجتمع واحصل على إجابة AI فورية
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              اسمك
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="مثال: كريم مهندس الشبكات"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                التصنيف
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white"
              >
                <option value="شبكات">شبكات</option>
                <option value="برمجة">برمجة</option>
                <option value="ذكاء اصطناعي">ذكاء اصطناعي</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                اللغة / التخصص
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white"
              >
                <option value="Networking">Networking</option>
                <option value="Python">Python</option>
                <option value="JavaScript">JavaScript / TS</option>
                <option value="C++">C++</option>
                <option value="Rust">Rust</option>
                <option value="Go">Go</option>
                <option value="Java">Java</option>
                <option value="C#">C#</option>
                <option value="SQL">SQL</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              عنوان السؤال
            </label>
            <input
              type="text"
              required
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: ما الفرق بين OSPF و BGP؟"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              التفاصيل
            </label>
            <textarea
              rows={4}
              required
              value={bodyAr}
              onChange={(e) => setBodyAr(e.target.value)}
              placeholder="اكتب سؤالك بالتفصيل وسيقوم المعلم الذكي بالرد فوراً وحفظه في المنصة..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-cyan-500 to-indigo-600 py-3 text-sm font-bold text-white hover:brightness-110 disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? "جاري توليد إجابة AI..." : "انشر السؤال"}</span>
          </button>
        </form>

        {/* Questions List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xl font-extrabold text-white">
              نقاشات المجتمع ({questions.length})
            </h2>
          </div>

          {questions.map((q) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-800 bg-[#0A1224] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-200">{q.authorName}</span>
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-indigo-300 font-semibold">
                    {q.category} • {q.language}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpvote(q.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-bold text-cyan-300 hover:border-cyan-400 cursor-pointer"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{q.upvotes}</span>
                </button>
              </div>

              <h3 className="text-base font-bold text-white">{q.titleAr}</h3>
              <p className="text-sm text-slate-300">{q.bodyAr}</p>

              <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/25 p-4 text-sm leading-relaxed text-cyan-100 whitespace-pre-line">
                {q.aiAnswerAr}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
