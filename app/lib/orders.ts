import { promises as fs } from "fs";
import path from "path";
import { put, list, del } from "@vercel/blob";

export type OrderStatus = "pending" | "approved" | "rejected";

export type Order = {
  id: string;
  reference?: string;
  appId: string;
  buyerName: string;
  buyerContact: string;
  proofUrl: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export function makeReference(id: string): string {
  return `SGT-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const dataDir = path.join(process.cwd(), "data");
const ordersFile = path.join(dataDir, "orders.json");
const uploadsDir = path.join(process.cwd(), "public", "uploads");

async function ensureDirs() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(uploadsDir, { recursive: true });
}

export async function readOrders(): Promise<Order[]> {
  if (useBlob) {
    const { blobs } = await list({ prefix: "orders/" });
    const results = await Promise.all(
      blobs.map(async (b) => {
        try {
          const res = await fetch(b.url, { cache: "no-store" });
          if (!res.ok) return null;
          return (await res.json()) as Order;
        } catch {
          return null;
        }
      })
    );
    return results
      .filter((o): o is Order => o !== null)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  await ensureDirs();
  try {
    const raw = await fs.readFile(ordersFile, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeOrders(orders: Order[]) {
  await ensureDirs();
  await fs.writeFile(ordersFile, JSON.stringify(orders, null, 2), "utf8");
}

export async function addOrder(order: Order) {
  if (useBlob) {
    await put(`orders/${order.id}.json`, JSON.stringify(order), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return order;
  }

  const orders = await readOrders();
  orders.unshift(order);
  await writeOrders(orders);
  return order;
}

export async function findOrder(id: string) {
  if (useBlob) {
    const { blobs } = await list({ prefix: `orders/${id}.json` });
    const blob = blobs.find((b) => b.pathname === `orders/${id}.json`);
    if (!blob) return null;
    try {
      const res = await fetch(blob.url, { cache: "no-store" });
      if (!res.ok) return null;
      return (await res.json()) as Order;
    } catch {
      return null;
    }
  }

  const orders = await readOrders();
  return orders.find((o) => o.id === id) ?? null;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const existing = await findOrder(id);
  if (!existing) return null;

  const updated: Order = {
    ...existing,
    status,
    updatedAt: new Date().toISOString(),
  };

  if (useBlob) {
    await put(`orders/${id}.json`, JSON.stringify(updated), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return updated;
  }

  const orders = await readOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  orders[index] = updated;
  await writeOrders(orders);
  return updated;
}

export async function saveProof(file: File, orderId: string) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const allowed = ["png", "jpg", "jpeg", "webp", "gif"];
  if (!allowed.includes(ext)) throw new Error("Invalid file type");

  if (useBlob) {
    const blob = await put(`proofs/${orderId}.${ext}`, file, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: file.type,
    });
    return blob.url;
  }

  await ensureDirs();
  const filename = `${orderId}.${ext}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(path.join(uploadsDir, filename), buffer);
  return `/uploads/${filename}`;
}

export async function deleteOrder(id: string) {
  const existing = await findOrder(id);
  if (!existing) return false;

  if (useBlob) {
    const { blobs } = await list({ prefix: `orders/${id}.json` });
    const orderBlob = blobs.find((b) => b.pathname === `orders/${id}.json`);
    if (orderBlob) {
      await del(orderBlob.url);
    }
    if (existing.proofUrl && existing.proofUrl.startsWith("http")) {
      try {
        await del(existing.proofUrl);
      } catch {
        // proof blob might already be gone
      }
    }
    return true;
  }

  const orders = await readOrders();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) return false;
  await writeOrders(filtered);

  try {
    const proofPath = path.join(process.cwd(), "public", existing.proofUrl.replace(/^\//, ""));
    await fs.unlink(proofPath);
  } catch {
    // ignore missing local file
  }

  return true;
}
