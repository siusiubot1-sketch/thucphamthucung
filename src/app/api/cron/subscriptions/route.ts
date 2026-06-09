import { NextResponse } from "next/server";
import { processDueSubscriptions } from "@/lib/subscription-runner";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Endpoint cron xử lý gói giao định kỳ tới hạn.
 * Cấu hình Vercel Cron (vercel.json) chạy hằng ngày, hoặc gọi thủ công:
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://.../api/cron/subscriptions
 * Bảo vệ bằng CRON_SECRET (nếu đặt trong env).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const result = await processDueSubscriptions();
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("[cron/subscriptions]", e);
    return NextResponse.json({ ok: false, error: "RUN_FAILED" }, { status: 500 });
  }
}
