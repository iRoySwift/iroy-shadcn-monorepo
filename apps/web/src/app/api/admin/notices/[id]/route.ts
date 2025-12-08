import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import { deleteNotice, updateNotice } from "@/server/auth/notices";
import { recordOperLog } from "@/server/operlog/logger";

// PUT: update notice by id.
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(auth);
  const user = (session as { user?: unknown })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const startedAt = Date.now();
  const { id } = params;
  const body = await request.json().catch(() => null);
  const payload = {
    title: body?.title?.toString(),
    type: body?.type?.toString(),
    status: body?.status?.toString(),
    content: body?.content?.toString(),
  };
  let notice;
  try {
    notice = await updateNotice(id, payload);
    await recordOperLog({
      request,
      module: "公告管理",
      action: "更新公告",
      user: (user as { name?: string }).name || "admin",
      status: "success",
      costMs: Date.now() - startedAt,
    });
  } catch (error) {
    await recordOperLog({
      request,
      module: "公告管理",
      action: "更新公告",
      user: (user as { name?: string }).name || "admin",
      status: "failed",
      costMs: Date.now() - startedAt,
    });
    throw error;
  }
  return NextResponse.json({ data: notice });
}

// DELETE: remove notice by id.
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(auth);
  const user = (session as { user?: unknown })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const startedAt = Date.now();
  const { id } = params;
  const deleted = await deleteNotice(id);
  if (!deleted) {
    return NextResponse.json({ message: "公告不存在" }, { status: 404 });
  }
  await recordOperLog({
    request: _request,
    module: "公告管理",
    action: "删除公告",
    user: (user as { name?: string }).name || "admin",
    status: "success",
    costMs: Date.now() - startedAt,
  });
  return NextResponse.json({ deleted });
}
