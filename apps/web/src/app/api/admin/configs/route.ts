import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { revalidateTag } from "next/cache";

import auth from "@/auth";
import { createConfig, listConfigs } from "@/server/auth/configs";

export async function GET() {
  const session = await getServerSession(auth);
  if (!(session as { user?: unknown })?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const configs = await listConfigs();
  return NextResponse.json({ data: configs });
}

export async function POST(request: NextRequest) {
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

  const body = await request.json().catch(() => null);
  const name = body?.name?.toString().trim();
  const keyName = body?.keyName?.toString().trim();
  const keyValue =
    body?.keyValue !== undefined && body?.keyValue !== null
      ? body.keyValue.toString()
      : undefined;
  const remark = body?.remark?.toString();
  const isSystem =
    body?.isSystem === true ||
    body?.isSystem === "true" ||
    body?.isSystem === 1;

  if (!name || !keyName || keyValue === undefined) {
    return NextResponse.json(
      { message: "参数名称、键名、键值均为必填" },
      { status: 400 }
    );
  }

  try {
    const config = await createConfig({
      name,
      keyName,
      keyValue,
      remark,
      isSystem,
    });
    revalidateTag("admin-configs", "default");
    return NextResponse.json({ data: config });
  } catch (error) {
    console.error("Create config failed", error);
    return NextResponse.json(
      { message: (error as Error).message || "新增失败" },
      { status: 400 }
    );
  }
}
