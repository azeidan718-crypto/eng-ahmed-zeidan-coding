import { db, users } from "@/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim().slice(0, 80);
  const email = String(body?.email ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(body?.password ?? "");
  if (!name || !email.includes("@") || password.length < 8) {
    return Response.json({ error: "تأكد من الاسم والبريد وكلمة مرور من 8 أحرف على الأقل" }, { status: 400 });
  }
  const [user] = await db
    .insert(users)
    .values({ name, email, passwordHash: hashPassword(password) })
    .onConflictDoNothing()
    .returning({ id: users.id });
  if (!user) return Response.json({ error: "هذا البريد مسجّل مسبقاً" }, { status: 409 });
  await setSessionCookie(user.id);
  return Response.json({ ok: true });
}
