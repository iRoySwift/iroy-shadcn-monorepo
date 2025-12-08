import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import { deleteOperLogs, updateOperLog } from "@/server/auth/oper-logs";

// PUT: update a single log entry.
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(auth);
  const user = (session as { user?: unknown })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = params;
  const body = await request.json().catch(() => null);
  const payload = {
    module: body?.module?.toString(),
    action: body?.action?.toString(),
    user: body?.user?.toString(),
    dept: body?.dept?.toString(),
    addr: body?.addr?.toString(),
    location: body?.location?.toString(),
    status: body?.status?.toString(),
    time: body?.time?.toString(),
    cost: body?.cost?.toString(),
  };
  const log = await updateOperLog(id, payload);
  return NextResponse.json({ data: log });
}

// DELETE: remove single entry.
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(auth);
  const user = (session as { user?: unknown })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = params;
  await deleteOperLogs([id]);
  return NextResponse.json({ deleted: [id] });
}
