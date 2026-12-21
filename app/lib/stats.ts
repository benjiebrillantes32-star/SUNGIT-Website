import { put, list } from "@vercel/blob";

type Stats = {
  visits: number;
  online: Record<string, number>;
};

const ONLINE_WINDOW_MS = 5 * 60 * 1000;

export async function getStats(): Promise<Stats> {
  try {
    const { blobs } = await list({ prefix: "stats.json" });
    const blob = blobs.find((b) => b.pathname === "stats.json");
    if (blob) {
      const res = await fetch(blob.url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        return {
          visits: Number(data?.visits) || 0,
          online: (data?.online && typeof data.online === "object" ? data.online : {}) as Record<string, number>,
        };
      }
    }
  } catch {
    // ignore
  }
  return { visits: 0, online: {} };
}

export async function saveStats(stats: Stats) {
  await put("stats.json", JSON.stringify(stats), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

export function countOnline(online: Record<string, number>): number {
  const now = Date.now();
  return Object.values(online).filter((ts) => now - ts <= ONLINE_WINDOW_MS).length;
}

export async function recordHeartbeat(
  visitorId: string,
  countVisit: boolean
): Promise<{ visits: number; online: number }> {
  const now = Date.now();
  const stats = await getStats();

  if (countVisit) stats.visits += 1;
  stats.online[visitorId] = now;

  for (const [id, ts] of Object.entries(stats.online)) {
    if (now - ts > ONLINE_WINDOW_MS) delete stats.online[id];
  }

  await saveStats(stats);

  return {
    visits: stats.visits,
    online: Object.keys(stats.online).length,
  };
}

export async function resetStats(): Promise<{ visits: number; online: number }> {
  const clean: Stats = { visits: 0, online: {} };
  await saveStats(clean);
  return { visits: 0, online: 0 };
}
