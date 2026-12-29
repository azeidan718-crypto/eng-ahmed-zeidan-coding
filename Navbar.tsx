"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Network,
  Cpu,
  BookOpen,
  MessageSquare,
  User,
  Menu,
  X,
  Sparkles,
} from "lucide-react";

interface NavUser {
  id: number;
  name: string;
  email: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<NavUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, [pathname]);

  const navItems = [
    { href: "/", label: "الرئيسية", icon: Sparkles },
    { href: "/courses", label: "كورسات الشبكات والبرمجة", icon: BookOpen },
    { href: "/ai-languages", label: "الذكاء الاصطناعي بكل اللغات", icon: Cpu },
    { href: "/community", label: "مختبر الشبكات والمجتمع", icon: MessageSquare },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-cyan-500/15 bg-[#060B16]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-white">
                نِت‌كود <span className="text-cyan-400">AI</span>
              </span>
              <span className="hidden sm:inline-block rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                فيديوهات يشرحها الذكاء الاصطناعي
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              الشبكات • البرمجة • AI في كل اللغات
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-cyan-500/15 text-cyan-300 border border-cyan-400/25"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-slate-900/90 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/15 transition"
          >
            <User className="h-4 w-4 text-cyan-400" />
            <span>{user ? user.name : "حسابي وتقدمي"}</span>
          </Link>

          <button
            type="button"
            aria-label="القائمة"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#091022] px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
              >
                <Icon className="h-4 w-4 text-cyan-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
