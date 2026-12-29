"use client";

import React, { useState } from "react";

export default function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      if (res.ok) return window.location.reload();
      const data = await res.json().catch(() => ({}));
      setError(data.error || "تعذر تنفيذ الطلب");
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setBusy(false);
    }
  };

  const input = "w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none";

  return (
    <form onSubmit={submit} className="max-w-md space-y-3 rounded-2xl border border-slate-800 bg-[#0A1326] p-6">
      {mode === "register" && <input name="name" required placeholder="الاسم" className={input} />}
      <input name="email" type="email" required placeholder="البريد الإلكتروني" className={input} />
      <input name="password" type="password" required minLength={8} placeholder="كلمة المرور (8 أحرف على الأقل)" className={input} />
      {error && <p className="text-xs text-rose-300">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-40">
        {mode === "login" ? "تسجيل الدخول" : "إنشاء الحساب"}
      </button>
      <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} className="text-xs text-cyan-400 underline">
        {mode === "login" ? "ليس لديك حساب؟ أنشئ واحداً" : "لديك حساب؟ سجّل الدخول"}
      </button>
    </form>
  );
}
