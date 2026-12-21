import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight, QrCode, Send, ShieldCheck, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlexusBackground } from "@/components/PlexusBackground";
import { getApps } from "@/lib/apps";
import { telegramUrl, currency } from "@/lib/config";

const highlights = [
  { icon: QrCode, label: "QR Payment" },
  { icon: ShieldCheck, label: "Proof Verification" },
  { icon: Send, label: "Telegram Support" },
];

async function AppsSection() {
  await connection();
  const apps = await getApps();

  return (
    <section className="relative z-10 border-t border-white/10 bg-card/55 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-heading text-xs font-medium uppercase tracking-[0.2em] text-[#9AA3B2] sm:text-sm">
            Available Apps
          </h2>
          <span className="text-xs text-muted-foreground">{apps.length} products</span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {apps.map((app, index) => (
            <Card
              key={app.id}
              className="group relative flex flex-col overflow-hidden border-white/10 bg-[#1E2230]/85 transition hover:border-[#FF5F21]/35"
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#539DB6]/60 to-transparent" />
              <CardHeader className="pb-2">
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium tracking-widest text-[#7CC2D8]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-400/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Available
                  </span>
                </div>
                <CardTitle className="font-heading text-xl tracking-tight">
                  {app.name}
                </CardTitle>
                <p className="text-sm text-[#9AA3B2]">{app.tagline}</p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-6 pt-2">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {app.description}
                </p>
                <div className="space-y-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#539DB6]">
                      {currency}
                    </span>
                    <span className="font-heading text-2xl font-semibold text-white">
                      {app.price.toLocaleString()}
                    </span>
                  </div>
                  <Link
                    href={`/checkout/${app.id}`}
                    className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 group-hover:shadow-[0_0_24px_rgba(255,95,33,0.28)]"
                  >
                    Buy <ArrowUpRight className="ml-1 h-4 w-4" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <PlexusBackground />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(83,157,182,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,95,33,0.10),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/20 via-background/55 to-background" />

      <header className="relative z-10 border-b border-white/10 bg-background/55 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_20px_rgba(255,95,33,0.15)]">
              <Store className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[9px] font-medium uppercase tracking-[0.32em] text-[#539DB6]">
                Welcome
              </span>
              <span className="font-heading mt-1 text-sm font-semibold tracking-tight sm:text-lg">
                <span className="bg-gradient-to-r from-white via-white to-[#FFB38A] bg-clip-text text-transparent">
                  Sungit Official Store
                </span>
              </span>
            </div>
          </div>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-muted-foreground transition hover:border-[#539DB6]/40 hover:text-foreground sm:text-sm"
          >
            <Send className="h-3.5 w-3.5 text-[#539DB6]" />
            Telegram
          </a>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-5 pt-16 pb-14 sm:px-6 sm:pt-24 sm:pb-20">
        <Badge
          variant="outline"
          className="mb-6 gap-2 border-white/10 bg-white/[0.03] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#9AA3B2]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5F21] shadow-[0_0_8px_#FF5F21]" />
          Apps for sale
        </Badge>

        <h1 className="font-heading max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          Practical apps.{" "}
          <span className="bg-gradient-to-r from-[#FF5F21] via-[#FF8A4C] to-[#FFD0B0] bg-clip-text text-transparent">
            Straightforward payment.
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Piliin ang app, bayaran via{" "}
          <span className="font-medium text-[#7CC2D8]">QR</span>, i-upload ang{" "}
          <span className="font-medium text-white">proof</span>, at hintayin ang{" "}
          <span className="font-medium text-[#FF9A62]">confirmation</span>.
        </p>

        <div className="mt-8 flex flex-wrap gap-2.5">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-[#B8C0CE]"
              >
                <Icon className="h-3.5 w-3.5 text-[#7CC2D8]" />
                {item.label}
              </span>
            );
          })}
        </div>
      </section>

      <Suspense
        fallback={
          <div className="relative z-10 border-t border-white/10 py-16 text-center text-sm text-muted-foreground">
            Loading apps...
          </div>
        }
      >
        <AppsSection />
      </Suspense>

      <footer className="relative z-10 border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© 2026 Sungit Official Store</span>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            t.me/Sungitoff
          </a>
        </div>
      </footer>
    </main>
  );
}
