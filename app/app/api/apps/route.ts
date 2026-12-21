import { NextResponse, connection } from "next/server";
import { getApps, saveApps } from "@/lib/apps";
import type { AppItem } from "@/lib/config";

const ADMIN_KEY = process.env.ADMIN_KEY || "sungit-admin";

type IncomingApp = {
  id?: unknown;
  name?: unknown;
  tagline?: unknown;
  price?: unknown;
  description?: unknown;
  iconUrl?: unknown;
};

export async function GET() {
  await connection();
  const apps = await getApps();
  return NextResponse.json({ apps });
}

export async function PUT(request: Request) {
  const key = request.headers.get("x-admin-key");
  if (key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { apps?: unknown } | null;
  if (!body || !Array.isArray(body.apps)) {
    return NextResponse.json({ error: "Invalid apps payload" }, { status: 400 });
  }

  const cleaned: AppItem[] = (body.apps as IncomingApp[])
    .map((a, i) => ({
      id: String(a?.id || `app-${i + 1}`).trim(),
      name: String(a?.name || "").trim(),
      tagline: String(a?.tagline || "").trim(),
      price: Number(a?.price) || 0,
      description: String(a?.description || "").trim(),
      iconUrl: typeof a?.iconUrl === "string" ? a.iconUrl.trim() : "",
    }))
    .filter((a) => a.name.length > 0);

  await saveApps(cleaned);
  return NextResponse.json({ apps: cleaned });
}
