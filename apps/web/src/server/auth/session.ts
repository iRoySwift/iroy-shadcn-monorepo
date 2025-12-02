import { getServerSession } from "next-auth";
import auth from "@/auth";
import { sql } from "drizzle-orm";
import { db } from "../db/client";
import { adminUsers, adminSessions } from "../db/schema";

export type SessionAdmin = {
  id: string;
  name?: string | null;
  email?: string | null;
  roleId?: string;
  roleKey?: string;
  roleName?: string;
  roleIsSystem?: boolean;
  status?: "active" | "disabled";
} | null;

export async function getCurrentAdminUser(): Promise<SessionAdmin> {
  const session = await getServerSession(auth);
  const user = (session as { user?: SessionAdmin })?.user;
  return user ?? null;
}

const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export async function ensureDbSession(userId: string, existingToken?: string) {
  const sessionToken = existingToken ?? crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_MS);
  await db
    .insert(adminSessions)
    .values({
      userId,
      sessionToken,
      expiresAt,
    })
    .onConflictDoUpdate({
      target: adminSessions.sessionToken,
      set: { expiresAt },
    });
  return { sessionToken, expiresAt };
}

export async function hasAnyAdmin() {
  try {
    const [row] = await db
      .select({ count: sql<number>`count(*)` })
      .from(adminUsers)
      .limit(1);
    return Boolean(Number(row?.count ?? 0));
  } catch (error) {
    console.error("hasAnyAdmin failed (likely missing table)", error);
    return false;
  }
}
