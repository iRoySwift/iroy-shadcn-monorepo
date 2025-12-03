import { asc, eq, inArray, sql } from "drizzle-orm";

import { db } from "../db/client";
import { adminConfigs } from "../db/schema";
import { unstable_cache } from "next/cache";

export type AdminConfigDTO = {
  id: string;
  name: string;
  keyName: string;
  keyValue: string;
  isSystem: boolean;
  remark?: string | null;
  createdAt: string;
  updatedAt: string;
};

const serializeConfig = (
  row?: typeof adminConfigs.$inferSelect | null
): AdminConfigDTO | null =>
  row
    ? {
        id: row.id,
        name: row.name,
        keyName: row.key,
        keyValue: row.value,
        isSystem: row.isSystem,
        remark: row.remark,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      }
    : null;

export async function ensureConfigTable() {
  try {
    await db
      .select({ count: sql<number>`count(${adminConfigs.id})` })
      .from(adminConfigs);
  } catch (error) {
    console.error(
      "admin_configs table missing. Run `pnpm --filter @iroy/web db:push`.",
      error
    );
    throw new Error(
      "admin_configs 表不存在，请运行数据库迁移：pnpm --filter @iroy/web db:push"
    );
  }
}

const listConfigsInternal = async () => {
  await ensureConfigTable();
  const rows = await db
    .select()
    .from(adminConfigs)
    .orderBy(asc(adminConfigs.createdAt));
  return rows
    .map(row => serializeConfig(row))
    .filter(Boolean) as AdminConfigDTO[];
};

// 在 listConfigs 上使用 Next 的 unstable_cache，把配置列表缓存 30 秒，并加上 admin-configs 标签。这样页面请求不再每次都查数据库，加载时间明显缩短。
const listConfigsCached = unstable_cache(
  () => listConfigsInternal(),
  ["admin-configs"],
  {
    revalidate: 30,
    tags: ["admin-configs"],
  }
);
export async function listConfigs(options?: { skipCache?: boolean }) {
  if (options?.skipCache) return listConfigsInternal();
  return listConfigsCached();
}

export async function getConfigById(id?: string | null) {
  if (!id) return null;
  const [row] = await db
    .select()
    .from(adminConfigs)
    .where(eq(adminConfigs.id, id))
    .limit(1);
  return serializeConfig(row);
}

export async function getConfigByKey(key?: string | null) {
  const normalized = key?.trim();
  if (!normalized) return null;
  const [row] = await db
    .select()
    .from(adminConfigs)
    .where(eq(adminConfigs.key, normalized))
    .limit(1);
  return serializeConfig(row);
}

export async function createConfig(input: {
  name: string;
  keyName: string;
  keyValue: string;
  isSystem?: boolean;
  remark?: string | null;
}) {
  await ensureConfigTable();
  const name = input.name.trim();
  const keyName = input.keyName.trim();
  const keyValueRaw = input.keyValue;
  if (!name || !keyName || keyValueRaw === undefined || keyValueRaw === null) {
    throw new Error("参数名称、键名、键值均为必填");
  }
  const keyValue = keyValueRaw.toString().trim();
  if (!keyValue) {
    throw new Error("参数键值不能为空");
  }

  const existing = await getConfigByKey(keyName);
  if (existing) {
    throw new Error("参数键名已存在");
  }

  const [row] = await db
    .insert(adminConfigs)
    .values({
      name,
      key: keyName,
      value: keyValue,
      isSystem: Boolean(input.isSystem),
      remark: input.remark?.trim() || null,
    })
    .returning();
  const config = serializeConfig(row);
  if (!config) throw new Error("新增参数失败");
  return config;
}

export async function updateConfig(
  id: string,
  input: Partial<{
    name: string;
    keyName: string;
    keyValue: string;
    isSystem: boolean;
    remark: string | null;
  }>
) {
  await ensureConfigTable();
  const current = await getConfigById(id);
  if (!current) {
    throw new Error("参数不存在");
  }

  const payload: Partial<typeof adminConfigs.$inferInsert> = {};
  if (input.name !== undefined) {
    const name = input.name.trim();
    if (!name) {
      throw new Error("参数名称不能为空");
    }
    payload.name = name;
  }
  if (input.keyName !== undefined) {
    const keyName = input.keyName.trim();
    if (!keyName) {
      throw new Error("参数键名不能为空");
    }
    if (keyName !== current.keyName) {
      const duplicate = await getConfigByKey(keyName);
      if (duplicate && duplicate.id !== id) {
        throw new Error("参数键名已存在");
      }
    }
    payload.key = keyName;
  }
  if (input.keyValue !== undefined) {
    const value =
      input.keyValue === null ? "" : input.keyValue.toString().trim();
    if (!value) {
      throw new Error("参数键值不能为空");
    }
    payload.value = value;
  }
  if (input.isSystem !== undefined) payload.isSystem = Boolean(input.isSystem);
  if (input.remark !== undefined) {
    payload.remark = input.remark ? input.remark.trim() : null;
  }
  payload.updatedAt = new Date();

  const [row] = await db
    .update(adminConfigs)
    .set(payload)
    .where(eq(adminConfigs.id, id))
    .returning();
  return serializeConfig(row);
}

export async function bulkUpdateConfigValue(ids: string[], value: string) {
  if (!ids.length) return [];
  await ensureConfigTable();
  const nextValue = value.trim();
  if (!nextValue) throw new Error("参数键值不能为空");
  const rows = await db
    .update(adminConfigs)
    .set({ value: nextValue, updatedAt: new Date() })
    .where(inArray(adminConfigs.id, ids))
    .returning();
  return rows
    .map(row => serializeConfig(row))
    .filter(Boolean) as AdminConfigDTO[];
}

export async function deleteConfig(id: string) {
  await ensureConfigTable();
  const existing = await getConfigById(id);
  if (!existing) return null;
  if (existing.isSystem) {
    throw new Error("系统内置参数不可删除");
  }
  const [row] = await db
    .delete(adminConfigs)
    .where(eq(adminConfigs.id, id))
    .returning();
  return serializeConfig(row);
}
