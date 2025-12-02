import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import {
  createDictionaryEntry,
  listDictionary,
  listDictionaryTypes,
} from "@/server/auth/dictionaries";

export async function GET(request: NextRequest) {
  const session = await getServerSession(auth);
  if (!(session as { user?: unknown })?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const type = request.nextUrl.searchParams.get("type");
  if (type) {
    const entries = await listDictionary(type);
    return NextResponse.json({ data: entries });
  }
  const types = await listDictionaryTypes();
  return NextResponse.json({ data: types });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(auth);
  const user = (session as { user?: { roleIsSystem?: boolean } }).user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (!user.roleIsSystem) {
    return NextResponse.json(
      { message: "只有系统管理员可以维护字典" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const type = body?.type?.toString().trim();
  const code = body?.code?.toString().trim();
  const label = body?.label?.toString().trim();
  const status = body?.status?.toString() as "active" | "disabled" | undefined;
  const orderValue = Number(body?.order ?? 1);
  const order = Number.isFinite(orderValue) ? orderValue : 1;

  if (!type || !code || !label) {
    return NextResponse.json(
      { message: "类型、编码、名称均为必填" },
      { status: 400 }
    );
  }

  const entry = await createDictionaryEntry({
    type,
    code,
    label,
    status,
    order,
  });
  return NextResponse.json({ data: entry });
}
