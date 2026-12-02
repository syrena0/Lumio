import { useEffect, useRef, useState } from "react";
import { useVocabulary } from "@/lib/vocab";
import { cn } from "@/lib/utils";

// Rəqəmi əvvəlki dəyərdən yenisinə hamar sayır (ilk dəfə 0-dan)
export function AnimatedNumber({ value, duration = 1200, className }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    const b = value;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || a === b) {
      from.current = b;
      setShown(b);
      return;
    }
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      const v = Math.round(a + (b - a) * eased);
      setShown(v);
      from.current = v;
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value, duration]);

  return <span className={cn("tabular-nums", className)}>{shown.toLocaleString("az-AZ")}</span>;
}

// Söz bazasındakı unikal sözlərin real sayı
export default function WordCounter({ className }) {
  const { words, status, error, reload } = useVocabulary();
  const [bump, setBump] = useState(false);
  const prev = useRef(null);

  useEffect(() => {
    if (status !== "ready") return;
    if (prev.current !== null && words.length > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 900);
      prev.current = words.length;
      return () => clearTimeout(t);
    }
    prev.current = words.length;
  }, [words.length, status]);

  return (
    <div className={cn("flex flex-col items-center text-center", className)} aria-live="polite" aria-busy={status === "loading"}>
      {status === "loading" && (
        <div className="flex flex-col items-center" role="status">
          <span className="h-20 w-40 animate-pulse rounded-3xl bg-lilac-soft sm:h-24 sm:w-48" />
          <span className="sr-only">Söz sayı yüklənir</span>
        </div>
      )}

      {status === "error" && (
        <div className="rounded-3xl bg-rose-soft px-6 py-4 font-bold text-rose-deep" role="alert">
          Söz sayını yükləmək olmadı.
          <button onClick={reload} className="ml-2 underline">Yenidən cəhd et</button>
          {error && <span className="sr-only">{error}</span>}
        </div>
      )}

      {status === "ready" && (
        <>
          <span
            className={cn(
              "font-display text-7xl font-bold leading-none text-lilac-deep transition-transform duration-300 sm:text-8xl",
              bump && "scale-110 text-mint-deep"
            )}
          >
            <AnimatedNumber value={words.length} />
          </span>
          <span className="mt-2 font-display text-xl font-semibold text-ink-soft">alman sözü</span>
        </>
      )}
    </div>
  );
}
