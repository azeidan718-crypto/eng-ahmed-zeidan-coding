import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cairo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "نِت‌كود AI | أكاديمية الشبكات والبرمجة بشرح الذكاء الاصطناعي",
  description:
    "منصة عربية متكاملة لتعلم كل مجالات الشبكات والبرمجة بفيديوهات تفاعلية يشرحها الذكاء الاصطناعي، بما في ذلك شرح الذكاء الاصطناعي في جميع لغات البرمجة.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#060B16] text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
