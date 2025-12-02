import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";
import { listMenusForSidebar } from "@/server/auth/menus";

export async function GET() {
  const session = await getServerSession(auth);
  if (!(session as { user?: unknown })?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const menus = await listMenusForSidebar();
  return NextResponse.json({ data: menus });
}
