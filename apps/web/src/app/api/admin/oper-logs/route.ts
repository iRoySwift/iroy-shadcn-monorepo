import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  createOperLog,
  deleteOperLogs,
  listOperLogs,
  listOperStatuses,
} from "@/server/auth/oper-logs";

// GET: list operation logs with pagination plus status dictionary.
export async function GET(request: NextRequest) {
  const session = await getServerSession(auth);
  if (!(session as { user?: unknown })?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "10");
  const data = await listOperLogs({
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10,
  });
  const statuses = await listOperStatuses();
  return NextResponse.json({
    data: data.items,
    total: data.total,
    statuses,
  });
}

// POST: create a log record (for manual insertion via管理台).
export async function POST(request: NextRequest) {
  const session = await getServerSession(auth);
  const user = (session as { user?: { name?: string } | null })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const module = body?.module?.toString().trim();
  const action = body?.action?.toString().trim();
  const actor = body?.user?.toString().trim() || user.name || "system";
  const status = body?.status?.toString().trim();
  if (!module || !action || !status) {
    return NextResponse.json(
      { message: "模块、操作、状态为必填项" },
      { status: 400 }
    );
  }
  const log = await createOperLog({
    module,
    action,
    user: actor,
    dept: body?.dept?.toString(),
    addr: body?.addr?.toString(),
    location: body?.location?.toString(),
    status,
    time: body?.time?.toString(),
    cost: body?.cost?.toString(),
  });
  return NextResponse.json({ data: log });
}

// DELETE: bulk delete by ids.
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(auth);
  const user = (session as { user?: unknown })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const ids = Array.isArray(body?.ids)
    ? (body.ids as string[]).map(id => id.toString())
    : [];
  if (!ids.length) {
    return NextResponse.json(
      { message: "请选择要删除的操作日志" },
      { status: 400 }
    );
  }
  const deleted = await deleteOperLogs(ids);
  return NextResponse.json({ deleted });
}
