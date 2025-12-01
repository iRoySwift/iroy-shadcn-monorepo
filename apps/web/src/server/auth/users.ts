import { asc, eq } from "drizzle-orm";
import { db } from "../db/client";
import { adminRoles, adminUsers } from "../db/schema";
import { hashPassword } from "./password";
import {
  AdminRoleDTO,
  ensureDefaultRoles,
  getRoleById,
  getRoleByKey,
} from "./roles";

export type AdminStatus = (typeof adminUsers.$inferSelect)["status"];

export type AdminDTO = {
  id: string;
  email: string;
  name: string;
  dept?: string | null;
  mobile?: string | null;
  roleId: string;
  roleKey: string;
  roleName: string;
  roleIsSystem: boolean;
  status: AdminStatus;
  createdAt: string;
  updatedAt: string;
};

type JoinedAdminRow = {
  admin: typeof adminUsers.$inferSelect;
  role: typeof adminRoles.$inferSelect | null;
};

export type AdminWithPassword = AdminDTO & { passwordHash: string };

export const serializeAdmin = (row: JoinedAdminRow): AdminDTO => ({
  id: row.admin.id,
  email: row.admin.email,
  name: row.admin.name,
  dept: row.admin.dept,
  mobile: row.admin.mobile,
  roleId: row.admin.roleId,
  roleKey: row.role?.key ?? "",
  roleName: row.role?.name ?? "未分配角色",
  roleIsSystem: Boolean(row.role?.isSystem),
  status: row.admin.status,
  createdAt: row.admin.createdAt.toISOString(),
  updatedAt: row.admin.updatedAt.toISOString(),
});

async function resolveRoleForUser(input?: {
  roleId?: string | null;
  roleKey?: string | null;
}): Promise<AdminRoleDTO> {
  const defaults = await ensureDefaultRoles();
  if (input?.roleId) {
    const role = await getRoleById(input.roleId);
    if (!role) throw new Error("角色不存在");
    return role;
  }
  if (input?.roleKey) {
    const role = await getRoleByKey(input.roleKey);
    if (!role) throw new Error("角色不存在");
    return role;
  }
  if (defaults.defaultRole) return defaults.defaultRole;
  if (defaults.systemRole) return defaults.systemRole;
  throw new Error("未找到可用角色");
}

const withRoleJoin = () =>
  db
    .select({
      admin: adminUsers,
      role: adminRoles,
    })
    .from(adminUsers)
    .leftJoin(adminRoles, eq(adminUsers.roleId, adminRoles.id));

export async function listAdmins() {
  const rows = await withRoleJoin().orderBy(asc(adminUsers.createdAt));
  return rows.map(serializeAdmin);
}

export async function createAdminUser(input: {
  email: string;
  password: string;
  name: string;
  dept?: string;
  mobile?: string;
  roleId?: string;
  roleKey?: string;
  status?: AdminStatus;
}) {
  const role = await resolveRoleForUser({
    roleId: input.roleId,
    roleKey: input.roleKey,
  });
  const passwordHash = await hashPassword(input.password);
  const [row] = await db
    .insert(adminUsers)
    .values({
      email: input.email,
      passwordHash,
      name: input.name,
      dept: input.dept,
      mobile: input.mobile,
      roleId: role.id,
      status: input.status ?? "active",
    })
    .returning();
  if (!row) {
    throw new Error("Failed to create admin user");
  }
  const created = await getAdminById(row.id);
  if (!created) {
    throw new Error("创建管理员失败");
  }
  return created;
}

export async function updateAdminUser(
  id: string,
  input: {
    name?: string;
    dept?: string | null;
    mobile?: string | null;
    roleId?: string;
    status?: AdminStatus;
    password?: string;
  }
) {
  const changes: Partial<typeof adminUsers.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (input.roleId) {
    const role = await getRoleById(input.roleId);
    if (!role) {
      throw new Error("角色不存在");
    }
    changes.roleId = role.id;
  }

  if (input.name !== undefined) changes.name = input.name;
  if (input.dept !== undefined) changes.dept = input.dept;
  if (input.mobile !== undefined) changes.mobile = input.mobile;
  if (input.status !== undefined) changes.status = input.status;

  if (input.password) {
    changes.passwordHash = await hashPassword(input.password);
  }
  const [row] = await db
    .update(adminUsers)
    .set(changes)
    .where(eq(adminUsers.id, id))
    .returning();
  return row ? await getAdminById(row.id) : null;
}

export async function deleteAdminUser(id: string) {
  const [row] = await db
    .delete(adminUsers)
    .where(eq(adminUsers.id, id))
    .returning();
  if (!row) return null;
  return getAdminById(row.id);
}

export async function getAdminByEmail(
  email: string
): Promise<AdminWithPassword | null> {
  if (!email) return null;
  const [row] = await withRoleJoin()
    .where(eq(adminUsers.email, email))
    .limit(1);
  return row
    ? { ...serializeAdmin(row), passwordHash: row.admin.passwordHash }
    : null;
}

export async function getAdminById(
  id: string
): Promise<AdminWithPassword | null> {
  if (!id) return null;
  const [row] = await withRoleJoin().where(eq(adminUsers.id, id)).limit(1);
  return row
    ? { ...serializeAdmin(row), passwordHash: row.admin.passwordHash }
    : null;
}
