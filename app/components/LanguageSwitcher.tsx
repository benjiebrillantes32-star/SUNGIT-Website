"use client";

import { Languages } from "lucide-react";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();

  return (
    <label
      className={`inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] ${
        compact ? "px-2.5 py-1" : "px-3 py-1.5"
      } text-xs text-[#DCE3EE]`}
    >
      <Languages className="h-3.5 w-3.5 shrink-0 text-[#539DB6]" />
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        aria-label="Language"
        className="bg-transparent text-xs text-[#DCE3EE] outline-none"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code} className="bg-[#1A1D29] text-white">
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
