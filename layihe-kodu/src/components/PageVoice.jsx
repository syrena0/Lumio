import { useEffect, useRef, useState } from "react";
import { speak } from "@/lib/speech";

// Hər səhifəyə keçəndə səhifənin adı almanca səslənir və qısa müddət ekranda görünür
export const PAGE_NAMES = {
  "/": { de: "Die Startseite", az: "Ana ekran" },
  "/dersler": { de: "Die Lektionen", az: "Dərslər" },
  "/sozler": { de: "Die Wörter", az: "Sözlər" },
  "/elifba": { de: "Das Alphabet", az: "Əlifba" },
  "/qrammatika": { de: "Die Grammatik", az: "Qrammatika" },
  "/oyunlar": { de: "Die Spiele", az: "Oyunlar" },
  "/yaris": { de: "Der Wettbewerb", az: "Yarış" },
  "/dostlar": { de: "Die Freunde", az: "Dostlar" },
  "/soru": { de: "Frag Leo!", az: "Leodan soruş" },
  "/kabinet": { de: "Meine Seite", az: "Mənim səhifəm" },
  "/qarderob": { de: "Der Kleiderschrank", az: "Qarderob" },
  "/fon": { de: "Der Hintergrund", az: "Arxa plan" },
  "/haqqimizda": { de: "Über uns", az: "Haqqımızda" },
};

export default function PageVoice({ path, enabled = true }) {
  const first = useRef(true);
  const [shown, setShown] = useState(null);

  useEffect(() => {
    // İlk açılışda səs çıxmır (brauzer icazə vermir); yalnız keçidlərdə
    if (first.current) {
      first.current = false;
      return;
    }
    const n = PAGE_NAMES[path];
    if (!n || !enabled) return;
    setShown(n);
    speak(n.de);
    const t = setTimeout(() => setShown(null), 2600);
    return () => clearTimeout(t);
  }, [path, enabled]);

  if (!shown) return null;
  return (
    <div
      role="status"
      className="pointer-events-none fixed left-1/2 top-20 z-50 flex -translate-x-1/2 animate-pop-in items-center gap-3 rounded-full bg-white/95 py-2 pl-3 pr-5 shadow-soft ring-2 ring-lilac/40 backdrop-blur"
    >
      <span className="text-xl" aria-hidden="true">🔊</span>
      <span className="leading-tight">
        <span className="block font-display text-lg font-extrabold text-sky-deep">{shown.de}</span>
        <span className="block text-xs font-bold text-ink-soft">{shown.az}</span>
      </span>
    </div>
  );
}
