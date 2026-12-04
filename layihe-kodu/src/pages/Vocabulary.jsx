import { useEffect, useMemo, useState } from "react";
import { useVocabulary } from "@/lib/vocab";
import { useStore, wordCategory } from "@/lib/store";
import { topics } from "@/data/topics";
import { getQuery } from "@/lib/router";
import { useToast } from "@/components/toast/ToastProvider";
import { useCelebrate } from "@/components/Celebration";
import Flashcard from "@/components/Flashcard";
import WordCounter from "@/components/WordCounter";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "all", label: "Hamısı", emoji: "📚" },
  { id: "new", label: "Yeni", emoji: "✨" },
  { id: "review", label: "Təkrarlamalı", emoji: "🔁" },
  { id: "learned", label: "Öyrənilib", emoji: "✅" },
];

export default function Vocabulary() {
  const { words, status, error, reload } = useVocabulary();
  const { user, setWordStatus } = useStore();
  const toast = useToast();
  const celebrate = useCelebrate();

  const [tab, setTab] = useState("all");
  const [topic, setTopic] = useState(() => getQuery("t") ?? "all");
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState({}); // bu sessiyada: { label: "learned" | "review" }

  const cat = (w) => wordCategory(user.words?.[w.label]);
  const counts = useMemo(() => {
    const c = { all: 0, new: 0, review: 0, learned: 0 };
    for (const w of words) {
      if (topic !== "all" && w.topic !== topic) continue;
      c.all++;
      c[cat(w)]++;
    }
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, topic, user.words]);

  // Göstərilən dəstə: filtr dəyişəndə dəstə yenidən qurulur (sessiyada dəyişən kateqoriyalar kartı itirmir)
  const [deckKey, setDeckKey] = useState(0);
  const deck = useMemo(
    () => words.filter((w) => (topic === "all" || w.topic === topic) && (tab === "all" || cat(w) === tab)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [words, topic, tab, deckKey]
  );

  useEffect(() => {
    setI(0);
    setFlipped(false);
    setDone({});
  }, [topic, tab, deckKey]);

  const word = deck[Math.min(i, deck.length - 1)];
  const finished = deck.length > 0 && Object.keys(done).length >= deck.length;

  const go = (d) => {
    if (!deck.length) return;
    setFlipped(false);
    setI((n) => (n + d + deck.length) % deck.length);
  };

  const mark = (status) => {
    if (!word) return;
    setWordStatus(word.label, status);
    const next = { ...done, [word.label]: status };
    setDone(next);
    if (Object.keys(next).length >= deck.length) {
      const known = Object.values(next).filter((s) => s === "learned").length;
      toast.info("Nəticən yadda saxlanıldı", { description: `${known} sözü bilirsən, ${deck.length - known} sözü təkrarlayacağıq.` });
      if (known === deck.length) celebrate();
      return;
    }
    // növbəti hələ işarələnməmiş karta keç
    for (let k = 1; k <= deck.length; k++) {
      const j = (i + k) % deck.length;
      if (!next[deck[j].label]) {
        setFlipped(false);
        setI(j);
        return;
      }
    }
  };

  // Klaviatura: ← → keçid
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const progress = deck.length ? Object.keys(done).length / deck.length : 0;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_17rem]">
        <div className="min-w-0 rounded-[2rem] bg-white/95 p-5 shadow-soft sm:p-6">
          <p lang="de" className="text-sm font-extrabold uppercase tracking-[0.2em] text-sun-deep">Die Wörter</p>
          <h1 className="mt-1 text-3xl font-bold text-lilac-deep sm:text-4xl">Söz kartları</h1>
          <p className="mt-1 text-ink-soft">Kartı çevir, sözü dinlə, sonra “Bilirəm” və ya “Hələ bilmirəm” seç.</p>

          {/* Mövzu filtri */}
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => setTopic("all")} className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-bold", topic === "all" ? "bg-lilac-deep text-white" : "bg-cream hover:bg-lilac-soft")}>
              Bütün mövzular
            </button>
            {topics.filter((t) => words.some((w) => w.topic === t.id)).map((t) => (
              <button key={t.id} onClick={() => setTopic(t.id)} className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-bold", topic === t.id ? "bg-lilac-deep text-white" : "bg-cream hover:bg-lilac-soft")}>
                {t.title}
              </button>
            ))}
          </div>

          {/* Kateqoriya */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Söz kateqoriyası">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn("flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-bold ring-2 transition", tab === t.id ? "bg-lilac-soft ring-lilac-deep" : "bg-cream ring-transparent hover:bg-lilac-soft")}
              >
                <span>{t.label}</span>
                <span className="rounded-full bg-white px-2 py-0.5 tabular-nums">{counts[t.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <aside className="hidden flex-col items-center justify-center rounded-[2rem] bg-white p-5 shadow-soft lg:flex">
          <WordCounter />
        </aside>
      </div>

      {/* Kart sahəsi */}
      <div className="mt-8">
        {status === "loading" && <div className="mx-auto aspect-[5/4] max-w-xl animate-pulse rounded-[2.25rem] bg-lilac-soft" />}
        {status === "error" && (
          <p className="mx-auto max-w-xl rounded-3xl bg-rose-soft p-6 text-center font-bold text-rose-deep">
            {error} <button onClick={reload} className="underline">Yenidən cəhd et</button>
          </p>
        )}

        {status === "ready" && deck.length === 0 && (
          <div className="mx-auto max-w-xl rounded-[2rem] bg-white p-10 text-center shadow-soft">
            <p className="text-5xl">{tab === "review" ? "🌟" : "📭"}</p>
            <p className="mt-3 font-display text-2xl font-semibold">{tab === "review" ? "Təkrarlanacaq söz yoxdur!" : "Bu bölmədə söz yoxdur"}</p>
            <button onClick={() => setTab("all")} className="mt-4 font-bold text-lilac-deep underline">Bütün sözlərə bax</button>
          </div>
        )}

        {status === "ready" && word && (
          <>
            {/* İrəliləyiş */}
            <div className="mx-auto mb-5 max-w-xl">
              <div className="flex justify-between text-sm font-bold text-ink-soft">
                <span>Kart {Math.min(i, deck.length - 1) + 1} / {deck.length}</span>
                <span>{Object.keys(done).length} tamamlandı</span>
              </div>
              <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-gradient-to-r from-lilac to-mint-deep transition-all duration-500" style={{ width: `${progress * 100}%` }} />
              </div>
            </div>

            {finished ? (
              <div className="mx-auto max-w-xl animate-pop-in rounded-[2rem] bg-white p-8 text-center shadow-soft">
                <p className="text-6xl">🎉</p>
                <h2 className="mt-2 text-3xl font-bold">Bütün kartları keçdin!</h2>
                <p className="mt-2 text-ink-soft">
                  {Object.values(done).filter((s) => s === "learned").length} bilirəm · {Object.values(done).filter((s) => s === "review").length} hələ bilmirəm
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button onClick={() => setDeckKey((k) => k + 1)} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop">Bir də keç</button>
                  {counts.review > 0 && (
                    <button onClick={() => { setTab("review"); setDeckKey((k) => k + 1); }} className="rounded-full bg-rose-deep px-6 py-3 font-display font-semibold text-white">
                      Bilmədiyim sözləri təkrarla ({counts.review})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-3 sm:gap-6">
                  <button onClick={() => go(-1)} className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-bold text-lilac-deep shadow-soft transition hover:scale-105 sm:flex" aria-label="Əvvəlki kart">‹</button>
                  <div key={word.label} className="w-full animate-pop-in">
                    <Flashcard word={word} flipped={flipped} onFlip={() => setFlipped((f) => !f)} onSwipe={go} category={done[word.label] ?? cat(word)} />
                  </div>
                  <button onClick={() => go(1)} className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-bold text-lilac-deep shadow-soft transition hover:scale-105 sm:flex" aria-label="Növbəti kart">›</button>
                </div>

                <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3">
                  <button onClick={() => mark("review")} className="rounded-2xl bg-rose-soft py-4 font-display text-lg font-semibold text-rose-deep ring-2 ring-rose transition hover:-translate-y-0.5 active:scale-95">
                    Hələ bilmirəm
                  </button>
                  <button onClick={() => mark("learned")} className="rounded-2xl bg-mint py-4 font-display text-lg font-semibold text-mint-deep ring-2 ring-mint-deep transition hover:-translate-y-0.5 active:scale-95">
                    Bilirəm ✓
                  </button>
                </div>
                <div className="mx-auto mt-3 flex max-w-xl justify-between sm:hidden">
                  <button onClick={() => go(-1)} className="rounded-full bg-white px-5 py-2.5 font-bold text-lilac-deep shadow-soft">‹ Əvvəlki</button>
                  <button onClick={() => go(1)} className="rounded-full bg-white px-5 py-2.5 font-bold text-lilac-deep shadow-soft">Növbəti ›</button>
                </div>
                <p className="mt-3 text-center text-xs font-semibold text-ink-soft">Telefonda kartı sola-sağa sürüşdür, kompüterdə ← → düymələrindən istifadə et</p>
              </>
            )}
          </>
        )}
      </div>

      <div className="mt-10 flex justify-center lg:hidden">
        <div className="rounded-[2rem] bg-white px-10 py-6 shadow-soft"><WordCounter /></div>
      </div>
    </section>
  );
}
