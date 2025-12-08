import { asc, eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { adminDict } from "../db/schema";

export type AdminDictionary = typeof adminDict.$inferSelect;
export type AdminDictionaryStatus = (typeof adminDict.$inferSelect)["status"];

export type AdminDictTypeDTO = {
  type: string;
  label?: string | null;
  status: AdminDictionaryStatus;
  count: number;
  createdAt: string;
};

export async function ensureDefaultDictionaries() {
  try {
    await db
      .select({ count: sql<number>`count(${adminDict.id})` })
      .from(adminDict);
  } catch (error) {
    console.error(
      "admin_dictionaries table missing. Run `pnpm --filter @iroy/web db:push`.",
      error
    );
    throw new Error(
      "admin_dictionaries 表不存在，请运行数据库迁移：pnpm --filter @iroy/web db:push"
    );
  }

  // migrate legacy type name
  await db
    .update(adminDict)
    .set({ type: "sys_menu_visible" })
    .where(eq(adminDict.type, "menu_visible"))
    .catch(() => {
      /* ignore if table missing */
    });

  const seeds: {
    type: string;
    code: string;
    label: string;
    order?: number;
  }[] = [
    { type: "sys_menu_visible", code: "true", label: "是", order: 1 },
    { type: "sys_menu_visible", code: "false", label: "否", order: 2 },
    { type: "sys_notice_status", code: "draft", label: "草稿", order: 1 },
    { type: "sys_notice_status", code: "published", label: "已发布", order: 2 },
    { type: "sys_notice_type", code: "notice", label: "公告", order: 1 },
    { type: "sys_notice_type", code: "alert", label: "通知", order: 2 },
    { type: "sys_oper_status", code: "success", label: "成功", order: 1 },
    { type: "sys_oper_status", code: "failed", label: "失败", order: 2 },
  ];

  for (const [index, item] of seeds.entries()) {
    await db
      .insert(adminDict)
      .values({
        type: item.type,
        code: item.code,
        label: item.label,
        order: item.order ?? index + 1,
      })
      .onConflictDoNothing({ target: adminDict.unique });
  }
}

export async function listDictionary(type: string) {
  await ensureDefaultDictionaries();
  const rows = await db
    .select()
    .from(adminDict)
    .where(eq(adminDict.type, type))
    .orderBy(asc(adminDict.order), asc(adminDict.createdAt));
  return rows;
}

export async function listDictionaryTypes(): Promise<AdminDictTypeDTO[]> {
  await ensureDefaultDictionaries();
  const typeLabels: Record<string, string> = {
    sys_menu_visible: "菜单状态",
    sys_notice_status: "公告状态",
    sys_notice_type: "公告类型",
    sys_oper_status: "操作状态",
  };
  const rows = await db
    .select()
    .from(adminDict)
    .orderBy(asc(adminDict.type), asc(adminDict.order));

  const grouped = new Map<string, AdminDictTypeDTO>();
  rows.forEach(row => {
    const existing = grouped.get(row.type);
    if (!existing) {
      grouped.set(row.type, {
        type: row.type,
        label: typeLabels[row.type] ?? row.label,
        status: row.status,
        count: 1,
        createdAt: row.createdAt.toISOString(),
      });
    } else {
      existing.count += 1;
      // prefer first label as display name
      if (!existing.label) {
        existing.label = typeLabels[row.type] ?? row.label;
      }
    }
  });
  return Array.from(grouped.values());
}

export async function createDictionaryEntry(input: {
  type: string;
  code: string;
  label: string;
  status?: AdminDictionaryStatus;
  order?: number;
}) {
  await ensureDefaultDictionaries();
  const [row] = await db
    .insert(adminDict)
    .values({
      type: input.type.trim(),
      code: input.code.trim(),
      label: input.label.trim(),
      status: input.status ?? "active",
      order: Number.isFinite(input.order) ? Number(input.order) : 1,
    })
    .onConflictDoNothing({ target: adminDictionaries.unique })
    .returning();
  if (!row) throw new Error("新增字典失败，可能存在重复编码");
  return row;
}

export async function createDictionaryType(input: {
  type: string;
  code: string;
  label: string;
  status?: AdminDictionaryStatus;
  order?: number;
}) {
  return createDictionaryEntry(input);
}

export async function renameDictionaryType(oldType: string, newType: string) {
  await ensureDefaultDictionaries();
  const result = await db
    .update(adminDict)
    .set({ type: newType, updatedAt: new Date() })
    .where(eq(adminDict.type, oldType))
    .returning();
  return result;
}

export async function deleteDictionaryType(type: string) {
  await ensureDefaultDictionaries();
  const result = await db
    .delete(adminDict)
    .where(eq(adminDict.type, type))
    .returning();
  return result;
}

export async function updateDictionaryEntry(
  id: string,
  input: Partial<{
    type: string;
    code: string;
    label: string;
    status: AdminDictionaryStatus;
    order: number;
  }>
) {
  const [row] = await db
    .update(adminDict)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(eq(adminDict.id, id))
    .returning();
  return row;
}

export async function deleteDictionaryEntry(id: string) {
  const [row] = await db
    .delete(adminDict)
    .where(eq(adminDict.id, id))
    .returning();
  return row;
}
