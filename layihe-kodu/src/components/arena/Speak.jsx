import { useEffect, useMemo, useRef, useState } from "react";
import { words } from "@/data/words";
import { rng, shuffleWith } from "@/lib/challenge";
import { speak, normText } from "@/lib/speech";
import { listen, canListen } from "@/lib/listen";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import Countdown from "@/components/arena/Countdown";

/*
  Tələffüz yarışı: uşaq sözü özü deyir. Düzgün tanınan söz xal qazandırır.
  1-ci cəhd 15, 2-ci 10, 3-cü 5 xal. "Keç" ilə növbəti sözə keçmək olar.
  Nitq tanıma yoxdursa: səs yazılır, uşaq özünü dinləyib "Düz dedim" deyir (10 xal).
*/

const ROUNDS = 8;
const POINTS = [15, 10, 5];

// İki mətnin oxşarlığı (0..1): Levenshtein məsafəsi əsasında
function closeness(a, b) {
  const s = normText(a).replace(/^(der|die|das) /, "");
  const t = normText(b).replace(/^(der|die|das) /, "");
  if (!s || !t) return 0;
  if (t.includes(s) || s.includes(t)) return 1;
  const d = Array.from({ length: s.length + 1 }, (_, i) => [i, ...Array(t.length).fill(0)]);
  for (let j = 1; j <= t.length; j++) d[0][j] = j;
  for (let i = 1; i <= s.length; i++)
    for (let j = 1; j <= t.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1));
  return 1 - d[s.length][t.length] / Math.max(s.length, t.length);
}

export const isSaidRight = (target, heard = []) => heard.some((h) => closeness(target, h) >= 0.72);

function pickWords(seed) {
  const rand = rng(seed);
  const pool = words.filter((w) => w.base && w.base.replace(/…/g, "").length <= 18 && !/…/.test(w.base));
  return shuffleWith(pool, rand).slice(0, ROUNDS);
}

export default function Speak({ seed, onFinish }) {
  const { recordAnswer } = useStore();
  const list = useMemo(() => pickWords(seed), [seed]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [tries, setTries] = useState(0);
  const [state, setState] = useState("idle"); // idle | listening | ok | miss | recorded
  const [heard, setHeard] = useState("");
  const [recUrl, setRecUrl] = useState(null);
  const stats = useRef({ score: 0, correct: 0, misses: 0 });
  const [score, setScore] = useState(0);
  const startAt = useRef(0);
  const stopRef = useRef(null);
  const supported = useMemo(() => canListen(), []);

  useEffect(() => () => stopRef.current?.(), []);
  useEffect(() => {
    if (started) startAt.current = Date.now();
  }, [started]);

  const w = list[i];

  const next = () => {
    setTries(0);
    setState("idle");
    setHeard("");
    setRecUrl(null);
    if (i + 1 >= list.length) {
      const seconds = Math.round((Date.now() - startAt.current) / 1000);
      onFinish({ ...stats.current, seconds });
    } else setI(i + 1);
  };

  const win = (pts) => {
    stats.current = { ...stats.current, score: stats.current.score + pts, correct: stats.current.correct + 1 };
    setScore(stats.current.score);
    recordAnswer(w.de, true);
    setState("ok");
    setTimeout(next, 1300);
  };

  const talk = () => {
    if (state === "listening") return stopRef.current?.();
    setState("listening");
    setHeard("");
    stopRef.current = listen({
      lang: "de-DE",
      maxMs: 4500,
      onResult: ({ text, alternatives }) => {
        const all = alternatives?.length ? alternatives : [text];
        setHeard(all[0]);
        if (isSaidRight(w.base, all) || isSaidRight(w.de, all)) win(POINTS[tries] ?? 5);
        else {
          stats.current.misses += 1;
          recordAnswer(w.de, false);
          setTries((n) => n + 1);
          setState("miss");
        }
      },
      onRecording: ({ url }) => {
        setRecUrl(url);
        setState("recorded");
      },
      onError: () => setState((s) => (s === "listening" ? "miss" : s)),
    });
  };

  if (!started) return <Countdown onDone={() => setStarted(true)} />;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <span className="rounded-full bg-white px-4 py-2 font-bold shadow-soft">Söz {i + 1} / {list.length}</span>
        <span className="rounded-full bg-sun px-4 py-2 font-display text-xl font-bold">{score} xal</span>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/70">
        <div className="h-full rounded-full bg-lilac-deep transition-all" style={{ width: `${(i / list.length) * 100}%` }} />
      </div>

      <div key={i} className="mt-5 animate-pop-in rounded-[2rem] bg-white p-6 text-center shadow-soft sm:p-8">
        <p className="font-bold text-ink-soft">Bu sözü almanca de:</p>
        <p className="mt-3 text-7xl" aria-hidden="true">{w.emoji}</p>
        <p className="mt-2 font-display text-4xl font-extrabold text-sky-deep">{w.de}</p>
        <p className="mt-1 font-semibold text-rose-deep">{w.az}</p>
        {w.say && <p className="mt-1 text-sm font-bold text-ink-soft">Tələffüz: [{w.say}]</p>}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => speak(w.de)} className="rounded-full bg-sky-soft px-5 py-3 font-bold text-sky-deep hover:bg-sky/40">🔊 Əvvəl dinlə</button>
          <button
            onClick={talk}
            disabled={state === "ok" || !supported}
            className={cn(
              "relative flex items-center gap-2 rounded-full px-7 py-4 font-display text-xl font-bold text-white shadow-pop transition hover:-translate-y-0.5 disabled:opacity-50",
              state === "listening" ? "bg-rose-deep" : "bg-lilac-deep"
            )}
          >
            {state === "listening" && <span className="absolute inset-0 rounded-full bg-rose-deep/50" style={{ animation: "ping-soft 1.2s ease-out infinite" }} />}
            <span className="relative">🎤 {state === "listening" ? "Dinləyirəm…" : "İndi de!"}</span>
          </button>
        </div>

        {!supported && <p className="mt-4 rounded-2xl bg-sun-soft p-3 text-sm font-bold text-sun-deep">Bu brauzerdə mikrofon işləmir. Chrome və ya Edge-də aç.</p>}

        {state === "ok" && <p className="mt-5 font-display text-2xl font-bold text-mint-deep">Əla! Düz dedin 🎉 +{POINTS[tries] ?? 5}</p>}
        {state === "miss" && (
          <div className="mt-5">
            <p className="font-bold text-rose-deep">{heard ? `Belə eşitdim: “${heard}”.` : "Səsini eşitmədim."} Bir də cəhd et!</p>
            <p className="mt-1 text-sm text-ink-soft">{3 - tries > 0 ? `Daha ${3 - tries} cəhdin var.` : "Növbəti sözə keçə bilərsən."}</p>
          </div>
        )}
        {state === "recorded" && recUrl && (
          <div className="mt-5 rounded-2xl bg-cream p-4">
            <p className="text-sm font-bold">Özünü dinlə, sonra müqayisə et:</p>
            <audio src={recUrl} controls className="mx-auto mt-2 h-9 w-full max-w-xs" />
            <div className="mt-3 flex justify-center gap-2">
              <button onClick={() => win(10)} className="rounded-full bg-mint-deep px-5 py-2 font-bold text-white">Düz dedim ✓</button>
              <button onClick={() => setState("idle")} className="rounded-full bg-white px-5 py-2 font-bold">Yenidən</button>
            </div>
          </div>
        )}

        <button onClick={next} disabled={state === "ok"} className="mt-6 text-sm font-bold text-ink-soft hover:text-ink hover:underline">
          Keç →
        </button>
      </div>
    </div>
  );
}
