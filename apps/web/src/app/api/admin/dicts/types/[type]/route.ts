import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  deleteDictionaryType,
  renameDictionaryType,
} from "@/server/auth/dictionaries";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ type: string }> }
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
  const { type } = await params;
  const body = await request.json().catch(() => null);
  const newType = body?.newType?.toString().trim();
  if (!type || !newType) {
    return NextResponse.json({ message: "类型必填" }, { status: 400 });
  }
  const result = await renameDictionaryType(type, newType);
  return NextResponse.json({ data: result });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ type: string }> }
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
  const { type } = await params;
  if (!type) {
    return NextResponse.json({ message: "类型必填" }, { status: 400 });
  }
  const result = await deleteDictionaryType(type);
  return NextResponse.json({ data: result });
}
