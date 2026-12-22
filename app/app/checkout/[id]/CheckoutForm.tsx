"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Maximize2, QrCode, Send, ShieldCheck, Upload, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/LanguageProvider";
import { telegramUrl, qrImagePath, currency, type AppItem } from "@/lib/config";

export function CheckoutForm({ app }: { app: AppItem }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [buyerName, setBuyerName] = useState("");
  const [buyerContact, setBuyerContact] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrError, setQrError] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!buyerName.trim() || !buyerContact.trim()) {
      setError(t("errorNameContact"));
      return;
    }
    if (!file) {
      setError(t("errorProof"));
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
      setError(data.error || t("submitError"));
      return;
    }
    router.push(`/status/${data.id}`);
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto mb-4 flex max-w-5xl justify-end">
        <LanguageSwitcher compact />
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader>
            <Badge variant="outline" className="mb-3 w-fit border-border text-muted-foreground">
              {t("checkoutLabel")}
            </Badge>
            <CardTitle className="text-2xl">{app.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{app.tagline}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed text-muted-foreground">{app.description}</p>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                {t("priceLabel")}
              </p>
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
              {t("telegramMessage")}
            </a>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode className="h-5 w-5 text-primary" />
              {t("paymentLabel")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-3 flex min-h-[200px] items-center justify-center rounded-lg border border-border bg-background p-4">
              {qrError ? (
                <p className="text-center text-sm text-muted-foreground">
                  {t("qrImageMissing")}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="group relative flex items-center justify-center rounded-lg outline-none"
                  aria-label={t("enlargeQr")}
                >
                  <img
                    src={qrImagePath}
                    alt="Payment QR"
                    className="max-h-56 w-auto rounded transition-transform duration-200 group-hover:scale-[1.03]"
                    onError={() => setQrError(true)}
                  />
                  <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[10px] font-medium text-white opacity-90 backdrop-blur-sm">
                    <Maximize2 className="h-3 w-3" />
                    {t("enlargeBadge")}
                  </span>
                </button>
              )}
            </div>

            {!qrError && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setZoomOpen(true)}
                className="mb-4 w-full border-border bg-transparent text-xs text-foreground hover:bg-secondary"
              >
                <Maximize2 className="mr-1.5 h-3.5 w-3.5 text-primary" />
                {t("enlargeQr")}
              </Button>
            )}

            <p className="mb-6 text-sm text-muted-foreground">{t("enlargeHint")}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-muted-foreground">
                  {t("nameLabel")}
                </label>
                <input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                  placeholder={t("namePlaceholder")}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-muted-foreground">
                  {t("contactLabel")}
                </label>
                <input
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                  placeholder={t("contactPlaceholder")}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-muted-foreground">
                  {t("proofLabel")}
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-border bg-background px-3 py-3 text-sm text-muted-foreground hover:border-primary">
                  <Upload className="h-4 w-4" />
                  <span>{file ? file.name : t("chooseScreenshot")}</span>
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
                {loading ? t("submitting") : t("submitProof")}
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1">
                <ShieldCheck className="h-3 w-3 text-primary" />
                {t("trustVerified")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1">
                <Send className="h-3 w-3 text-primary" />
                {t("trustSupport")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1">
                <CheckCircle2 className="h-3 w-3 text-primary" />
                {t("trustManual")}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {zoomOpen && !qrError ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Payment QR Code"
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-card p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-background/80 text-muted-foreground transition hover:text-foreground"
              aria-label={t("close")}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-3 pr-10">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#539DB6]">
                {t("scanToPay")}
              </p>
              <p className="mt-1 text-lg font-semibold">{app.name}</p>
              <p className="text-xl font-bold text-primary">
                {currency} {app.price.toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-center rounded-xl bg-white p-3">
              <img
                src={qrImagePath}
                alt="Payment QR Enlarged"
                className="max-h-[65vh] w-full object-contain"
              />
            </div>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              {t("zoomInstruction")}
            </p>

            <Button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="mt-4 w-full bg-secondary text-foreground hover:bg-secondary/80"
            >
              {t("close")}
            </Button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
