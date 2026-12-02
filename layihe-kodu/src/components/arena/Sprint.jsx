import { useEffect, useMemo, useRef, useState } from "react";
import { words } from "@/data/words";
import { rng, shuffleWith } from "@/lib/challenge";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";
import Countdown from "@/components/arena/Countdown";
import { useStore } from "@/lib/store";

const DURATION = 60;

// Eyni toxum = eyni suallar ardıcıllığı (dostlar eyni kartlarla yarışır)
function buildQuestions(seed) {
  const rand = rng(seed);
  const qs = [];
  while (qs.length < 80) {
    for (const w of shuffleWith(words, rand)) {
      const others = shuffleWith(words.filter((x) => x !== w), rand).slice(0, 3);
      qs.push({ word: w, options: shuffleWith([w, ...others], rand) });
    }
  }
  return qs;
}

export default function Sprint({ seed, onFinish }) {
  const { recordAnswer } = useStore();
  const questions = useMemo(() => buildQuestions(seed), [seed]);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(DURATION);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [flash, setFlash] = useState(null); // {opt, ok}
  const endAt = useRef(0);
  const done = useRef(false);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const stats = useRef({ score: 0, correct: 0, answered: 0 });

  useEffect(() => {
    if (!started) return;
    endAt.current = Date.now() + DURATION * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, (endAt.current - Date.now()) / 1000);
      setLeft(s);
      if (s <= 0 && !done.current) {
        done.current = true;
        clearInterval(t);
        finishRef.current(stats.current);
      }
    }, 100);
    return () => clearInterval(t);
  }, [started]);

  const q = questions[i];

  const answer = (opt) => {
    if (flash || done.current) return;
    const ok = opt === q.word;
    recordAnswer(q.word.de, ok);
    const gained = ok ? 10 + (streak >= 2 ? 5 : 0) : 0;
    const nextScore = score + gained;
    stats.current = { score: nextScore, correct: correct + (ok ? 1 : 0), answered: stats.current.answered + 1 };
    setScore(nextScore);
    setCorrect((c) => c + (ok ? 1 : 0));
    setStreak(ok ? streak + 1 : 0);
    setFlash({ opt, ok });
    if (ok) speak(q.word.de);
    setTimeout(() => {
      setFlash(null);
      setI((n) => n + 1);
    }, ok ? 280 : 650);
  };

  if (!started) return <Countdown onDone={() => setStarted(true)} />;

  const pct = (left / DURATION) * 100;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <span className={cn("font-display text-4xl font-bold tabular-nums", left < 10 ? "text-rose-deep" : "text-lilac-deep")}>
          ⏱ {Math.ceil(left)}
        </span>
        <span className="flex items-center gap-2">
          {streak >= 2 && <span className="animate-pop-in rounded-full bg-rose-soft px-3 py-1 text-sm font-extrabold text-rose-deep">🔥 x{streak}</span>}
          <span className="rounded-full bg-sun-soft px-4 py-1.5 font-display text-2xl font-bold text-sun-deep tabular-nums">{score}</span>
        </span>
      </div>
      <div className="mt-3 h-4 overflow-hidden rounded-full bg-white">
        <div
          className={cn("h-full rounded-full transition-[width] duration-100", left < 10 ? "bg-rose-deep" : "bg-gradient-to-r from-mint to-mint-deep")}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div key={i} className="mt-6 animate-pop-in rounded-[2rem] bg-white p-6 text-center shadow-soft sm:p-8">
        <div className="text-7xl">{q.word.emoji}</div>
        <p className="mt-3 font-display text-3xl font-bold text-rose-deep">{q.word.az}</p>
        <p className="text-sm font-bold text-ink-soft">Almanca hansıdır?</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {q.options.map((o) => (
            <button
              key={o.de}
              onClick={() => answer(o)}
              className={cn(
                "rounded-2xl px-3 py-4 font-display text-lg font-semibold ring-2 transition sm:text-xl",
                !flash && "bg-sky-soft text-sky-deep ring-sky hover:-translate-y-0.5 hover:ring-sky-deep active:scale-95",
                flash && o === q.word && "bg-mint text-mint-deep ring-mint-deep",
                flash && !flash.ok && o === flash.opt && "animate-[shake_.4s] bg-rose-soft text-rose-deep ring-rose-deep",
                flash && o !== q.word && o !== flash.opt && "bg-cream text-ink-soft opacity-50 ring-transparent"
              )}
            >
              {o.de}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
