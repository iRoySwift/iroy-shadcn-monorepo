import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import { AdminMenuType, createMenu, listMenusPaged } from "@/server/auth/menus";

export async function GET(request: NextRequest) {
  const session = await getServerSession(auth);
  if (!(session as { user?: unknown })?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";
  if (all) {
    const menus = await listMenus();
    return NextResponse.json({ data: menus });
  }
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "10");
  const data = await listMenusPaged({
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10,
  });
  return NextResponse.json({ data: data.items, total: data.total });
}

export async function POST(request: NextRequest) {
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

  const body = await request.json().catch(() => null);
  const name = body?.name?.toString().trim();
  const key = body?.key?.toString().trim();
  const path = body?.path?.toString();
  const icon = body?.icon?.toString();
  const permission = body?.permission?.toString();
  const parentId = body?.parentId?.toString() || null;
  const orderValue = Number(body?.order ?? 1);
  const order = Number.isFinite(orderValue) ? orderValue : 1;
  const dictId = body?.dictId?.toString();
  const type = body?.type?.toString() as AdminMenuType | undefined;

  if (!name || !type) {
    return NextResponse.json(
      { message: "名称、类型为必填项" },
      { status: 400 }
    );
  }

  if (!["directory", "menu", "button"].includes(type)) {
    return NextResponse.json({ message: "无效的菜单类型" }, { status: 400 });
  }

  if (type === "button" && !permission) {
    return NextResponse.json(
      { message: "按钮类型必须设置权限标识" },
      { status: 400 }
    );
  }

  const menu = await createMenu({
    name,
    key,
    path,
    icon,
    permission,
    type,
    parentId,
    order,
    dictId,
  });

  return NextResponse.json({ menu });
}
