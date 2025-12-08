import { NextRequest } from "next/server";
import { createOperLog } from "@/server/auth/oper-logs";

type LogStatus = "success" | "failed";

/**
 * recordOperLog will try to persist an operation log; failures are swallowed to avoid blocking the main flow.
 */
export async function recordOperLog({
  request,
  module,
  action,
  user,
  dept,
  status,
  costMs,
  location,
  addr,
}: {
  request: NextRequest;
  module: string;
  action: string;
  user: string;
  dept?: string | null;
  status: LogStatus;
  costMs?: number;
  location?: string | null;
  addr?: string | null;
}) {
  try {
    const ip =
      addr ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.ip ||
      null;
    const cost = typeof costMs === "number" ? `${costMs}ms` : undefined;
    await createOperLog({
      module,
      action,
      user: user || "unknown",
      dept: dept ?? null,
      addr: ip ?? undefined,
      location: location ?? null,
      status,
      cost,
    });
  } catch (error) {
    console.warn("recordOperLog failed", error);
  }
}
