import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { revalidateTag } from "next/cache";

import auth from "@/auth";
import { deleteConfig, updateConfig } from "@/server/auth/configs";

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
      { message: "只有系统管理员可以维护参数" },
      { status: 403 }
    );
  }
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ message: "无效的ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const payload: Record<string, unknown> = {};
  if (body?.name !== undefined) payload.name = body.name?.toString().trim();
  if (body?.keyName !== undefined)
    payload.keyName = body.keyName?.toString().trim();
  if (body?.keyValue !== undefined && body.keyValue !== null) {
    payload.keyValue = body.keyValue.toString();
  } else if (body?.keyValue === null) {
    payload.keyValue = "";
  }
  if (body?.remark !== undefined) payload.remark = body.remark?.toString();
  if (body?.isSystem !== undefined)
    payload.isSystem =
      body.isSystem === true || body.isSystem === "true" || body.isSystem === 1;

  try {
    const config = await updateConfig(id, payload);
    if (!config) {
      return NextResponse.json({ message: "参数不存在" }, { status: 404 });
    }
    // 缓存命中时快速返回，更新/删除后主动失效对应 tag
    revalidateTag("admin-configs", "default");
    return NextResponse.json({ data: config });
  } catch (error) {
    console.error("Update config failed", error);
    const message = (error as Error).message || "更新失败";
    const status = message.includes("不存在") ? 404 : 400;
    return NextResponse.json({ message }, { status });
  }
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
      { message: "只有系统管理员可以维护参数" },
      { status: 403 }
    );
  }
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ message: "无效的ID" }, { status: 400 });
  }

  try {
    const deleted = await deleteConfig(id);
    if (!deleted) {
      return NextResponse.json({ message: "参数不存在" }, { status: 404 });
    }
    // 删除后也要让配置列表缓存失效
    revalidateTag("admin-configs", "default");
    return NextResponse.json({ data: deleted });
  } catch (error) {
    console.error("Delete config failed", error);
    return NextResponse.json(
      { message: (error as Error).message || "删除失败" },
      { status: 400 }
    );
  }
}
