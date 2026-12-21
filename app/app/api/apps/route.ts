import { NextResponse, connection } from "next/server";
import { getApps, saveApps } from "@/lib/apps";
import type { AppItem } from "@/lib/config";

const ADMIN_KEY = process.env.ADMIN_KEY || "sungit-admin";

export async function GET() {
  await connection(); // <-- Ito ang mag-force ng runtime execution
  const apps = await getApps();
  return NextResponse.json({ apps });
}

export async function PUT(request: Request) {
  const key = request.headers.get("x-admin-key");
  if (key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const apps = body?.apps;
  if (!Array.isArray(apps)) {
    return NextResponse.json({ error: "Invalid apps payload" }, { status: 400 });
  }

  const cleaned: AppItem[] = apps
    .map((a: any, i: number) => ({
      id: String(a?.id || `app-${i + 1}`).trim(),
      name: String(a?.name || "").trim(),
      tagline: String(a?.tagline || "").trim(),
      price: Number(a?.price) || 0,
      description: String(a?.description || "").trim(),
    }))
    .filter((a) => a.name.length > 0);

  await saveApps(cleaned);
  return NextResponse.json({ apps: cleaned });
}
