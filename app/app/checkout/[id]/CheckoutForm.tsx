"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { QrCode, Send, Upload } from "lucide-react";
import { telegramUrl, qrImagePath, currency, type AppItem } from "@/lib/config";

export function CheckoutForm({ app }: { app: AppItem }) {
  const router = useRouter();
  const [buyerName, setBuyerName] = useState("");
  const [buyerContact, setBuyerContact] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrError, setQrError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!buyerName.trim() || !buyerContact.trim()) {
      setError("Ilagay ang pangalan at contact.");
      return;
    }
    if (!file) {
      setError("I-upload ang proof of payment.");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("appId", app.id);
    formData.append("buyerName", buyerName.trim());
    formData.append("buyerContact", buyerContact.trim());
    formData.append("proof", file);

    const res = await fetch("/api/orders", { method: "POST", body: formData });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Hindi na-submit. Subukan ulit.");
      return;
    }
    router.push(`/status/${data.id}`);
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader>
            <Badge variant="outline" className="mb-3 w-fit border-border text-muted-foreground">
              Checkout
            </Badge>
            <CardTitle className="text-2xl">{app.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{app.tagline}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed text-muted-foreground">{app.description}</p>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Price</p>
              <p className="mt-1 text-3xl font-semibold">
                {currency} {app.price.toLocaleString()}
              </p>
            </div>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <Send className="h-4 w-4" />
              Message sa Telegram
            </a>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode className="h-5 w-5 text-primary" />
              Payment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex min-h-[200px] items-center justify-center rounded-lg border border-border bg-background p-4">
              {qrError ? (
                <p className="text-center text-sm text-muted-foreground">
                  Ilagay ang QR image sa <code className="text-foreground">public/qr.png</code>
                </p>
              ) : (
                <img
                  src={qrImagePath}
                  alt="Payment QR"
                  className="max-h-56 w-auto rounded"
                  onError={() => setQrError(true)}
                />
              )}
            </div>
            <p className="mb-6 text-sm text-muted-foreground">
              I-scan ang QR, bayaran ang eksaktong halaga, tapos i-upload ang screenshot ng payment.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-muted-foreground">Pangalan</label>
                <input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                  placeholder="Juan Dela Cruz"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-muted-foreground">Telegram / Contact</label>
                <input
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                  placeholder="@username o number"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-muted-foreground">Proof of payment</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-border bg-background px-3 py-3 text-sm text-muted-foreground hover:border-primary">
                  <Upload className="h-4 w-4" />
                  <span>{file ? file.name : "Pumili ng screenshot"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {loading ? "Sinusubmit..." : "Submit proof"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
