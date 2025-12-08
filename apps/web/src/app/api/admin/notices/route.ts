import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  createNotice,
  deleteNotices,
  listNoticeTypes,
  listNoticeStatuses,
  listNotices,
} from "@/server/auth/notices";
import { recordOperLog } from "@/server/operlog/logger";

// GET: list notices with pagination and expose status dictionary.
export async function GET(request: NextRequest) {
  const session = await getServerSession(auth);
  if (!(session as { user?: unknown })?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "10");
  const data = await listNotices({
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10,
  });
  const [statuses, types] = await Promise.all([
    listNoticeStatuses(),
    listNoticeTypes(),
  ]);
  return NextResponse.json({
    data: data.items,
    total: data.total,
    statuses,
    types,
  });
}

// POST: create a notice.
export async function POST(request: NextRequest) {
  const session = await getServerSession(auth);
  const user = (session as { user?: { id: string; name?: string } | null })
    ?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const startedAt = Date.now();
  const body = await request.json().catch(() => null);
  const title = body?.title?.toString().trim();
  const type = body?.type?.toString().trim();
  const status = body?.status?.toString().trim();
  const content = body?.content?.toString();
  if (!title || !status) {
    return NextResponse.json({ message: "标题和状态必填" }, { status: 400 });
  }
  let notice;
  try {
    notice = await createNotice({
      title,
      type,
      status,
      content,
      createdBy: user.id,
    });
    await recordOperLog({
      request,
      module: "公告管理",
      action: "创建公告",
      user: user.name || "admin",
      status: "success",
      costMs: Date.now() - startedAt,
    });
  } catch (error) {
    await recordOperLog({
      request,
      module: "公告管理",
      action: "创建公告",
      user: user.name || "admin",
      status: "failed",
      costMs: Date.now() - startedAt,
    });
    throw error;
  }
  return NextResponse.json({ data: notice });
}

// DELETE: bulk delete notices by ids.
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(auth);
  const user = (session as { user?: unknown })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const startedAt = Date.now();
  const body = await request.json().catch(() => null);
  const ids = Array.isArray(body?.ids)
    ? (body.ids as string[]).map(id => id.toString())
    : [];
  if (!ids.length) {
    return NextResponse.json(
      { message: "请选择要删除的公告" },
      { status: 400 }
    );
  }
  let deleted: string[] = [];
  try {
    deleted = await deleteNotices(ids);
    await recordOperLog({
      request,
      module: "公告管理",
      action: "批量删除公告",
      user: (user as { name?: string }).name || "admin",
      status: "success",
      costMs: Date.now() - startedAt,
    });
  } catch (error) {
    await recordOperLog({
      request,
      module: "公告管理",
      action: "批量删除公告",
      user: (user as { name?: string }).name || "admin",
      status: "failed",
      costMs: Date.now() - startedAt,
    });
    throw error;
  }
  return NextResponse.json({ deleted });
}
