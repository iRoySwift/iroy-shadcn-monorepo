import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  AdminRole,
  AdminStatus,
  getAdminById,
  updateAdminUser,
  deleteAdminUser,
} from "@/server/auth/users";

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
    const requester = (session as { user?: { role?: string } }).user;
    if (!requester) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const target = await getAdminById(userId);
    if (!target) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const role = body?.role as AdminRole | undefined;
    const status = body?.status as AdminStatus | undefined;

    if (requester.role !== "system_admin") {
      // Normal admin cannot touch system admin or change roles to system_admin
      if (target.role === "system_admin") {
        return NextResponse.json(
          { message: "You cannot modify a system admin" },
          { status: 403 }
        );
      }
      if (role && role === "system_admin") {
        return NextResponse.json(
          { message: "普通管理员不能将自己或他人提升为系统管理员" },
          { status: 403 }
        );
      }
    }

    const user = await updateAdminUser(userId, {
      name: body?.name,
      dept: body?.dept,
      mobile: body?.mobile,
      role,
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
    const requester = (session as { user?: { role?: string } }).user;
    if (!requester) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const target = await getAdminById(userId);
    if (!target) {
      return NextResponse.json({ message: "用户不存在" }, { status: 404 });
    }

    if (target.role === "system_admin") {
      return NextResponse.json(
        { message: "系统管理员账户不可删除" },
        { status: 403 }
      );
    }

    if (requester.role !== "system_admin" && target.role === "admin") {
      // normal admin can delete normal admins/users
    } else if (requester.role !== "system_admin") {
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
