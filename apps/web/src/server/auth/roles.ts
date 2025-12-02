import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "../db/client";
import { adminRoles, adminUsers } from "../db/schema";

export type AdminRoleStatus = (typeof adminRoles.$inferSelect)["status"];

export type AdminRoleDTO = {
  id: string;
  name: string;
  key: string;
  scope?: string | null;
  order: number;
  status: AdminRoleStatus;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
};

const serializeRole = (
  role?: typeof adminRoles.$inferSelect | null
): AdminRoleDTO | null =>
  role
    ? {
        id: role.id,
        name: role.name,
        key: role.key,
        scope: role.scope,
        order: role.order ?? 0,
        status: role.status,
        isSystem: role.isSystem,
        createdAt: role.createdAt.toISOString(),
        updatedAt: role.updatedAt.toISOString(),
      }
    : null;

export async function ensureDefaultRoles() {
  let existing;
  try {
    existing = await db
      .select()
      .from(adminRoles)
      .where(inArray(adminRoles.key, ["system_admin", "admin", "user"]));
  } catch (error) {
    console.error(
      "admin_roles table missing. Run `pnpm --filter @iroy/web db:push`.",
      error
    );
    throw new Error(
      "admin_roles 表不存在，请运行数据库迁移：pnpm --filter @iroy/web db:push"
    );
  }

  let systemRole = existing.find(role => role.key === "system_admin") ?? null;
  let adminRole = existing.find(role => role.key === "admin") ?? null;
  let userRole = existing.find(role => role.key === "user") ?? null;

  if (!systemRole) {
    const [row] = await db
      .insert(adminRoles)
      .values({
        name: "系统管理员",
        key: "system_admin",
        scope: "全部数据",
        order: 1,
        status: "active",
        isSystem: true,
      })
      .onConflictDoNothing({ target: adminRoles.key })
      .returning();
    systemRole = row ?? systemRole;
  }

  if (!adminRole) {
    const [row] = await db
      .insert(adminRoles)
      .values({
        name: "普通管理员",
        key: "admin",
        scope: "本部门",
        order: 2,
        status: "active",
        isSystem: false,
      })
      .onConflictDoNothing({ target: adminRoles.key })
      .returning();
    adminRole = row ?? adminRole;
  }

  if (!userRole) {
    const [row] = await db
      .insert(adminRoles)
      .values({
        name: "普通用户",
        key: "user",
        scope: "本人",
        order: 3,
        status: "active",
        isSystem: false,
      })
      .onConflictDoNothing({ target: adminRoles.key })
      .returning();
    userRole = row ?? userRole;
  }

  return {
    systemRole: serializeRole(systemRole),
    defaultRole: serializeRole(adminRole ?? systemRole ?? userRole),
  };
}

export async function countRoleUsage(roleId: string) {
  const [row] = await db
    .select({ count: sql<number>`count(${adminUsers.id})` })
    .from(adminUsers)
    .where(eq(adminUsers.roleId, roleId));
  return Number(row?.count ?? 0);
}

export async function listRoles(options?: { onlyActive?: boolean }) {
  await ensureDefaultRoles();
  const baseQuery = db
    .select()
    .from(adminRoles)
    .orderBy(asc(adminRoles.order), asc(adminRoles.createdAt));

  const rows = await (options?.onlyActive
    ? baseQuery.where(and(eq(adminRoles.status, "active")))
    : baseQuery);
  return rows.map(role => serializeRole(role)!) as AdminRoleDTO[];
}

export async function getRoleById(id?: string | null) {
  if (!id) return null;
  const [row] = await db
    .select()
    .from(adminRoles)
    .where(eq(adminRoles.id, id))
    .limit(1);
  return serializeRole(row);
}

export async function getRoleByKey(key?: string | null) {
  if (!key) return null;
  const [row] = await db
    .select()
    .from(adminRoles)
    .where(eq(adminRoles.key, key))
    .limit(1);
  return serializeRole(row);
}

export async function createRole(input: {
  name: string;
  key: string;
  scope?: string | null;
  order?: number;
  status?: AdminRoleStatus;
  isSystem?: boolean;
}) {
  const [row] = await db
    .insert(adminRoles)
    .values({
      name: input.name,
      key: input.key,
      scope: input.scope,
      order: input.order ?? 1,
      status: input.status ?? "active",
      isSystem: input.isSystem ?? false,
    })
    .returning();
  return serializeRole(row);
}

export async function updateRole(
  id: string,
  input: Partial<{
    name: string;
    key: string;
    scope: string | null;
    order: number;
    status: AdminRoleStatus;
    isSystem: boolean;
  }>
) {
  const [row] = await db
    .update(adminRoles)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(eq(adminRoles.id, id))
    .returning();
  return serializeRole(row);
}

export async function deleteRole(id: string) {
  const [withCount] = await db
    .select({
      role: adminRoles,
      userCount: sql<number>`count(${adminUsers.id})`,
    })
    .from(adminRoles)
    .leftJoin(adminUsers, eq(adminUsers.roleId, adminRoles.id))
    .where(eq(adminRoles.id, id))
    .groupBy(adminRoles.id);

  if (!withCount?.role) return null;
  if (withCount.role.isSystem) {
    throw new Error("系统内置角色不可删除");
  }
  if (Number(withCount.userCount ?? 0) > 0) {
    throw new Error("该角色已分配给用户，无法删除");
  }

  const [row] = await db
    .delete(adminRoles)
    .where(eq(adminRoles.id, id))
    .returning();
  return serializeRole(row);
}
