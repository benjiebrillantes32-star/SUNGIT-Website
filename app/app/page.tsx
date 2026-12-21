import Link from "next/link";
import { ArrowUpRight, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apps, telegramUrl, currency } from "@/lib/config";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <span className="text-lg font-semibold tracking-tight">SUNGIT.</span>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Send className="h-4 w-4" />
            Telegram
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-20 pb-16">
        <Badge variant="outline" className="mb-6 border-border text-muted-foreground">
          Apps for sale
        </Badge>
        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
          Practical apps. Straightforward payment.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
          Piliin ang app, bayaran via QR, i-upload ang proof, at hintayin ang confirmation.
        </p>
      </section>

      <section className="border-t border-border/60 bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-3">
            {apps.map((app) => (
              <Card key={app.id} className="flex flex-col border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-xl">{app.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{app.tagline}</p>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-6">
                  <p className="text-sm leading-relaxed text-muted-foreground">{app.description}</p>
                  <div className="space-y-4">
                    <p className="text-2xl font-semibold">
                      {currency} {app.price.toLocaleString()}
                    </p>
                    <Link
                      href={`/checkout/${app.id}`}
                      className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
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
    </main>
  );
}
