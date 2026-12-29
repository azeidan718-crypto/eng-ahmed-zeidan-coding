import React from "react";
import Link from "next/link";
import { Network, Cpu, ShieldCheck, Terminal } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#040811] mt-20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white">
                <Network className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold text-white">
                نِت‌كود <span className="text-cyan-400">AI</span>
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              أكاديمية عربية متخصصة تجمع كل مسارات شبكات الحاسب والأمن السيبراني مع
              كورسات وفيديوهات برمجية يشرحها الذكاء الاصطناعي خطوة بخطوة في جميع
              لغات البرمجة.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              مسارات الشبكات
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/courses/osi-tcp-ip-mastery" className="hover:text-cyan-300">
                  أساسيات OSI و TCP/IP
                </Link>
              </li>
              <li>
                <Link href="/courses/ccna-routing-switching" className="hover:text-cyan-300">
                  هندسة Cisco CCNA و OSPF
                </Link>
              </li>
              <li>
                <Link href="/courses/network-security-firewall-vpn" className="hover:text-cyan-300">
                  أمن الشبكات و Firewalls و AI IDS
                </Link>
              </li>
              <li>
                <Link href="/courses/cloud-sdn-wireless-5g" className="hover:text-cyan-300">
                  السحابة و SDN و 5G
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-400" />
              البرمجة و AI بكل اللغات
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/ai-languages" className="hover:text-cyan-300">
                  مختبر AI في 8+ لغات برمجة
                </Link>
              </li>
              <li>
                <Link href="/courses/python-deep-learning-llm" className="hover:text-cyan-300">
                  Python & PyTorch & LLMs
                </Link>
              </li>
              <li>
                <Link href="/courses/rust-ai-async-networking" className="hover:text-cyan-300">
                  Rust & C++ & Go للذكاء الاصطناعي
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-cyan-300 flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5" />
                  حاسبة Subnetting والمجتمع
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} نِت‌كود AI — منصة الشبكات والبرمجة والذكاء الاصطناعي.</p>
          <p>مصممة بالكامل بالذكاء الاصطناعي مع قواعد بيانات PostgreSQL تفاعلية.</p>
        </div>
      </div>
    </footer>
  );
}
