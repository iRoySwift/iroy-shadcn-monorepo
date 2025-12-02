import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  AdminMenuType,
  deleteMenu,
  getMenuById,
  updateMenu,
} from "@/server/auth/menus";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id || id === "undefined") {
    return NextResponse.json({ message: "无效的菜单ID" }, { status: 400 });
  }

  const session = await getServerSession(auth);
  const user = (session as { user?: { roleIsSystem?: boolean } }).user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (!user.roleIsSystem) {
    return NextResponse.json(
      { message: "只有系统管理员可以管理菜单" },
      { status: 403 }
    );
  }

  const existing = await getMenuById(id);
  if (!existing) {
    return NextResponse.json({ message: "菜单不存在" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const payload: {
    name?: string;
    path?: string | null;
    icon?: string | null;
    permission?: string | null;
    type?: AdminMenuType;
    parentId?: string | null;
    order?: number;
    visible?: boolean;
  } = {};

  if (body?.name !== undefined) payload.name = body.name.toString().trim();
  if (body?.path !== undefined) payload.path = body.path?.toString() ?? null;
  if (body?.icon !== undefined) payload.icon = body.icon?.toString() ?? null;
  if (body?.permission !== undefined)
    payload.permission = body.permission?.toString() ?? null;
  if (body?.type !== undefined)
    payload.type = body.type?.toString() as AdminMenuType;
  if (body?.parentId !== undefined)
    payload.parentId = body.parentId ? body.parentId.toString() : null;
  if (body?.order !== undefined) {
    const orderValue = Number(body.order);
    payload.order = Number.isFinite(orderValue) ? orderValue : existing.order;
  }
  if (body?.dictId !== undefined)
    payload.dictId = body.dictId ? body.dictId.toString() : null;

  if (payload.parentId && payload.parentId === id) {
    return NextResponse.json(
      { message: "父级菜单不能选择自身" },
      { status: 400 }
    );
  }

  if (payload.type && !["directory", "menu", "button"].includes(payload.type)) {
    return NextResponse.json({ message: "无效的菜单类型" }, { status: 400 });
  }

  if ((payload.type ?? existing.type) === "button") {
    const permission = payload.permission ?? existing.permission;
    if (!permission) {
      return NextResponse.json(
        { message: "按钮类型必须设置权限标识" },
        { status: 400 }
      );
    }
  }

  const menu = await updateMenu(id, payload);
  return NextResponse.json({ menu });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id || id === "undefined") {
    return NextResponse.json({ message: "无效的菜单ID" }, { status: 400 });
  }

  const session = await getServerSession(auth);
  const user = (session as { user?: { roleIsSystem?: boolean } }).user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (!user.roleIsSystem) {
    return NextResponse.json(
      { message: "只有系统管理员可以管理菜单" },
      { status: 403 }
    );
  }

  const existing = await getMenuById(id);
  if (!existing) {
    return NextResponse.json({ message: "菜单不存在" }, { status: 404 });
  }

  const menu = await deleteMenu(id);
  return NextResponse.json({ menu });
}
