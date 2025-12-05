import { asc, eq, inArray, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "../db/client";
import { adminDict, adminNotices } from "../db/schema";
import { listDictionary } from "./dictionaries";

export type NoticeDTO = {
  id: string;
  title: string;
  type: string;
  typeLabel?: string;
  status: string;
  statusLabel?: string;
  content?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
};

const NOTICE_STATUS_TYPE = "sys_notice_status";
const NOTICE_TYPE_TYPE = "sys_notice_type";

// Map DB row into DTO for API responses and UI use.
const serializeNotice = (
  row?: typeof adminNotices.$inferSelect | null,
  statusDict?: typeof adminDict.$inferSelect | null,
  typeDict?: typeof adminDict.$inferSelect | null
): NoticeDTO | null =>
  row
    ? {
        id: row.id,
        title: row.title,
        type: row.type,
        typeLabel: typeDict?.label,
        status: row.status,
        statusLabel: statusDict?.label,
        content: row.content,
        createdBy: row.createdBy,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      }
    : null;

// Ensure the admin_notices table exists and is queryable.
export async function ensureNoticeTable() {
  try {
    await db
      .select({ count: sql<number>`count(${adminNotices.id})` })
      .from(adminNotices)
      .limit(1);
  } catch (error) {
    console.error(
      "admin_notices table missing. Run `pnpm --filter @iroy/web db:push`.",
      error
    );
    throw new Error(
      "admin_notices 表不存在，请运行数据库迁移：pnpm --filter @iroy/web db:push"
    );
  }
}

// Load notice statuses/types from dictionary so UI can render labels.
export async function listNoticeStatuses() {
  const entries = await listDictionary(NOTICE_STATUS_TYPE);
  return entries.map(entry => ({
    code: entry.code,
    label: entry.label,
    status: entry.status,
    id: entry.id,
  }));
}

export async function listNoticeTypes() {
  const entries = await listDictionary(NOTICE_TYPE_TYPE);
  return entries.map(entry => ({
    code: entry.code,
    label: entry.label,
    status: entry.status,
    id: entry.id,
  }));
}

// Return paged notice list; includes status labels when dictionary exists.
export async function listNotices(options?: {
  page?: number;
  pageSize?: number;
}) {
  await ensureNoticeTable();
  const page = Math.max(1, options?.page ?? 1);
  const pageSize = Math.max(1, options?.pageSize ?? 10);

  const statusDict = alias(adminDict, "status_dict");
  const typeDict = alias(adminDict, "type_dict");

  const countQuery = db
    .select({ count: sql<number>`count(${adminNotices.id})` })
    .from(adminNotices);
  const [{ count }] = await countQuery;

  const rows = await db
    .select({
      notice: adminNotices,
      statusDict,
      typeDict,
    })
    .from(adminNotices)
    .leftJoin(statusDict, eq(statusDict.id, adminNotices.statusDictId))
    .leftJoin(typeDict, eq(typeDict.id, adminNotices.typeDictId))
    .orderBy(asc(adminNotices.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const items = rows
    .map(row => serializeNotice(row.notice, row.statusDict, row.typeDict))
    .filter(Boolean) as NoticeDTO[];

  return { items, total: Number(count ?? 0) };
}

// Create a new notice with validation against dictionary status codes.
export async function createNotice(input: {
  title: string;
  type?: string;
  status: string;
  content?: string | null;
  createdBy?: string | null;
}) {
  await ensureNoticeTable();
  const title = input.title.trim();
  if (!title) {
    throw new Error("公告标题不能为空");
  }

  const statusEntries = await listNoticeStatuses();
  const statusEntry = statusEntries.find(
    entry => entry.code === input.status && entry.status === "active"
  );
  if (!statusEntry) {
    throw new Error("无效的公告状态");
  }

  const typeEntries = await listNoticeTypes();
  const typeCode = input.type?.trim() || "notice";
  const typeEntry = typeEntries.find(
    entry => entry.code === typeCode && entry.status === "active"
  );
  if (!typeEntry) {
    throw new Error("无效的公告类型");
  }

  const [row] = await db
    .insert(adminNotices)
    .values({
      title,
      type: typeEntry.code,
      typeDictId: typeEntry.id,
      status: statusEntry.code,
      statusDictId: statusEntry.id,
      content: input.content ?? null,
      createdBy: input.createdBy ?? null,
    })
    .returning();

  const [statusDict] = await db
    .select()
    .from(adminDict)
    .where(eq(adminDict.id, statusEntry.id))
    .limit(1);
  const [typeDict] = await db
    .select()
    .from(adminDict)
    .where(eq(adminDict.id, typeEntry.id))
    .limit(1);
  const notice = serializeNotice(row, statusDict, typeDict);
  if (!notice) throw new Error("新增公告失败");
  return notice;
}

// Update a notice and validate status changes.
export async function updateNotice(
  id: string,
  input: Partial<{
    title: string;
    type: string;
    status: string;
    content: string | null;
  }>
) {
  await ensureNoticeTable();
  const [existingRow] = await db
    .select()
    .from(adminNotices)
    .where(eq(adminNotices.id, id))
    .limit(1);
  if (!existingRow) {
    throw new Error("公告不存在");
  }

  const payload: Partial<typeof adminNotices.$inferInsert> = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) throw new Error("公告标题不能为空");
    payload.title = title;
  }
  if (input.type !== undefined) {
    const type = input.type.trim();
    if (!type) throw new Error("公告类型不能为空");
    const typeEntries = await listNoticeTypes();
    const typeEntry = typeEntries.find(
      entry => entry.code === type && entry.status === "active"
    );
    if (!typeEntry) {
      throw new Error("无效的公告类型");
    }
    payload.type = typeEntry.code;
    payload.typeDictId = typeEntry.id;
  }
  if (input.content !== undefined) {
    payload.content = input.content ?? null;
  }
  if (input.status !== undefined) {
    const statusEntries = await listNoticeStatuses();
    const validStatus = statusEntries.find(
      entry => entry.code === input.status && entry.status === "active"
    );
    if (!validStatus) {
      throw new Error("无效的公告状态");
    }
    payload.status = validStatus.code;
    payload.statusDictId = validStatus.id;
  }
  payload.updatedAt = new Date();

  const [row] = await db
    .update(adminNotices)
    .set(payload)
    .where(eq(adminNotices.id, id))
    .returning();

  const [statusDict] = row.statusDictId
    ? await db
        .select()
        .from(adminDict)
        .where(eq(adminDict.id, row.statusDictId))
        .limit(1)
    : [];
  const [typeDict] = row.typeDictId
    ? await db
        .select()
        .from(adminDict)
        .where(eq(adminDict.id, row.typeDictId))
        .limit(1)
    : [];
  return serializeNotice(row, statusDict, typeDict);
}

// Delete a single notice by id.
export async function deleteNotice(id: string) {
  await ensureNoticeTable();
  const [row] = await db
    .delete(adminNotices)
    .where(eq(adminNotices.id, id))
    .returning();
  return row ? row.id : null;
}

// Bulk delete notices; returns ids removed.
export async function deleteNotices(ids: string[]) {
  if (!ids.length) return [];
  await ensureNoticeTable();
  const rows = await db
    .delete(adminNotices)
    .where(inArray(adminNotices.id, ids))
    .returning({ id: adminNotices.id });
  return rows.map(row => row.id);
}
