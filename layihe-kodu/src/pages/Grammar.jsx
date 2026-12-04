import { useState } from "react";
import { GRAMMAR } from "@/data/grammar";
import { speak } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/toast/ToastProvider";
import { navigate, getQuery, useRoute } from "@/lib/router";
import { cn } from "@/lib/utils";

const TONES = ["from-sky-soft to-sky", "from-rose-soft to-rose", "from-mint-soft to-mint", "from-sun-soft to-sun", "from-lilac-soft to-lilac"];

function Quiz({ topic }) {
  const { user, award, addStars } = useStore();
  const toast = useToast();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const q = topic.quiz[i];
  const done = i >= topic.quiz.length;

  const pick = (o) => {
    if (picked) return;
    setPicked(o);
    const ok = o === q.answer;
    if (ok) setScore((s) => s + 1);
    setTimeout(() => {
      setPicked(null);
      const n = i + 1;
      setI(n);
      if (n >= topic.quiz.length) {
        const total = score + (ok ? 1 : 0);
        // ilk dəfə hamısını düz edəndə 5 ulduz
        if (total === topic.quiz.length && award(`grammar-${topic.id}`)) {
          addStars(5);
          toast.achievement?.("Qrammatika ustası! ⭐ +5", { description: topic.title, icon: "🏅" });
        }
      }
    }, 900);
  };

  if (done) {
    const passed = user?.awards?.includes(`grammar-${topic.id}`) || score === topic.quiz.length;
    return (
      <div className="text-center">
        <p className="font-display text-4xl font-bold text-lilac-deep">{score} / {topic.quiz.length}</p>
        <p className="mt-1 font-semibold text-ink-soft">{passed ? "Əla! Bu mövzunu öyrəndin 🎉" : "Yaxşı cəhd! Qaydaya bir də bax və yenidən yoxla."}</p>
        <button onClick={() => (setI(0), setScore(0))} className="mt-4 rounded-full bg-lilac-deep px-6 py-3 font-bold text-white shadow-pop">Yenidən yoxla</button>
      </div>
    );
  }
  return (
    <div>
      <p className="text-sm font-bold text-ink-soft">Sual {i + 1} / {topic.quiz.length}</p>
      <p className="mt-2 font-display text-2xl font-bold">{q.q}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {q.options.map((o) => (
          <button
            key={o}
            onClick={() => pick(o)}
            className={cn(
              "rounded-2xl px-4 py-3.5 font-display text-lg font-bold shadow-soft transition",
              picked && o === q.answer ? "bg-mint text-white" : picked === o ? "bg-rose text-white animate-shake" : "bg-white hover:-translate-y-0.5"
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Topic({ topic }) {
  const idx = GRAMMAR.indexOf(topic);
  const next = GRAMMAR[idx + 1];
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <button onClick={() => navigate("/qrammatika")} className="mb-4 rounded-full bg-white/90 px-4 py-2 font-bold text-lilac-deep shadow-soft">← Bütün mövzular</button>
      <div className={cn("rounded-[2rem] bg-gradient-to-br p-6 shadow-soft sm:p-8", TONES[idx % TONES.length])}>
        <p className="text-5xl" aria-hidden="true">{topic.emoji}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{topic.title}</h1>
        <button onClick={() => speak(topic.de)} className="mt-1 font-display text-xl font-bold text-sky-deep hover:underline">{topic.de} 🔊</button>
        <p className="mt-3 text-lg font-semibold text-ink">{topic.intro}</p>
      </div>

      <div className="mt-6 overflow-x-auto rounded-[2rem] bg-white/95 p-5 shadow-soft sm:p-6">
        <table className="w-full min-w-[22rem] text-left">
          <thead>
            <tr>{topic.table.head.map((h) => <th key={h} className="border-b-2 border-lilac/40 pb-2 pr-3 text-sm font-extrabold uppercase tracking-wide text-ink-soft">{h}</th>)}</tr>
          </thead>
          <tbody>
            {topic.table.rows.map((r, k) => (
              <tr key={k} className="border-b border-lilac/20 last:border-0">
                {r.map((c, j) => (
                  <td key={j} className={cn("py-3 pr-3", j === 0 ? "font-display text-lg font-bold text-lilac-deep" : j === 1 ? "font-bold" : "text-ink-soft")}>
                    {j < 2 && /[a-zäöüß]/i.test(c) && c !== "—" ? (
                      <button onClick={() => speak(c.replace(/[💙❤️💚]|\(.*\)/gu, "").trim())} className="text-left hover:underline">{c}</button>
                    ) : (
                      c
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 rounded-2xl bg-sun-soft px-4 py-3 font-semibold text-sun-deep">💡 {topic.tip}</p>
      </div>

      <div className="mt-6 rounded-[2rem] bg-white/95 p-5 shadow-soft sm:p-6">
        <h2 className="text-2xl font-bold">Nümunələr</h2>
        <ul className="mt-3 space-y-2">
          {topic.examples.map((e) => (
            <li key={e.de}>
              <button onClick={() => speak(e.de)} className="w-full rounded-2xl bg-cream px-4 py-3 text-left transition hover:bg-lilac-soft">
                <span className="block font-display text-lg font-bold text-sky-deep">🔊 {e.de}</span>
                <span className="block font-semibold text-rose-deep">{e.az}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-[2rem] bg-white/95 p-5 shadow-soft sm:p-6">
        <h2 className="mb-4 text-2xl font-bold">Özünü yoxla</h2>
        <Quiz key={topic.id} topic={topic} />
      </div>

      {next && (
        <button onClick={() => navigate(`/qrammatika?m=${next.id}`)} className="mt-6 w-full rounded-[2rem] bg-lilac-deep p-5 text-left font-display text-lg font-bold text-white shadow-pop transition hover:-translate-y-0.5">
          Növbəti mövzu: {next.emoji} {next.title} →
        </button>
      )}
    </section>
  );
}

export default function Grammar() {
  useRoute(); // ?m= dəyişəndə yenidən çək
  const { user } = useStore();
  const topic = GRAMMAR.find((g) => g.id === getQuery("m"));
  if (topic) return <Topic topic={topic} />;
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="rounded-[2rem] bg-white/95 p-6 shadow-soft sm:p-8">
        <p lang="de" className="text-sm font-extrabold uppercase tracking-[0.2em] text-sun-deep">Die Grammatik</p>
        <h1 className="mt-1 text-3xl font-bold text-lilac-deep sm:text-4xl">Qrammatika</h1>
        <p className="mt-2 text-ink-soft">Alman dilinin qaydalarını sadə nümunələrlə öyrən. Hər mövzunun sonunda kiçik test var. Hamısını düz etsən, 5 ulduz qazanırsan!</p>
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {GRAMMAR.map((g, k) => {
          const done = user?.awards?.includes(`grammar-${g.id}`);
          return (
            <li key={g.id}>
              <button
                onClick={() => navigate(`/qrammatika?m=${g.id}`)}
                className={cn("relative flex h-full w-full flex-col rounded-[2rem] bg-gradient-to-br p-5 text-left shadow-soft transition hover:-translate-y-1", TONES[k % TONES.length])}
              >
                {done && <span className="absolute right-4 top-4 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-mint-deep">✓ Öyrənildi</span>}
                <span className="text-sm font-extrabold text-ink-soft">Mövzu {k + 1}</span>
                <span className="mt-2 text-4xl" aria-hidden="true">{g.emoji}</span>
                <span className="mt-2 font-display text-xl font-bold">{g.title}</span>
                <span className="mt-1 font-bold text-sky-deep">{g.de}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
