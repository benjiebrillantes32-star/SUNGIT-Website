"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/LanguageProvider";

type Status = "pending" | "approved" | "rejected";

export function StatusPoller({ orderId }: { orderId: string }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<Status>("pending");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
      if (!active) return;
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (data.status) setStatus(data.status);
      setLoading(false);
    }
    load();
    const timer = setInterval(load, 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [orderId]);

  if (notFound) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
        <div className="flex w-full max-w-md flex-col gap-3">
          <div className="flex justify-end">
            <LanguageSwitcher compact />
          </div>
          <Card className="w-full border-border bg-card">
            <CardHeader>
              <CardTitle>{t("orderNotFound")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                {t("backToApps")}
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      <div className="flex w-full max-w-md flex-col gap-3">
        <div className="flex justify-end">
          <LanguageSwitcher compact />
        </div>

        <Card className="w-full border-border bg-card">
          <CardHeader>
            <Badge variant="outline" className="mb-2 w-fit border-border text-muted-foreground">
              {t("orderLabel", { id: orderId.slice(0, 8) })}
            </Badge>
            <CardTitle className="flex items-center gap-2 text-2xl">
              {status === "approved" ? (
                <>
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                  {t("successPayment")}
                </>
              ) : status === "rejected" ? (
                <>
                  <XCircle className="h-6 w-6 text-destructive" />
                  {t("paymentRejected")}
                </>
              ) : (
                <>
                  <Clock className="h-6 w-6 text-primary" />
                  {t("waitingVerification")}
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <p className="text-sm text-muted-foreground">{t("statusLoading")}</p>
            ) : status === "approved" ? (
              <p className="text-sm text-muted-foreground">{t("statusApprovedDesc")}</p>
            ) : status === "rejected" ? (
              <p className="text-sm text-muted-foreground">{t("statusRejectedDesc")}</p>
            ) : (
              <p className="text-sm text-muted-foreground">{t("statusPendingDesc")}</p>
            )}
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
            >
              {t("backToApps")}
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
