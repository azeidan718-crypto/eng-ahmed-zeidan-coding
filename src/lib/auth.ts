import crypto from "crypto";
import { cookies } from "next/headers";
import { db, users } from "@/db";
import { eq } from "drizzle-orm";

const SESSION_COOKIE = "netcode_session";
const GUEST_COOKIE = "netcode_guest";

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET is required");
  }
  return "netcode-ai-local-dev-secret";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signUserToken(userId: number): string {
  const payload = `${userId}.${Date.now()}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyUserToken(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userIdStr, ts, sig] = parts;
  const payload = `${userIdStr}.${ts}`;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  if (sig.length !== expected.length) return null;
  const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!ok) return null;
  const id = Number(userIdStr);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const userId = verifyUserToken(token);
  if (!userId) return null;

  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user ?? null;
}

export async function setSessionCookie(userId: number) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signUserToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionKey(): Promise<string> {
  const user = await getSessionUser();
  if (user) return `user:${user.id}`;
  const cookieStore = await cookies();
  let guest = cookieStore.get(GUEST_COOKIE)?.value;
  if (!guest) {
    guest = `guest_${crypto.randomBytes(8).toString("hex")}`;
  }
  return guest;
}

export { GUEST_COOKIE };
