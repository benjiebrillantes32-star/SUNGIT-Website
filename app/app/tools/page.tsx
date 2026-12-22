"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlexusBackground } from "@/components/PlexusBackground";

const LS_KEY = "sungit_plexus_cfg";
const EVT = "sungit-plexus-update";

type Cfg = { brightness: number; speed: number };

function clampCfg(cfg: Partial<Cfg>): Cfg {
  return {
    brightness: Math.min(2.5, Math.max(0.5, Number(cfg.brightness) || 1.6)),
    speed: Math.min(3, Math.max(0.25, Number(cfg.speed) || 1.0)),
  };
}

export default function ToolsPage() {
  const [key, setKey] = useState("");
  const [brightness, setBrightness] = useState(1.6);
  const [speed, setSpeed] = useState(1.0);
  const [status, setStatus] = useState("Preview live — pindutin ang Save para i-publish.");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LS_KEY);
      if (raw) {
        const c = clampCfg(JSON.parse(raw));
        setBrightness(c.brightness);
        setSpeed(c.speed);
      }
    } catch {
      // ignore
    }
    fetch("/api/plexus", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          const c = clampCfg(data);
          setBrightness(c.brightness);
          setSpeed(c.speed);
          try {
            window.localStorage.setItem(LS_KEY, JSON.stringify(c));
          } catch {
            // ignore
          }
          window.dispatchEvent(new CustomEvent(EVT, { detail: c }));
        }
      })
      .catch(() => {});
  }, []);

  function applyLocal(nextBrightness: number, nextSpeed: number) {
    const cfg = clampCfg({ brightness: nextBrightness, speed: nextSpeed });
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(EVT, { detail: cfg }));
  }

  async function save() {
    setError(false);
    if (!key.trim()) {
      setStatus("Ilagay muna ang Admin Key.");
      setError(true);
      return;
    }
    setSaving(true);
    setStatus("Saving...");
    try {
      const res = await fetch("/api/plexus", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": key.trim(),
        },
        body: JSON.stringify({ brightness, speed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data.error || "Save failed.");
        setError(true);
      } else {
        const c = clampCfg(data);
        setBrightness(c.brightness);
        setSpeed(c.speed);
        applyLocal(c.brightness, c.speed);
        setStatus(`Saved — brightness ${c.brightness.toFixed(2)}×, speed ${c.speed.toFixed(2)}×`);
      }
    } catch (e) {
      setStatus(`Save error: ${e instanceof Error ? e.message : "unknown"}`);
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <PlexusBackground />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/20 via-background/55 to-background" />

      <header className="relative z-10 border-b border-white/10 bg-background/55 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to store
          </Link>
          <span className="font-heading text-sm font-bold tracking-tight">Sungit Tools</span>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-3xl px-5 py-10">
        <Badge
          variant="outline"
          className="mb-4 gap-2 border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9AA3B2]"
        >
          <SlidersHorizontal className="h-3 w-3 text-[#FF5F21]" />
          Plexus controls
        </Badge>

        <Card className="border-white/10 bg-[#1E2230]/90 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-heading text-xl">Plexus Background</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-[#DCE3EE]">Brightness</span>
                <span className="font-mono text-[#FFB38A]">{brightness.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.05}
                value={brightness}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setBrightness(v);
                  applyLocal(v, speed);
                }}
                className="w-full accent-[#FF5F21]"
              />
              <p className="mt-1 text-[11px] text-[#9AA3B2]">0.50 = mahina, 2.50 = pinakamatingkad</p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-[#DCE3EE]">Speed</span>
                <span className="font-mono text-[#7CC2D8]">{speed.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={3}
                step={0.05}
                value={speed}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setSpeed(v);
                  applyLocal(brightness, v);
                }}
                className="w-full accent-[#539DB6]"
              />
              <p className="mt-1 text-[11px] text-[#9AA3B2]">0.25 = mabagal, 3.00 = mabilis</p>
            </div>

            <div className="border-t border-white/10 pt-4">
              <label className="mb-1 block text-xs uppercase tracking-wider text-[#9AA3B2]">
                Admin Key
              </label>
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Admin key"
                className="w-full rounded-lg border border-white/10 bg-[#1A1D29] px-3 py-2 text-sm text-foreground outline-none focus:border-[#FF5F21]/60"
              />
            </div>

            <p className={`text-xs ${error ? "text-red-300" : "text-[#7CC2D8]"}`}>{status}</p>

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={save}
                disabled={saving}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Save className="mr-1.5 h-4 w-4" />
                {saving ? "Saving..." : "Save to website"}
              </Button>
              <Button
                variant="outline"
                className="border-white/10 bg-transparent"
                onClick={() => {
                  setBrightness(1.6);
                  setSpeed(1.0);
                  applyLocal(1.6, 1.0);
                  setStatus("Reset to default preview (1.60× / 1.00×). Press Save to publish.");
                }}
              >
                Reset default
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
