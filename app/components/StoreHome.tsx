"use client";

import Link from "next/link";
import { ArrowUpRight, Check, QrCode, Send, ShieldCheck, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlexusBackground } from "@/components/PlexusBackground";
import { VisitorCounter } from "@/components/VisitorCounter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/LanguageProvider";
import type { AppItem } from "@/lib/config";
import { telegramUrl, currency } from "@/lib/config";

function splitFeatures(description: string): string[] {
  return description
    .split(/\r?\n|[|•]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function featureTone(item: string, index: number): string {
  const up = item.toUpperCase();
  if (
    up.includes("BYPASS") ||
    up.includes("VIP") ||
    up.includes("SVIP") ||
    up.includes("EMOJI") ||
    up.includes("TOOLS") ||
    up.includes("MOD") ||
    up.includes("REQUEST")
  ) {
    return "border-[#FF5F21]/35 bg-[#FF5F21]/10 text-[#FFB38A]";
  }
  if (
    up.includes("WORKING") ||
    up.includes("CANARY") ||
    up.includes("ANDROID") ||
    up.includes("TUTORIAL") ||
    up.includes("ACCESS") ||
    up.includes("100%")
  ) {
    return "border-[#539DB6]/35 bg-[#539DB6]/10 text-[#9ED6E6]";
  }
  return index % 2 === 0
    ? "border-[#539DB6]/35 bg-[#539DB6]/10 text-[#9ED6E6]"
    : "border-[#FF5F21]/35 bg-[#FF5F21]/10 text-[#FFB38A]";
}

function FeatureList({ description }: { description: string }) {
  const items = splitFeatures(description);
  if (items.length <= 1) {
    return (
      <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span
          key={`${item}-${i}`}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition-colors ${featureTone(item, i)}`}
        >
          <Check className="h-3 w-3 shrink-0 opacity-80" />
          {item}
        </span>
      ))}
    </div>
  );
}

export function StoreHome({ apps }: { apps: AppItem[] }) {
  const { t } = useLanguage();

  const scrollToApps = () => {
    document.getElementById("apps")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const chipClass =
    "inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#B8C0CE] transition-all duration-200 hover:border-[#539DB6]/50 hover:bg-white/[0.07] hover:text-white active:scale-[0.97]";

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <PlexusBackground />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(83,157,182,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,95,33,0.10),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/20 via-background/55 to-background" />

      <header className="relative z-10 border-b border-white/10 bg-background/55 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_20px_rgba(255,95,33,0.15)]">
              <Store className="h-5 w-5" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#539DB6]">
                {t("welcome")}
              </span>
              <span className="font-heading mt-1 text-sm font-bold tracking-tight sm:text-lg">
                <span className="bg-gradient-to-r from-white via-white to-[#FFB38A] bg-clip-text text-transparent">
                  Sungit Official Store
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <a
              href={telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-[#539DB6]/40 hover:text-foreground sm:px-3.5 sm:py-2 sm:text-sm"
            >
              <Send className="h-3.5 w-3.5 text-[#539DB6]" />
              <span className="hidden sm:inline">Telegram</span>
            </a>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-5 pt-16 pb-14 sm:px-6 sm:pt-24 sm:pb-20">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Badge
            variant="outline"
            className="gap-2 border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9AA3B2]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF5F21] shadow-[0_0_8px_#FF5F21]" />
            {t("heroBadge")}
          </Badge>
          <VisitorCounter />
        </div>

        <h1 className="font-heading max-w-4xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
          {t("heroTitle1")}{" "}
          <span className="bg-gradient-to-r from-[#FF5F21] via-[#FF8A4C] to-[#FFD0B0] bg-clip-text text-transparent">
            {t("heroTitle2")}
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("heroDesc")}
        </p>

        <div className="mt-8 flex flex-wrap gap-2.5">
          <button type="button" onClick={scrollToApps} className={chipClass}>
            <QrCode className="h-3.5 w-3.5 text-[#7CC2D8]" />
            {t("highlightQr")}
          </button>

          <button type="button" onClick={scrollToApps} className={chipClass}>
            <ShieldCheck className="h-3.5 w-3.5 text-[#7CC2D8]" />
            {t("highlightProof")}
          </button>

          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            className={chipClass}
          >
            <Send className="h-3.5 w-3.5 text-[#7CC2D8]" />
            {t("highlightTelegram")}
          </a>
        </div>
      </section>

      <section id="apps" className="relative z-10 scroll-mt-6 border-t border-white/10 bg-card/55 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-heading text-xs font-medium uppercase tracking-[0.2em] text-[#9AA3B2] sm:text-sm">
              {t("availableApps")}
            </h2>
            <span className="text-xs text-muted-foreground">
              {t("productsCount", { count: apps.length })}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {apps.map((app, index) => (
              <Card
                key={app.id}
                className="group relative flex flex-col overflow-hidden border-white/10 bg-[#1E2230]/90 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF5F21]/40 hover:shadow-[0_0_32px_rgba(255,95,33,0.12)]"
              >
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#539DB6]/70 to-transparent" />
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#FF5F21]/10 blur-3xl transition-opacity duration-300 group-hover:opacity-100 opacity-60" />

                <CardHeader className="pb-3">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold tracking-widest text-[#7CC2D8]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#4ADE80]" />
                      {t("available")}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {app.iconUrl ? (
                      <img
                        src={app.iconUrl}
                        alt={app.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-white/10 bg-[#242834] object-cover shadow-[0_0_16px_rgba(255,95,33,0.22)]"
                      />
                    ) : null}

                    <CardTitle className="font-heading text-xl font-bold leading-tight tracking-tight sm:text-2xl">
                      <span className="relative inline-block">
                        <span
                          aria-hidden="true"
                          className="title-glow-aura pointer-events-none absolute -inset-x-4 -inset-y-2 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(255,95,33,0.55),rgba(255,138,76,0.25)_45%,transparent_75%)] blur-xl"
                        />
                        <span className="title-glow-text relative bg-gradient-to-r from-white via-[#FFF3EA] to-[#FFB38A] bg-clip-text text-transparent">
                          {app.name}
                        </span>
                      </span>
                      <span className="mt-2 block h-[2px] w-16 rounded-full bg-gradient-to-r from-[#FF5F21] via-[#FF8A4C] to-transparent shadow-[0_0_12px_rgba(255,95,33,0.65)] transition-all duration-300 group-hover:w-24 group-hover:shadow-[0_0_18px_rgba(255,95,33,0.85)]" />
                    </CardTitle>
                  </div>

                  <p className="mt-2 text-sm font-medium leading-snug text-[#7CC2D8]">
                    {app.tagline}
                  </p>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col justify-between gap-6 pt-2">
                  <FeatureList description={app.description} />

                  <div className="space-y-4 border-t border-white/5 pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#539DB6]">
                        {currency}
                      </span>
                      <span className="font-heading text-3xl font-bold tracking-tight text-white">
                        {app.price.toLocaleString()}
                      </span>
                    </div>

                    <Link
                      href={`/checkout/${app.id}`}
                      className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:bg-primary/90 hover:shadow-[0_0_24px_rgba(255,95,33,0.3)] active:scale-[0.98]"
                    >
                      {t("buyNow")} <ArrowUpRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 bg-background/40 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs leading-relaxed tracking-wide text-[#9AA3B2]">
            © 2026{" "}
            <span className="font-semibold text-[#F4F5F7]">Sungit Official Store</span>
            <span className="mx-1.5 text-white/20">•</span>
            <span className="font-medium text-[#7CC2D8]">{t("footerRights")}</span>
          </p>

          <p className="text-xs leading-relaxed tracking-wide text-[#9AA3B2]">
            {t("footerDesigned")}{" "}
            <span className="font-heading font-semibold bg-gradient-to-r from-[#FF5F21] via-[#FF8A4C] to-[#FFB38A] bg-clip-text text-transparent">
              SUNGIT
            </span>
            <span className="mx-2 text-white/20">|</span>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#7CC2D8] transition-colors hover:text-white"
            >
              t.me/Sungitoff
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
