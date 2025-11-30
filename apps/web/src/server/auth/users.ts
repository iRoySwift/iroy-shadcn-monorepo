import { asc, eq } from "drizzle-orm";
import { db } from "../db/client";
import { adminUsers } from "../db/schema";
import { hashPassword } from "./password";

export type AdminRole = (typeof adminUsers.$inferSelect)["role"];
export type AdminStatus = (typeof adminUsers.$inferSelect)["status"];

export type AdminDTO = {
  id: string;
  email: string;
  name: string;
  dept?: string | null;
  mobile?: string | null;
  role: AdminRole;
  status: AdminStatus;
  createdAt: string;
  updatedAt: string;
};

export const serializeAdmin = (
  user: typeof adminUsers.$inferSelect
): AdminDTO => ({
  id: user.id,
  email: user.email,
  name: user.name,
  dept: user.dept,
  mobile: user.mobile,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString(),
});

export async function listAdmins() {
  const rows = await db
    .select()
    .from(adminUsers)
    .orderBy(asc(adminUsers.createdAt));
  return rows.map(serializeAdmin);
}

export async function createAdminUser(input: {
  email: string;
  password: string;
  name: string;
  dept?: string;
  mobile?: string;
  role?: AdminRole;
  status?: AdminStatus;
}) {
  const passwordHash = await hashPassword(input.password);
  const [row] = await db
    .insert(adminUsers)
    .values({
      email: input.email,
      passwordHash,
      name: input.name,
      dept: input.dept,
      mobile: input.mobile,
      role: input.role ?? "admin",
      status: input.status ?? "active",
    })
    .returning();
  if (!row) {
    throw new Error("Failed to create admin user");
  }
  return serializeAdmin(row);
}

export async function updateAdminUser(
  id: string,
  input: {
    name?: string;
    dept?: string | null;
    mobile?: string | null;
    role?: AdminRole;
    status?: AdminStatus;
    password?: string;
  }
) {
  const changes: Partial<typeof adminUsers.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (input.name !== undefined) changes.name = input.name;
  if (input.dept !== undefined) changes.dept = input.dept;
  if (input.mobile !== undefined) changes.mobile = input.mobile;
  if (input.role !== undefined) changes.role = input.role;
  if (input.status !== undefined) changes.status = input.status;

  if (input.password) {
    changes.passwordHash = await hashPassword(input.password);
  }
  const [row] = await db
    .update(adminUsers)
    .set(changes)
    .where(eq(adminUsers.id, id))
    .returning();
  return row ? serializeAdmin(row) : null;
}

export async function deleteAdminUser(id: string) {
  const [row] = await db
    .delete(adminUsers)
    .where(eq(adminUsers.id, id))
    .returning();
  return row ? serializeAdmin(row) : null;
}

export async function getAdminByEmail(email: string) {
  if (!email) return null;
  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);
  return user ?? null;
}

export async function getAdminById(id: string) {
  if (!id) return null;
  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.id, id))
    .limit(1);
  return user ?? null;
}
