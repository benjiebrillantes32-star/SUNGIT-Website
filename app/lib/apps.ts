import { put, list } from "@vercel/blob";
import { apps as defaultApps, type AppItem } from "./config";

const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export async function getApps(): Promise<AppItem[]> {
  if (useBlob) {
    try {
      const { blobs } = await list({ prefix: "apps.json" });
      const blob = blobs.find((b) => b.pathname === "apps.json");
      if (blob) {
        const res = await fetch(blob.url, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) return data as AppItem[];
        }
      }
    } catch {
      return defaultApps;
    }
  }
  return defaultApps;
}

export async function saveApps(apps: AppItem[]) {
  if (!useBlob) throw new Error("BLOB_READ_WRITE_TOKEN missing");
  await put("apps.json", JSON.stringify(apps), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
  return apps;
}
