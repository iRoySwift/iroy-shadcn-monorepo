import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import { deleteNotice, updateNotice } from "@/server/auth/notices";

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
  const { id } = params;
  const body = await request.json().catch(() => null);
  const payload = {
    title: body?.title?.toString(),
    type: body?.type?.toString(),
    status: body?.status?.toString(),
    content: body?.content?.toString(),
  };
  const notice = await updateNotice(id, payload);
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
  const { id } = params;
  const deleted = await deleteNotice(id);
  if (!deleted) {
    return NextResponse.json({ message: "公告不存在" }, { status: 404 });
  }
  return NextResponse.json({ deleted });
}
