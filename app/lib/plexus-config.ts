import { put, list } from "@vercel/blob";

export type PlexusConfig = {
  brightness: number; // 0.5 - 2.5
  speed: number;      // 0.25 - 3
};

export const defaultPlexusConfig: PlexusConfig = {
  brightness: 1.6,
  speed: 1.0,
};

const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export function clampPlexus(cfg: Partial<PlexusConfig> | null | undefined): PlexusConfig {
  const b = Number(cfg?.brightness);
  const s = Number(cfg?.speed);
  return {
    brightness: Number.isFinite(b) ? Math.min(2.5, Math.max(0.5, b)) : defaultPlexusConfig.brightness,
    speed: Number.isFinite(s) ? Math.min(3, Math.max(0.25, s)) : defaultPlexusConfig.speed,
  };
}

export async function getPlexusConfig(): Promise<PlexusConfig> {
  if (!useBlob) return defaultPlexusConfig;
  try {
    const { blobs } = await list({ prefix: "plexus.json" });
    const blob = blobs.find((b) => b.pathname === "plexus.json");
    if (blob) {
      const res = await fetch(blob.url, { cache: "no-store" });
      if (res.ok) return clampPlexus(await res.json());
    }
  } catch {
    // ignore
  }
  return defaultPlexusConfig;
}

export async function savePlexusConfig(cfg: PlexusConfig): Promise<PlexusConfig> {
  if (!useBlob) throw new Error("BLOB_READ_WRITE_TOKEN missing");
  const clean = clampPlexus(cfg);
  await put("plexus.json", JSON.stringify(clean), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
  return clean;
}
