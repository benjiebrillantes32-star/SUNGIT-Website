import { promises as fs } from "fs";
import path from "path";

export type OrderStatus = "pending" | "approved" | "rejected";

export type Order = {
  id: string;
  appId: string;
  buyerName: string;
  buyerContact: string;
  proofUrl: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

const dataDir = path.join(process.cwd(), "data");
const ordersFile = path.join(dataDir, "orders.json");
const uploadsDir = path.join(process.cwd(), "public", "uploads");

async function ensureDirs() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(uploadsDir, { recursive: true });
}

export async function readOrders(): Promise<Order[]> {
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
  const orders = await readOrders();
  orders.unshift(order);
  await writeOrders(orders);
  return order;
}

export async function findOrder(id: string) {
  const orders = await readOrders();
  return orders.find((o) => o.id === id) ?? null;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const orders = await readOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  orders[index] = { ...orders[index], status, updatedAt: new Date().toISOString() };
  await writeOrders(orders);
  return orders[index];
}

export async function saveProof(file: File, orderId: string) {
  await ensureDirs();
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const allowed = ["png", "jpg", "jpeg", "webp", "gif"];
  if (!allowed.includes(ext)) throw new Error("Invalid file type");
  const filename = `${orderId}.${ext}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(path.join(uploadsDir, filename), buffer);
  return `/uploads/${filename}`;
}
