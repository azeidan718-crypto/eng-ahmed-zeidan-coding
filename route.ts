import { NextRequest } from "next/server";
import { db, users } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  await ensureSeeded();
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!email || !password) {
      return Response.json(
        { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور." },
        { status: 400 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return Response.json(
        { error: "بيانات الدخول غير صحيحة." },
        { status: 401 }
      );
    }

    await setSessionCookie(user.id);
    return Response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch {
    return Response.json({ error: "تعذر تسجيل الدخول" }, { status: 500 });
  }
}
