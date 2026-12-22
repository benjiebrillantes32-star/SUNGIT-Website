import { NextResponse, connection } from "next/server";
import { apps } from "@/lib/config";
import { addOrder, readOrders, saveProof, makeReference, type Order } from "@/lib/orders";
import { randomUUID } from "crypto";

const ADMIN_KEY = process.env.ADMIN_KEY || "sungit-admin";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function GET(request: Request) {
  await connection();
  const key = request.headers.get("x-admin-key");
  if (key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await readOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const appId = String(formData.get("appId") || "");
    const buyerName = String(formData.get("buyerName") || "").trim();
    const buyerContact = String(formData.get("buyerContact") || "").trim();
    const proof = formData.get("proof");

    if (!appId || !apps.some((a) => a.id === appId)) {
      return NextResponse.json({ error: "Invalid app" }, { status: 400 });
    }
    if (!buyerName || !buyerContact) {
      return NextResponse.json({ error: "Name and contact are required" }, { status: 400 });
    }
    if (!(proof instanceof File) || proof.size === 0) {
      return NextResponse.json({ error: "Proof of payment is required" }, { status: 400 });
    }
    if (proof.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }
    if (!proof.type.startsWith("image/")) {
      return NextResponse.json({ error: "Proof must be an image" }, { status: 400 });
    }

    const id = randomUUID();
    const reference = makeReference(id);
    const proofUrl = await saveProof(proof, id);
    const now = new Date().toISOString();

    const order: Order = {
      id,
      reference,
      appId,
      buyerName,
      buyerContact,
      proofUrl,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };

    await addOrder(order);
    return NextResponse.json({ id: order.id, reference: order.reference, status: order.status }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
