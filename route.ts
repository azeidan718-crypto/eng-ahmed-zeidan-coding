import { NextRequest } from "next/server";
import { db, users } from "@/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!name || !email || password.length < 6) {
      return Response.json(
        { error: "يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور من 6 أحرف على الأقل." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return Response.json(
        { error: "هذا البريد الإلكتروني مسجل مسبقاً." },
        { status: 409 }
      );
    }

    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: hashPassword(password),
        role: "student",
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    await setSessionCookie(created.id);
    return Response.json({ user: created }, { status: 201 });
  } catch {
    return Response.json({ error: "تعذر إنشاء الحساب" }, { status: 500 });
  }
}
