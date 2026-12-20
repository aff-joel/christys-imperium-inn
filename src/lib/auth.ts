import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import type { UserRole } from "@prisma/client";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type AdminSession,
} from "@/lib/session";

export { SESSION_COOKIE_NAME, signSessionToken, verifySessionToken };
export type { AdminSession };

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAdmin(
  allowedRoles: UserRole[] = ["ADMIN", "STAFF"]
): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session || !allowedRoles.includes(session.role)) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
