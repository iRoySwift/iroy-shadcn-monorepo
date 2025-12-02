import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  deleteDictionaryEntry,
  updateDictionaryEntry,
} from "@/server/auth/dictionaries";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(auth);
  const user = (session as { user?: { roleIsSystem?: boolean } }).user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (!user.roleIsSystem) {
    return NextResponse.json(
      { message: "只有系统管理员可以维护字典" },
      { status: 403 }
    );
  }
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ message: "无效的ID" }, { status: 400 });
  }
  const body = await request.json().catch(() => null);
  const payload: Record<string, unknown> = {};
  if (body?.type !== undefined) payload.type = body.type?.toString().trim();
  if (body?.code !== undefined) payload.code = body.code?.toString().trim();
  if (body?.label !== undefined) payload.label = body.label?.toString().trim();
  if (body?.status !== undefined)
    payload.status = body.status?.toString() as "active" | "disabled";
  if (body?.order !== undefined) {
    const orderValue = Number(body.order);
    if (Number.isFinite(orderValue)) {
      payload.order = orderValue;
    }
  }

  const entry = await updateDictionaryEntry(id, payload);
  return NextResponse.json({ data: entry });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(auth);
  const user = (session as { user?: { roleIsSystem?: boolean } }).user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (!user.roleIsSystem) {
    return NextResponse.json(
      { message: "只有系统管理员可以维护字典" },
      { status: 403 }
    );
  }
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ message: "无效的ID" }, { status: 400 });
  }
  const entry = await deleteDictionaryEntry(id);
  return NextResponse.json({ data: entry });
}
