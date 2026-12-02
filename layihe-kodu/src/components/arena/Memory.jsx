import { useEffect, useMemo, useRef, useState } from "react";
import { words } from "@/data/words";
import { rng, shuffleWith } from "@/lib/challenge";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";
import Countdown from "@/components/arena/Countdown";
import { useStore } from "@/lib/store";

const PAIRS = 6;

function buildCards(seed) {
  const rand = rng(seed);
  const chosen = shuffleWith(words, rand).slice(0, PAIRS);
  const cards = chosen.flatMap((w, p) => [
    { key: `${p}-de`, pair: p, side: "de", text: w.de, word: w },
    { key: `${p}-az`, pair: p, side: "az", text: w.az, emoji: w.emoji, word: w },
  ]);
  return shuffleWith(cards, rand);
}

// Xal: tez bitir və az səhv et
export const memoryScore = (seconds, misses) => Math.max(50, 600 - Math.floor(seconds) * 5 - misses * 10);

export default function Memory({ seed, onFinish, countdown = true }) {
  const { recordAnswer } = useStore();
  const cards = useMemo(() => buildCards(seed), [seed]);
  const [started, setStarted] = useState(!countdown);
  const [open, setOpen] = useState([]); // açıq olan 2 kartın indeksi
  const [matched, setMatched] = useState(new Set());
  const [misses, setMisses] = useState(0);
  const [sec, setSec] = useState(0);
  const t0 = useRef(0);
  const finished = useRef(false);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    if (!started) return;
    t0.current = Date.now();
    const t = setInterval(() => setSec((Date.now() - t0.current) / 1000), 100);
    return () => clearInterval(t);
  }, [started]);

  useEffect(() => {
    if (started && matched.size === PAIRS && !finished.current) {
      finished.current = true;
      const s = (Date.now() - t0.current) / 1000;
      setTimeout(() => finishRef.current({ score: memoryScore(s, misses), seconds: Math.round(s), misses }), 500);
    }
  }, [matched, started, misses]);

  const flip = (idx) => {
    const c = cards[idx];
    if (open.length === 2 || open.includes(idx) || matched.has(c.pair)) return;
    if (c.side === "de") speak(c.text);
    const next = [...open, idx];
    setOpen(next);
    if (next.length === 2) {
      const [a, b] = next.map((k) => cards[k]);
      if (a.pair === b.pair && a.side !== b.side) {
        recordAnswer(a.word.de, true);
        setTimeout(() => {
          setMatched((m) => new Set(m).add(a.pair));
          setOpen([]);
        }, 350);
      } else {
        setMisses((m) => m + 1);
        // alman sözü səhv tərcümə ilə cütləşdirilibsə, həmin söz təkrar siyahısına düşür
        if (a.side !== b.side) recordAnswer((a.side === "de" ? a : b).word.de, false);
        setTimeout(() => setOpen([]), 750);
      }
    }
  };

  if (!started) return <Countdown onDone={() => setStarted(true)} />;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <span className="font-display text-4xl font-bold tabular-nums text-lilac-deep">⏱ {sec.toFixed(1)}</span>
        <span className="flex gap-2 text-sm font-bold">
          <span className="rounded-full bg-mint-soft px-3 py-1.5 text-mint-deep">✓ {matched.size}/{PAIRS}</span>
          <span className="rounded-full bg-rose-soft px-3 py-1.5 text-rose-deep">✗ {misses}</span>
        </span>
      </div>
      <p className="mt-1 text-sm font-semibold text-ink-soft">Mavi kartdakı alman sözünü çəhrayı kartdakı tərcüməsi ilə cütləşdir.</p>

      <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cards.map((c, idx) => {
          const isOpen = open.includes(idx) || matched.has(c.pair);
          const isMatched = matched.has(c.pair);
          return (
            <li key={c.key} className="aspect-square [perspective:800px]">
              <button
                onClick={() => flip(idx)}
                className={cn(
                  "relative h-full w-full rounded-3xl transition-transform duration-300 [transform-style:preserve-3d]",
                  isOpen && "[transform:rotateY(180deg)]"
                )}
                aria-label={isOpen ? c.text : "Bağlı kart"}
              >
                {/* arxa üz */}
                <span className="absolute inset-0 flex items-center justify-center rounded-3xl bg-gradient-to-br from-lilac to-lilac-deep text-4xl text-white shadow-soft [backface-visibility:hidden]">
                  ⭐
                </span>
                {/* ön üz */}
                <span
                  className={cn(
                    "absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-2 text-center shadow-soft ring-4 [backface-visibility:hidden] [transform:rotateY(180deg)]",
                    c.side === "de" ? "bg-sky-soft text-sky-deep ring-sky" : "bg-rose-soft text-rose-deep ring-rose",
                    isMatched && "ring-mint-deep opacity-80"
                  )}
                >
                  {c.emoji && <span className="text-3xl">{c.emoji}</span>}
                  <span className="mt-1 font-display text-base font-semibold leading-tight sm:text-lg">{c.text}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
