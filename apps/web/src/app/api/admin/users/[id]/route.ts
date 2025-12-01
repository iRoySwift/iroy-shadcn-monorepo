import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  AdminStatus,
  getAdminById,
  updateAdminUser,
  deleteAdminUser,
} from "@/server/auth/users";
import { getRoleById } from "@/server/auth/roles";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
    if (!userId || userId === "undefined") {
      return NextResponse.json({ message: "无效的用户ID" }, { status: 400 });
    }

    const session = await getServerSession(auth);
    const requester = (session as { user?: { roleIsSystem?: boolean } }).user;
    if (!requester) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const target = await getAdminById(userId);
    if (!target) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const roleId = body?.roleId?.toString();
    const status = body?.status as AdminStatus | undefined;

    if (!requester.roleIsSystem) {
      // Normal admin cannot touch system admin or change roles to system_admin
      if (target.roleIsSystem) {
        return NextResponse.json(
          { message: "You cannot modify a system admin" },
          { status: 403 }
        );
      }
      if (roleId) {
        const newRole = await getRoleById(roleId);
        if (newRole?.isSystem) {
          return NextResponse.json(
            { message: "普通管理员不能将自己或他人提升为系统管理员" },
            { status: 403 }
          );
        }
      }
    } else if (roleId) {
      const newRole = await getRoleById(roleId);
      if (!newRole) {
        return NextResponse.json({ message: "角色不存在" }, { status: 400 });
      }
    }

    const user = await updateAdminUser(userId, {
      name: body?.name,
      dept: body?.dept,
      mobile: body?.mobile,
      roleId,
      status,
      password: body?.password,
    });

    if (!user) {
      return NextResponse.json({ message: "Update failed" }, { status: 500 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Update admin failed", error);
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
    const { id: userId } = await params;
    if (!userId || userId === "undefined") {
      return NextResponse.json({ message: "无效的用户ID" }, { status: 400 });
    }

    const session = await getServerSession(auth);
    const requester = (session as { user?: { roleIsSystem?: boolean } }).user;
    if (!requester) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const target = await getAdminById(userId);
    if (!target) {
      return NextResponse.json({ message: "用户不存在" }, { status: 404 });
    }

    if (target.roleIsSystem) {
      return NextResponse.json(
        { message: "系统管理员账户不可删除" },
        { status: 403 }
      );
    }

    if (!requester.roleIsSystem && !target.roleIsSystem) {
      // normal admin can delete normal admins/users
    } else if (!requester.roleIsSystem) {
      return NextResponse.json(
        { message: "只有系统管理员可删除该用户" },
        { status: 403 }
      );
    }

    const user = await deleteAdminUser(userId);

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Delete admin failed", error);
    return NextResponse.json(
      { message: "删除失败，请稍后重试" },
      { status: 500 }
    );
  }
}
