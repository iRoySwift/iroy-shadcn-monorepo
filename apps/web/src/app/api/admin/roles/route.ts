import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  AdminRoleStatus,
  createRole,
  getRoleByKey,
  listRoles,
} from "@/server/auth/roles";

export async function GET() {
  const session = await getServerSession(auth);
  if (!(session as { user?: unknown })?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const roles = await listRoles();
  return NextResponse.json({ data: roles });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(auth);
  const user = (session as { user?: { roleIsSystem?: boolean } }).user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (!user.roleIsSystem) {
    return NextResponse.json(
      { message: "只有系统管理员可以新建角色" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const name = body?.name?.toString().trim();
  const key = body?.key?.toString().trim();
  const scope = body?.scope?.toString();
  const order = Number(body?.order ?? 1);
  const status = (body?.status as AdminRoleStatus | undefined) ?? "active";
  const isSystem = Boolean(body?.isSystem ?? false);

  if (!name || !key) {
    return NextResponse.json(
      { message: "角色名称和标识必填" },
      { status: 400 }
    );
  }

  const duplicate = await getRoleByKey(key);
  if (duplicate) {
    return NextResponse.json({ message: "角色标识已存在" }, { status: 409 });
  }

  const role = await createRole({
    name,
    key,
    scope,
    order: Number.isFinite(order) ? order : 1,
    status,
    isSystem,
  });
  return NextResponse.json({ role });
}
