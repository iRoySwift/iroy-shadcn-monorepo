import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  AdminStatus,
  createAdminUser,
  listAdmins,
  getAdminByEmail,
} from "@/server/auth/users";
import { getRoleById } from "@/server/auth/roles";

export async function GET() {
  const session = await getServerSession(auth);
  if (!(session as { user?: { id: string } }).user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const admins = await listAdmins();
  return NextResponse.json({ data: admins });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(auth);
  const user = (session as { user?: { roleIsSystem?: boolean } }).user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (!user.roleIsSystem) {
    return NextResponse.json(
      { message: "Only system admin can create users" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const email = body?.email?.toString().toLowerCase().trim();
  const password = body?.password?.toString() ?? "";
  const name = body?.name?.toString() ?? "";
  const dept = body?.dept?.toString();
  const mobile = body?.mobile?.toString();
  const roleId = body?.roleId?.toString();
  const status = (body?.status as AdminStatus | undefined) ?? "active";
  const emailRegex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

  if (!email || !password || !name) {
    return NextResponse.json(
      { message: "邮箱、密码、姓名均为必填项" },
      { status: 400 }
    );
  }

  if (!emailRegex.test(email)) {
    return NextResponse.json({ message: "邮箱格式不正确" }, { status: 400 });
  }

  const existing = await getAdminByEmail(email);
  if (existing) {
    return NextResponse.json(
      { message: "Email already exists" },
      { status: 409 }
    );
  }

  if (!roleId) {
    return NextResponse.json({ message: "角色必填" }, { status: 400 });
  }

  const role = await getRoleById(roleId);
  if (!role) {
    return NextResponse.json({ message: "角色不存在" }, { status: 400 });
  }

  const admin = await createAdminUser({
    email,
    password,
    name,
    dept,
    mobile,
    roleId: role.id,
    status,
  });

  return NextResponse.json({ user: admin });
}
