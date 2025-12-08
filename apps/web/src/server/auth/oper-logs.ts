import { asc, eq, inArray, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "../db/client";
import { adminDict, adminOperLogs } from "../db/schema";
import { listDictionary } from "./dictionaries";

export type OperLogDTO = {
  id: string;
  module: string;
  action: string;
  user: string;
  dept?: string | null;
  addr?: string | null;
  location?: string | null;
  status: string;
  statusLabel?: string;
  time: string;
  cost?: string | null;
  createdAt: string;
  updatedAt: string;
};

const OPER_STATUS_TYPE = "sys_oper_status";

const serializeOperLog = (
  row?: typeof adminOperLogs.$inferSelect | null,
  statusDict?: typeof adminDict.$inferSelect | null
): OperLogDTO | null =>
  row
    ? {
        id: row.id,
        module: row.module,
        action: row.action,
        user: row.user,
        dept: row.dept,
        addr: row.addr,
        location: row.location,
        status: row.status,
        statusLabel: statusDict?.label,
        time: row.time.toISOString(),
        cost: row.cost,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      }
    : null;

export async function listOperStatuses() {
  const entries = await listDictionary(OPER_STATUS_TYPE);
  return entries.map(entry => ({
    code: entry.code,
    label: entry.label,
    status: entry.status,
    id: entry.id,
  }));
}

export async function ensureOperLogTable() {
  try {
    await db
      .select({ count: sql<number>`count(${adminOperLogs.id})` })
      .from(adminOperLogs)
      .limit(1);
  } catch (error) {
    console.error(
      "admin_oper_logs table missing. Run `pnpm --filter @iroy/web db:push`.",
      error
    );
    throw new Error(
      "admin_oper_logs 表不存在，请运行数据库迁移：pnpm --filter @iroy/web db:push"
    );
  }
}

export async function listOperLogs(options?: {
  page?: number;
  pageSize?: number;
}) {
  await ensureOperLogTable();
  const page = Math.max(1, options?.page ?? 1);
  const pageSize = Math.max(1, options?.pageSize ?? 10);

  const statusDict = alias(adminDict, "oper_status_dict");

  const countQuery = db
    .select({ count: sql<number>`count(${adminOperLogs.id})` })
    .from(adminOperLogs);
  const [{ count }] = await countQuery;

  const rows = await db
    .select({
      log: adminOperLogs,
      statusDict,
    })
    .from(adminOperLogs)
    .leftJoin(statusDict, eq(statusDict.id, adminOperLogs.statusDictId))
    .orderBy(asc(adminOperLogs.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const items = rows
    .map(row => serializeOperLog(row.log, row.statusDict))
    .filter(Boolean) as OperLogDTO[];

  return { items, total: Number(count ?? 0) };
}

export async function createOperLog(input: {
  module: string;
  action: string;
  user: string;
  dept?: string | null;
  addr?: string | null;
  location?: string | null;
  status: string;
  time?: Date | string;
  cost?: string | null;
}) {
  await ensureOperLogTable();
  const module = input.module.trim();
  const action = input.action.trim();
  const user = input.user.trim();
  if (!module || !action || !user) {
    throw new Error("模块、操作、用户为必填项");
  }
  const statuses = await listOperStatuses();
  const statusEntry = statuses.find(
    entry => entry.code === input.status && entry.status === "active"
  );
  if (!statusEntry) {
    throw new Error("无效的操作状态");
  }
  const [row] = await db
    .insert(adminOperLogs)
    .values({
      module,
      action,
      user,
      dept: input.dept ?? null,
      addr: input.addr ?? null,
      location: input.location ?? null,
      status: statusEntry.code,
      statusDictId: statusEntry.id,
      time:
        input.time instanceof Date
          ? input.time
          : input.time
            ? new Date(input.time)
            : new Date(),
      cost: input.cost ?? null,
    })
    .returning();
  const [statusDict] = await db
    .select()
    .from(adminDict)
    .where(eq(adminDict.id, statusEntry.id))
    .limit(1);
  const log = serializeOperLog(row, statusDict);
  if (!log) throw new Error("新增操作日志失败");
  return log;
}

export async function deleteOperLogs(ids: string[]) {
  if (!ids.length) return [];
  await ensureOperLogTable();
  const rows = await db
    .delete(adminOperLogs)
    .where(inArray(adminOperLogs.id, ids))
    .returning({ id: adminOperLogs.id });
  return rows.map(row => row.id);
}

export async function updateOperLog(
  id: string,
  input: Partial<{
    module: string;
    action: string;
    user: string;
    dept?: string | null;
    addr?: string | null;
    location?: string | null;
    status: string;
    time?: Date | string;
    cost?: string | null;
  }>
) {
  await ensureOperLogTable();
  const [existing] = await db
    .select()
    .from(adminOperLogs)
    .where(eq(adminOperLogs.id, id))
    .limit(1);
  if (!existing) {
    throw new Error("操作日志不存在");
  }

  const payload: Partial<typeof adminOperLogs.$inferInsert> = {};
  if (input.module !== undefined) {
    const module = input.module.trim();
    if (!module) throw new Error("模块不能为空");
    payload.module = module;
  }
  if (input.action !== undefined) {
    const action = input.action.trim();
    if (!action) throw new Error("操作不能为空");
    payload.action = action;
  }
  if (input.user !== undefined) {
    const user = input.user.trim();
    if (!user) throw new Error("用户不能为空");
    payload.user = user;
  }
  if (input.dept !== undefined) payload.dept = input.dept ?? null;
  if (input.addr !== undefined) payload.addr = input.addr ?? null;
  if (input.location !== undefined) payload.location = input.location ?? null;
  if (input.cost !== undefined) payload.cost = input.cost ?? null;
  if (input.time !== undefined) {
    const parsed =
      input.time instanceof Date
        ? input.time
        : input.time
          ? new Date(input.time)
          : new Date();
    payload.time = parsed;
  }
  if (input.status !== undefined) {
    const statuses = await listOperStatuses();
    const statusEntry = statuses.find(
      entry => entry.code === input.status && entry.status === "active"
    );
    if (!statusEntry) {
      throw new Error("无效的操作状态");
    }
    payload.status = statusEntry.code;
    payload.statusDictId = statusEntry.id;
  }
  payload.updatedAt = new Date();

  const [row] = await db
    .update(adminOperLogs)
    .set(payload)
    .where(eq(adminOperLogs.id, id))
    .returning();

  const [statusDict] = row.statusDictId
    ? await db
        .select()
        .from(adminDict)
        .where(eq(adminDict.id, row.statusDictId))
        .limit(1)
    : [];
  return serializeOperLog(row, statusDict);
}
