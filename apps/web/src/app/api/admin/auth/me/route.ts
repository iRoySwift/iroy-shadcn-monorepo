import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import auth from "@/auth";

export async function GET() {
  const session = await getServerSession(auth);
  const user = (session as { user?: unknown })?.user;
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}
