"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Order = {
  id: string;
  appId: string;
  buyerName: string;
  buyerContact: string;
  proofUrl: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export default function AdminPage() {
  const [key, setKey] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadOrders() {
    setError("");
    setLoading(true);
    const res = await fetch("/api/orders", {
      headers: { "x-admin-key": key },
      cache: "no-store",
    });
    setLoading(false);
    if (!res.ok) {
      setError("Mali ang admin key.");
      return;
    }
    const data = await res.json();
    setOrders(data.orders || []);
  }

  async function updateStatus(id: string, status: "approved" | "rejected") {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": key,
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setError("Hindi na-update ang status.");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto max-w-5xl space-y-6">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle>Admin — Payment Verification</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row">
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Admin key"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
            />
            <Button
              onClick={loadOrders}
              disabled={loading || !key}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? "Loading..." : "Load orders"}
            </Button>
          </CardContent>
        </Card>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="border-border bg-card">
              <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base">{order.buyerName}</CardTitle>
                  <p className="text-sm text-muted-foreground">{order.buyerContact}</p>
                  <p className="mt-1 text-xs text-muted-foreground">App: {order.appId}</p>
                </div>
                <Badge variant="outline" className="border-border">
                  {order.status}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <a href={order.proofUrl} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={order.proofUrl}
                    alt="Proof of payment"
                    className="max-h-72 w-auto rounded-md border border-border object-contain"
                  />
                </a>
                <div className="flex gap-3">
                  <Button
                    size="sm"
                    onClick={() => updateStatus(order.id, "approved")}
                    disabled={order.status === "approved"}
                    className="bg-green-600 text-white hover:bg-green-600/90"
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatus(order.id, "rejected")}
                    disabled={order.status === "rejected"}
                    className="border-border"
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">Walang orders na naka-load.</p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
