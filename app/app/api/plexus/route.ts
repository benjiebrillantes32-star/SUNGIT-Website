import { NextResponse, connection } from "next/server";
import { getPlexusConfig, savePlexusConfig, clampPlexus } from "@/lib/plexus-config";

const ADMIN_KEY = process.env.ADMIN_KEY || "sungit-admin";

export async function GET() {
  await connection();
  const cfg = await getPlexusConfig();
  return NextResponse.json(cfg);
}

export async function PUT(request: Request) {
  const key = request.headers.get("x-admin-key");
  if (key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as
    | { brightness?: unknown; speed?: unknown }
    | null;
  const clean = clampPlexus({
    brightness: Number(body?.brightness),
    speed: Number(body?.speed),
  });
  await savePlexusConfig(clean);
  return NextResponse.json(clean);
}
