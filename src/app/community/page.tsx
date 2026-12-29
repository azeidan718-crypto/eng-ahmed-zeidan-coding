import { desc } from "drizzle-orm";
import { db, communityQuestions } from "@/db";
import { ensureSeeded } from "@/db/seed";
import PageShell from "@/components/PageShell";
import CommunityHubClient from "@/components/CommunityHubClient";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  await ensureSeeded();
  const questions = await db.select().from(communityQuestions).orderBy(desc(communityQuestions.createdAt)).limit(50);
  return (
    <PageShell title="مختبر الشبكات والمجتمع">
      <CommunityHubClient initialQuestions={questions} />
    </PageShell>
  );
}
