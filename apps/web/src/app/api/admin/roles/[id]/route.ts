import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  AdminRoleStatus,
  deleteRole,
  countRoleUsage,
  getRoleById,
  getRoleByKey,
  updateRole,
} from "@/server/auth/roles";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: roleId } = await params;
    if (!roleId || roleId === "undefined") {
      return NextResponse.json({ message: "无效的角色ID" }, { status: 400 });
    }

    const session = await getServerSession(auth);
    const user = (session as { user?: { roleIsSystem?: boolean } }).user;
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!user.roleIsSystem) {
      return NextResponse.json(
        { message: "只有系统管理员可以修改角色" },
        { status: 403 }
      );
    }

    const current = await getRoleById(roleId);
    if (!current) {
      return NextResponse.json({ message: "角色不存在" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const name = body?.name?.toString();
    const key = body?.key?.toString();
    const scope = body?.scope?.toString();
    const order = body?.order;
    const status = body?.status as AdminRoleStatus | undefined;
    const isSystem = body?.isSystem as boolean | undefined;

    if (current.isSystem && isSystem === false) {
      return NextResponse.json(
        { message: "系统内置角色不可降级为普通角色" },
        { status: 400 }
      );
    }

    if (key && key !== current.key) {
      const duplicate = await getRoleByKey(key);
      if (duplicate) {
        return NextResponse.json(
          { message: "角色标识已存在" },
          { status: 409 }
        );
      }
    }

    const role = await updateRole(roleId, {
      name: name ?? undefined,
      key: key ?? undefined,
      scope: scope ?? undefined,
      order: typeof order === "number" ? order : undefined,
      status,
      isSystem,
    });

    return NextResponse.json({ role });
  } catch (error) {
    console.error("Update role failed", error);
    return NextResponse.json(
      { message: "更新失败，请稍后重试" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: roleId } = await params;
    if (!roleId || roleId === "undefined") {
      return NextResponse.json({ message: "无效的角色ID" }, { status: 400 });
    }

    const session = await getServerSession(auth);
    const user = (session as { user?: { roleIsSystem?: boolean } }).user;
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!user.roleIsSystem) {
      return NextResponse.json(
        { message: "只有系统管理员可以删除角色" },
        { status: 403 }
      );
    }

    const current = await getRoleById(roleId);
    if (!current) {
      return NextResponse.json({ message: "角色不存在" }, { status: 404 });
    }
    if (current.isSystem) {
      return NextResponse.json(
        { message: "系统内置角色不可删除" },
        { status: 400 }
      );
    }

    const usage = await countRoleUsage(roleId);
    if (usage > 0) {
      return NextResponse.json(
        { message: "该角色已分配给用户，无法删除" },
        { status: 400 }
      );
    }

    try {
      const role = await deleteRole(roleId);
      return NextResponse.json({ role });
    } catch (error) {
      return NextResponse.json(
        { message: (error as Error).message || "删除失败" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Delete role failed", error);
    return NextResponse.json(
      { message: "删除失败，请稍后重试" },
      { status: 500 }
    );
  }
}
