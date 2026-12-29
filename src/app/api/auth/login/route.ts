import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return Response.json({ error: "البريد أو كلمة المرور غير صحيحة" }, { status: 401 });
  }
  await setSessionCookie(user.id);
  return Response.json({ ok: true });
}
