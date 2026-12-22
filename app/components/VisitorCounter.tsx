"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem("sungit_vid");
  if (!id) {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem("sungit_vid", id);
  }
  return id;
}

export function VisitorCounter() {
  const { t } = useLanguage();
  const [visits, setVisits] = useState<number | null>(null);
  const [online, setOnline] = useState<number | null>(null);

  useEffect(() => {
    const visitorId = getVisitorId();
    const alreadyCounted = window.sessionStorage.getItem("sungit_counted") === "1";

    async function ping(countVisit: boolean) {
      try {
        const res = await fetch("/api/stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visitorId, countVisit }),
        });
        if (res.ok) {
          const data = await res.json();
          setVisits(Number(data.visits) || 0);
          setOnline(Number(data.online) || 0);
        }
      } catch {
        // ignore
      }
    }

    ping(!alreadyCounted);
    window.sessionStorage.setItem("sungit_counted", "1");

    const interval = window.setInterval(() => ping(false), 60000);
    return () => window.clearInterval(interval);
  }, []);

  if (visits === null || online === null) return null;

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#B8C0CE]">
      <span className="inline-flex items-center gap-1.5">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#4ADE80]" />
        </span>
        <span className="text-emerald-300">{online}</span>
        <span className="text-[#9AA3B2]">{t("online")}</span>
      </span>
      <span className="h-3 w-px bg-white/10" />
      <span className="inline-flex items-center gap-1.5">
        <Eye className="h-3.5 w-3.5 text-[#7CC2D8]" />
        <span className="text-[#DCE3EE]">{visits.toLocaleString()}</span>
        <span className="text-[#9AA3B2]">{t("visits")}</span>
      </span>
    </div>
  );
}
