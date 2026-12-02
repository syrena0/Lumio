import { useRef } from "react";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const articleTone = {
  der: "bg-sky-soft text-sky-deep ring-sky",
  die: "bg-rose-soft text-rose-deep ring-rose",
  das: "bg-mint-soft text-mint-deep ring-mint",
};

const categoryBadge = {
  new: { label: "Yeni", tone: "bg-lilac-soft text-lilac-deep" },
  learned: { label: "Öyrənilib", tone: "bg-mint-soft text-mint-deep" },
  review: { label: "Təkrarlamalı", tone: "bg-rose-soft text-rose-deep" },
};

/*
  3D çevrilən söz kartı.
  Klik / toxunma / Enter / Boşluq → çevir. Sola-sağa sürüşdürmə → növbəti/əvvəlki.
*/
export default function Flashcard({ word, flipped, onFlip, onSwipe, category = "new" }) {
  const touch = useRef(null);
  const badge = categoryBadge[category];

  const onTouchStart = (e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      e.preventDefault();
      onSwipe?.(dx < 0 ? 1 : -1);
    }
  };

  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <div className="group mx-auto aspect-[4/5] w-full max-w-sm [perspective:1400px] sm:aspect-[5/4] sm:max-w-xl">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? `${word.label}: ${word.az}. Ön üzə qayıtmaq üçün bas` : `${word.label}. Tərcüməni görmək üçün bas`}
        onClick={onFlip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onFlip();
          }
        }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className={cn(
          "relative h-full w-full cursor-pointer select-none rounded-[2.25rem] transition-transform duration-700 [transform-style:preserve-3d] [transition-timing-function:cubic-bezier(.3,1.3,.5,1)]",
          flipped ? "[transform:rotateY(180deg)]" : "group-hover:[transform:rotateY(8deg)_rotateX(3deg)]"
        )}
      >
        {/* ÖN ÜZ */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[2.25rem] bg-gradient-to-br from-white via-white to-lilac-soft p-6 shadow-soft ring-1 ring-lilac/20 [backface-visibility:hidden]">
          <span className={cn("absolute left-5 top-5 rounded-full px-3 py-1 text-xs font-extrabold", badge.tone)}>{badge.label}</span>
          <button
            onClick={stop(() => speak(word.label))}
            className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-sky-soft text-2xl text-sky-deep shadow-sm transition hover:scale-110"
            aria-label={`${word.label} sözünü dinlə`}
          >
            🔊
          </button>

          <span className="text-7xl drop-shadow-sm transition-transform duration-300 group-hover:scale-110 sm:text-8xl" aria-hidden="true">
            {word.emoji}
          </span>
          {word.article && (
            <span className={cn("mt-5 rounded-full px-4 py-1 font-display text-lg font-semibold ring-2", articleTone[word.article])}>
              {word.article}
            </span>
          )}
          <span className="mt-2 text-center font-display text-4xl font-bold text-ink sm:text-5xl">{word.de}</span>
          <span className="absolute bottom-5 flex items-center gap-1.5 text-sm font-bold text-ink-soft/80">
            <span className="animate-[wiggle_2.4s_ease-in-out_infinite]">👆</span> Kartı çevirmək üçün bas
          </span>
        </div>

        {/* ARXA ÜZ */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[2.25rem] bg-gradient-to-br from-rose-soft via-white to-sun-soft p-6 text-center shadow-soft ring-1 ring-rose/30 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="text-sm font-extrabold uppercase tracking-wider text-rose-deep/70">Azərbaycanca</span>
          <span className="mt-1 font-display text-4xl font-bold text-rose-deep sm:text-5xl">{word.az}</span>
          <button
            onClick={stop(() => speak(word.az, "az-AZ"))}
            className="mt-2 rounded-full bg-rose-soft px-3 py-1 text-sm font-bold text-rose-deep hover:bg-rose/40"
            aria-label="Azərbaycanca dinlə"
          >
            🔊 Dinlə
          </button>
          {word.say && (
            <span className="mt-3 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-ink-soft">
              Tələffüz: <span className="text-sky-deep">[{word.say}]</span>
            </span>
          )}
          {word.ex && (
            <div className="mt-5 w-full max-w-sm rounded-3xl bg-white/80 p-4 text-left">
              <div className="flex items-start justify-between gap-3">
                <p className="font-display text-lg font-semibold text-sky-deep">{word.ex.de}</p>
                <button
                  onClick={stop(() => speak(word.ex.de))}
                  className="shrink-0 rounded-full bg-sky-soft px-3 py-1 text-sm font-bold text-sky-deep hover:bg-sky/40"
                  aria-label="Nümunə cümləyə qulaq as"
                >
                  🔊 Dinlə
                </button>
              </div>
              <p className="mt-1 text-sm font-semibold text-ink-soft">{word.ex.az}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
