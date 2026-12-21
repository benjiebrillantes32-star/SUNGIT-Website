import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { randomUUID } from "crypto";

const ADMIN_KEY = process.env.ADMIN_KEY || "sungit-admin";
const MAX_SIZE = 2 * 1024 * 1024;

export async function POST(request: Request) {
  const key = request.headers.get("x-admin-key");
  if (key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData().catch(() => null);
  const icon = formData?.get("icon");

  if (!(icon instanceof File) || icon.size === 0) {
    return NextResponse.json({ error: "Icon file required" }, { status: 400 });
  }
  if (icon.size > MAX_SIZE) {
    return NextResponse.json({ error: "Icon too large (max 2MB)" }, { status: 400 });
  }
  if (!icon.type.startsWith("image/")) {
    return NextResponse.json({ error: "Icon must be an image" }, { status: 400 });
  }

  const ext = icon.name.split(".").pop()?.toLowerCase() || "png";
  const allowed = ["png", "jpg", "jpeg", "webp"];
  if (!allowed.includes(ext)) {
    return NextResponse.json({ error: "Unsupported format (png/jpg/webp only)" }, { status: 400 });
  }

  const blob = await put(`icons/${randomUUID()}.${ext}`, icon, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: icon.type,
  });

  return NextResponse.json({ iconUrl: blob.url });
}
