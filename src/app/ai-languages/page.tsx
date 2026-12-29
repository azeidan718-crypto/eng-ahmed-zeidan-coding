import PageShell from "@/components/PageShell";
import AiLanguagesLabClient from "@/components/AiLanguagesLabClient";

export default function AiLanguagesPage() {
  return (
    <PageShell title="الذكاء الاصطناعي بكل لغات البرمجة" subtitle="اختر لغة وشاهد كيف يُبنى بها الذكاء الاصطناعي">
      <AiLanguagesLabClient />
    </PageShell>
  );
}
