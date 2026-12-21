import { NextResponse, connection } from "next/server";
import { getStats, countOnline, recordHeartbeat, resetStats } from "@/lib/stats";

const ADMIN_KEY = process.env.ADMIN_KEY || "sungit-admin";

export async function GET() {
  await connection();
  const stats = await getStats();
  return NextResponse.json({
    visits: stats.visits,
    online: countOnline(stats.online),
  });
}

export async function POST(request: Request) {
  await connection();
  const body = (await request.json().catch(() => null)) as
    | { visitorId?: unknown; countVisit?: unknown }
    | null;
  const visitorId = String(body?.visitorId || "").trim();
  const countVisit = Boolean(body?.countVisit);
  if (!visitorId) {
    return NextResponse.json({ error: "visitorId required" }, { status: 400 });
  }
  const result = await recordHeartbeat(visitorId, countVisit);
  return NextResponse.json(result);
}

export async function DELETE(request: Request) {
  const key = request.headers.get("x-admin-key");
  if (key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await resetStats();
  return NextResponse.json({ reset: true, ...result });
}
