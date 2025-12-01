import { NextRequest, NextResponse } from "next/server";
import { createAdminUser } from "@/server/auth/users";
import { hasAnyAdmin } from "@/server/auth/session";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = body?.email?.toString().toLowerCase().trim();
  const password = body?.password?.toString() ?? "";
  const name = body?.name?.toString() ?? "";
  const dept = body?.dept?.toString();
  const mobile = body?.mobile?.toString();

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

  const exists = await hasAnyAdmin();
  if (exists) {
    return NextResponse.json(
      { message: "系统管理员已存在，请直接登录" },
      { status: 403 }
    );
  }

  const admin = await createAdminUser({
    email,
    password,
    name,
    dept,
    mobile,
    roleKey: "system_admin",
    status: "active",
  });

  return NextResponse.json({ user: admin });
}
