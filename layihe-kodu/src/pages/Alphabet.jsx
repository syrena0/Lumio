import { useMemo, useState } from "react";
import { ALPHABET, SOUNDS } from "@/data/alphabet";
import { speak } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/toast/ToastProvider";
import { cn } from "@/lib/utils";

const TONES = ["bg-sky-soft text-sky-deep", "bg-rose-soft text-rose-deep", "bg-mint-soft text-mint-deep", "bg-sun-soft text-sun-deep", "bg-lilac-soft text-lilac-deep"];
const bare = (w) => w.replace(/^(der|die|das) /, "");

// "Hərfi tap": hərf səslənir, uşaq 4 hərfdən düzgününü seçir
function LetterQuiz() {
  const { addStars } = useStore();
  const toast = useToast();
  const make = () => {
    const pool = [...ALPHABET].sort(() => Math.random() - 0.5);
    return pool.slice(0, 8).map((answer) => ({ answer, options: [answer, ...pool.filter((x) => x !== answer).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5) }));
  };
  const [rounds, setRounds] = useState(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);

  const start = () => {
    const r = make();
    setRounds(r);
    setI(0);
    setScore(0);
    setPicked(null);
    speak(r[0].answer.l);
  };
  if (!rounds)
    return (
      <button onClick={start} className="rounded-full bg-lilac-deep px-7 py-3.5 font-display text-lg font-semibold text-white shadow-pop transition hover:-translate-y-0.5">
        Oyuna başla
      </button>
    );
  if (i >= rounds.length)
    return (
      <div className="text-center">
        <p className="font-display text-3xl font-bold text-lilac-deep">{score} / {rounds.length} 🎉</p>
        <p className="mt-1 text-ink-soft">{score >= 6 ? "Əla! Hərfləri yaxşı tanıyırsan." : "Yaxşı cəhd! Bir də oynayaq?"}</p>
        <button onClick={start} className="mt-4 rounded-full bg-lilac-deep px-6 py-3 font-bold text-white shadow-pop">Yenidən oyna</button>
      </div>
    );
  const r = rounds[i];
  const pick = (o) => {
    if (picked) return;
    setPicked(o);
    const ok = o === r.answer;
    if (ok) setScore((s) => s + 1);
    setTimeout(() => {
      setPicked(null);
      const n = i + 1;
      setI(n);
      if (n < rounds.length) speak(rounds[n].answer.l);
      else {
        const total = score + (ok ? 1 : 0);
        if (total > 0) {
          addStars(total);
          toast.success?.(`+${total} ulduz qazandın! ⭐`);
        }
      }
    }, 900);
  };
  return (
    <div className="mx-auto max-w-md text-center">
      <p className="font-bold text-ink-soft">Raund {i + 1} / {rounds.length} · {score} xal</p>
      <button onClick={() => speak(r.answer.l)} className="mt-3 rounded-full bg-sky-soft px-6 py-3 font-display text-xl font-bold text-sky-deep">🔊 Hərfi dinlə</button>
      <div className="mt-5 grid grid-cols-4 gap-3">
        {r.options.map((o) => (
          <button
            key={o.l}
            onClick={() => pick(o)}
            className={cn(
              "aspect-square rounded-3xl font-display text-4xl font-extrabold shadow-soft transition",
              picked && o === r.answer ? "bg-mint text-white" : picked === o ? "bg-rose text-white animate-shake" : "bg-white hover:-translate-y-1"
            )}
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Alphabet() {
  const [sel, setSel] = useState(ALPHABET[0]);
  const letters = useMemo(() => ALPHABET.filter((a) => !a.special), []);
  const extra = useMemo(() => ALPHABET.filter((a) => a.special), []);

  const choose = (a) => {
    setSel(a);
    speak(`${a.l}. ${a.l} wie ${bare(a.word)}`);
  };

  const Card = ({ a, k }) => (
    <button
      onClick={() => choose(a)}
      aria-pressed={sel === a}
      className={cn(
        "flex aspect-square flex-col items-center justify-center rounded-3xl shadow-soft ring-4 transition hover:-translate-y-1",
        TONES[k % TONES.length],
        sel === a ? "ring-lilac-deep" : "ring-transparent"
      )}
    >
      <span className="font-display text-3xl font-extrabold sm:text-4xl">
        {a.l}
        {a.l !== "ß" && <span className="text-2xl sm:text-3xl">{a.l.toLowerCase()}</span>}
      </span>
      <span className="text-xl" aria-hidden="true">{a.emoji}</span>
    </button>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="rounded-[2rem] bg-white/95 p-6 shadow-soft sm:p-8">
        <p lang="de" className="text-sm font-extrabold uppercase tracking-[0.2em] text-sun-deep">Das Alphabet</p>
        <h1 className="mt-1 text-3xl font-bold text-lilac-deep sm:text-4xl">Alman əlifbası</h1>
        <p className="mt-2 text-ink-soft">Alman əlifbasında 26 hərf və 4 xüsusi hərf var. Hərfə toxun: onun adını və nümunə sözü eşidəcəksən.</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 rounded-[2rem] bg-white/90 p-5 shadow-soft sm:p-6">
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-7">
            {letters.map((a, k) => <Card key={a.l} a={a} k={k} />)}
          </div>
          <h2 className="mt-8 text-xl font-bold">Xüsusi hərflər: Ä Ö Ü ß</h2>
          <p className="text-sm text-ink-soft">Üstündə iki nöqtə olan hərflərə “Umlaut” deyilir.</p>
          <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-7">
            {extra.map((a, k) => <Card key={a.l} a={a} k={k + 2} />)}
          </div>
        </div>

        {/* Seçilmiş hərf */}
        <aside className="h-fit rounded-[2rem] bg-white/95 p-6 text-center shadow-soft lg:sticky lg:top-24">
          <p className="font-display text-8xl font-extrabold text-lilac-deep">
            {sel.l}
            {sel.l !== "ß" && <span className="text-6xl text-lilac">{sel.l.toLowerCase()}</span>}
          </p>
          <p className="mt-1 font-bold text-ink-soft">Oxunuşu: [{sel.name}]</p>
          <div className="mt-5 rounded-3xl bg-cream p-5">
            <p className="text-6xl" aria-hidden="true">{sel.emoji}</p>
            <p className="mt-2 font-display text-2xl font-bold text-sky-deep">{sel.word}</p>
            <p className="text-sm font-bold text-ink-soft">[{sel.say}]</p>
            <p className="mt-1 font-semibold text-rose-deep">{sel.az}</p>
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <button onClick={() => speak(sel.l)} className="rounded-full bg-lilac-soft px-4 py-2 font-bold text-lilac-deep">🔊 Hərf</button>
            <button onClick={() => speak(sel.word)} className="rounded-full bg-sky-soft px-4 py-2 font-bold text-sky-deep">🔊 Söz</button>
          </div>
        </aside>
      </div>

      <div className="mt-6 rounded-[2rem] bg-white/90 p-5 shadow-soft sm:p-6">
        <h2 className="text-2xl font-bold">Fərqli oxunan səslər</h2>
        <p className="text-ink-soft">Bu hərf birləşmələri Azərbaycan dilindəkindən fərqli oxunur.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SOUNDS.map((s, k) => (
            <button key={s.s} onClick={() => speak(s.word)} className={cn("flex items-center gap-3 rounded-3xl p-4 text-left shadow-soft transition hover:-translate-y-1", TONES[k % TONES.length])}>
              <span className="text-3xl" aria-hidden="true">{s.emoji}</span>
              <span className="min-w-0">
                <span className="block font-display text-xl font-extrabold">{s.s} → [{s.as}]</span>
                <span className="block truncate text-sm font-bold text-ink">{s.word} · {s.az}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-[2rem] bg-gradient-to-r from-lilac-soft to-sky-soft p-6 text-center shadow-soft">
        <h2 className="text-2xl font-bold text-lilac-deep">Hərfi tap</h2>
        <p className="mb-4 text-ink-soft">Hərfi dinlə və düzgün hərfi seç. Hər düz cavab 1 ulduzdur!</p>
        <LetterQuiz />
      </div>
    </section>
  );
}
