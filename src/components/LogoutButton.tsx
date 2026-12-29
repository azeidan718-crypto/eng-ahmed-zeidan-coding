"use client";

export default function LogoutButton() {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.reload();
      }}
      className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:text-white"
    >
      تسجيل الخروج
    </button>
  );
}
