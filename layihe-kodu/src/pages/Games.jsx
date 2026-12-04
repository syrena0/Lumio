import { getQuery } from "@/lib/router";
import { useEffect, useMemo, useState } from "react";
import { useStore, reviewWords } from "@/lib/store";
import { words } from "@/data/words";
import { games } from "@/data/lessons";
import { speak } from "@/lib/speech";
import { newSeed } from "@/lib/challenge";
import { CharacterAvatar } from "@/components/kit";
import Memory from "@/components/arena/Memory";
import MatchBoard from "@/components/games/MatchBoard";
import { Star } from "@/components/Decor";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";

const ROUNDS = 8;
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const pickOthers = (pool, not, n, key = (x) => x) => shuffle(pool.filter((x) => key(x) !== key(not))).slice(0, n);

/* ── Ortaq hissələr ── */
function GameTop({ onExit, score, i, total }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="rounded-full px-4 py-2 font-bold text-ink-soft hover:bg-lilac-soft">← Geri</button>
        <span className="flex items-center gap-1.5 rounded-full bg-sun-soft px-4 py-1.5 font-bold text-sun-deep">
          <Star className="w-5" /> {score}
        </span>
      </div>
      {total > 0 && (
        <>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-gradient-to-r from-lilac to-lilac-deep transition-all" style={{ width: `${(i / total) * 100}%` }} />
          </div>
          <p className="mt-1 text-right text-sm font-bold text-ink-soft">{Math.min(i + 1, total)} / {total}</p>
        </>
      )}
    </>
  );
}

function GameResult({ stars, line, onAgain, onExit }) {
  const { user } = useStore();
  const who = user.profile.character;
  const great = stars >= 6;
  return (
    <div className="mx-auto max-w-xl animate-pop-in rounded-[2rem] bg-white p-8 text-center shadow-soft">
      <img src={`characters/${who}-${great ? "happy" : stars >= 3 ? "surprised" : "sad"}.jpg`} alt="" className="mx-auto h-32 w-32 rounded-full object-cover ring-8 ring-lilac-soft" />
      <h2 className="mt-4 text-3xl font-extrabold">{great ? "Əla! Sən lap dilçisən!" : stars >= 3 ? "Yaxşı oynadın!" : "Bir də cəhd edək!"}</h2>
      {line && <p className="mt-2 text-lg text-ink-soft">{line}</p>}
      <p className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full bg-sun-soft px-5 py-2 font-display text-xl font-extrabold text-sun-deep">
        +{stars} <Star className="w-6" /> qazandın
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button onClick={onAgain} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-extrabold text-white shadow-pop">Yenidən oyna</button>
        <button onClick={onExit} className="rounded-full px-6 py-3 font-bold text-ink-soft hover:bg-lilac-soft">Oyunlara qayıt</button>
      </div>
    </div>
  );
}

function ChoiceButtons({ options, correct, picked, onPick, render, cols = "sm:grid-cols-3" }) {
  return (
    <div className={cn("grid gap-3", cols)}>
      {options.map((o, k) => {
        const isRight = o === correct;
        const state = !picked ? "idle" : isRight ? "right" : o === picked ? "wrong" : "dim";
        return (
          <button
            key={k}
            onClick={() => onPick(o)}
            className={cn(
              "rounded-2xl px-4 py-4 font-display text-xl font-extrabold ring-2 transition-all",
              state === "idle" && "bg-sky-soft text-sky-deep ring-sky hover:-translate-y-0.5 hover:ring-sky-deep",
              state === "right" && "scale-105 bg-mint text-mint-deep ring-mint-deep",
              state === "wrong" && "animate-[shake_.4s] bg-rose-soft text-rose-deep ring-rose-deep",
              state === "dim" && "bg-cream text-ink-soft opacity-50 ring-transparent"
            )}
          >
            {render(o)}
          </button>
        );
      })}
    </div>
  );
}

// Sual-cavab oyunları üçün ümumi gediş: rounds = [{ word, options, ... }]
function useQuiz(makeRounds) {
  const { recordGame, recordAnswer } = useStore();
  const [rounds, setRounds] = useState(makeRounds);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState(false);

  const choose = (opt, isRight, afterSpeak) => {
    if (picked) return;
    setPicked(opt);
    recordAnswer(rounds[i].word.de, isRight);
    afterSpeak?.();
    const next = score + (isRight ? 1 : 0);
    if (isRight) setScore(next);
    setTimeout(() => {
      if (i + 1 < rounds.length) {
        setI(i + 1);
        setPicked(null);
      } else {
        recordGame(next);
        setDone(true);
      }
    }, isRight ? 1000 : 1800);
  };
  const restart = () => {
    setRounds(makeRounds());
    setI(0);
    setScore(0);
    setPicked(null);
    setDone(false);
  };
  return { rounds, r: rounds[i], i, score, picked, done, choose, restart };
}

/* ── 1. Sözü tap: Azərbaycanca söz + şəkil → almancasını seç ── */
function FindTheWord({ onExit }) {
  const { user } = useStore();
  const make = () => {
    const pri = reviewWords(user.words).map((w) => w.de);
    const pool = [...shuffle(words.filter((w) => pri.includes(w.de))), ...shuffle(words.filter((w) => !pri.includes(w.de)))].slice(0, ROUNDS);
    return pool.map((w) => ({ word: w, options: shuffle([w, ...pickOthers(words, w, 2, (x) => x.de)]) }));
  };
  const q = useQuiz(make);
  if (q.done) return <GameResult stars={q.score} line={`${ROUNDS} sualdan ${q.score} düzgün cavab`} onAgain={q.restart} onExit={onExit} />;
  const { r, picked } = q;
  return (
    <div className="mx-auto max-w-2xl">
      <GameTop onExit={onExit} score={q.score} i={q.i} total={ROUNDS} />
      <div key={q.i} className="mt-4 animate-pop-in rounded-[2rem] bg-white p-6 text-center shadow-soft sm:p-8">
        <div className="flex items-end justify-center gap-3">
          <CharacterAvatar who="mia" className="h-16 w-16 ring-4" />
          <div className="rounded-3xl rounded-bl-md bg-rose-soft px-5 py-3 text-left font-semibold text-rose-deep">
            <span className="block text-xs font-extrabold uppercase tracking-wider opacity-70">Mia soruşur</span>
            “{r.word.az}” almanca necədir?
          </div>
        </div>
        <div className="my-6 text-8xl">{r.word.emoji}</div>
        <ChoiceButtons options={r.options} correct={r.word} picked={picked} onPick={(o) => q.choose(o, o === r.word, () => speak(o.de))} render={(o) => o.de} />
        {picked && <p className={cn("mt-5 font-bold", picked === r.word ? "text-mint-deep" : "text-rose-deep")}>{picked === r.word ? "Düzdür! Sehr gut! 🎉" : `Düzgün cavab: ${r.word.de}`}</p>}
        <button onClick={() => speak(r.word.de)} className="mt-4 text-sm font-bold text-sky-deep hover:underline">🔊 Yenidən dinlə</button>
      </div>
    </div>
  );
}

/* ── 2. Yaddaş kartları (vaxt məhdudiyyətsiz) ── */
function MemoryGame({ onExit }) {
  const { recordGame } = useStore();
  const [seed, setSeed] = useState(newSeed);
  const [result, setResult] = useState(null);
  if (result) {
    const stars = Math.max(2, 6 - Math.floor(result.misses / 2));
    return <GameResult stars={stars} line={`${result.seconds} saniyə · ${result.misses} səhv`} onAgain={() => { setSeed(newSeed()); setResult(null); }} onExit={onExit} />;
  }
  return (
    <div className="mx-auto max-w-2xl">
      <GameTop onExit={onExit} score={0} i={0} total={0} />
      <Memory
        key={seed}
        seed={seed}
        countdown={false}
        onFinish={(res) => {
          recordGame(Math.max(2, 6 - Math.floor(res.misses / 2)));
          setResult(res);
        }}
      />
    </div>
  );
}

/* ── 3. Dinlə və seç: səsi dinlə, şəklini tap ── */
function ListenPick({ onExit }) {
  const make = () =>
    shuffle(words)
      .slice(0, ROUNDS)
      .map((w) => ({ word: w, options: shuffle([w, ...pickOthers(words, w, 3, (x) => x.emoji)]) }));
  const q = useQuiz(make);
  if (q.done) return <GameResult stars={q.score} line={`${ROUNDS} sözdən ${q.score}-ni düz tapdın`} onAgain={q.restart} onExit={onExit} />;
  const { r, picked } = q;
  return (
    <div className="mx-auto max-w-2xl">
      <GameTop onExit={onExit} score={q.score} i={q.i} total={ROUNDS} />
      <div key={q.i} className="mt-4 animate-pop-in rounded-[2rem] bg-white p-6 text-center shadow-soft sm:p-8">
        <p className="font-display text-xl font-extrabold">Dinlə və şəklini tap</p>
        <button
          onClick={() => speak(r.word.de)}
          className="mx-auto mt-5 flex h-24 w-24 items-center justify-center rounded-full bg-sky-deep text-5xl text-white shadow-pop transition hover:scale-105 active:scale-95"
          aria-label="Sözü dinlə"
        >
          🔊
        </button>
        <p className="mt-2 text-sm font-bold text-ink-soft">Düyməyə bas və qulaq as</p>
        <div className="mt-6">
          <ChoiceButtons
            cols="grid-cols-2"
            options={r.options}
            correct={r.word}
            picked={picked}
            onPick={(o) => q.choose(o, o === r.word, () => speak(r.word.de))}
            render={(o) => (
              <span className="flex flex-col items-center">
                <span className="text-5xl">{o.emoji}</span>
                <span className="mt-1.5 font-display text-lg font-extrabold">{o.de}</span>
                {picked && <span className="text-sm font-semibold opacity-80">{o.az}</span>}
              </span>
            )}
          />
        </div>
        {picked && <p className={cn("mt-5 font-bold", picked === r.word ? "text-mint-deep" : "text-rose-deep")}>{picked === r.word ? `Düzdür! ${r.word.de} — ${r.word.az}` : `Bu “${r.word.de}” idi: ${r.word.az}`}</p>}
      </div>
    </div>
  );
}

/* ── 4. Cümləni tamamla: boş yerə düzgün sözü qoy ── */
function FillBlank({ onExit }) {
  const pool = useMemo(
    () => words.filter((w) => w.ex?.de && w.base && new RegExp(w.base.replace(/[.*+?^${}()|[\]\\…]/g, "").trim(), "i").test(w.ex.de) && w.ex.de.length > w.base.length + 2),
    []
  );
  const make = () =>
    shuffle(pool)
      .slice(0, ROUNDS)
      .map((w) => {
        const base = w.base.replace(/…/g, "").trim();
        const sentence = w.ex.de.replace(new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "____");
        const sameKind = pool.filter((x) => Boolean(x.article) === Boolean(w.article));
        return { word: w, base, sentence, options: shuffle([w, ...pickOthers(sameKind.length > 3 ? sameKind : pool, w, 2, (x) => x.base)]) };
      });
  const q = useQuiz(make);
  if (q.done) return <GameResult stars={q.score} line={`${ROUNDS} cümlədən ${q.score}-ni düz tamamladın`} onAgain={q.restart} onExit={onExit} />;
  const { r, picked } = q;
  return (
    <div className="mx-auto max-w-2xl">
      <GameTop onExit={onExit} score={q.score} i={q.i} total={ROUNDS} />
      <div key={q.i} className="mt-4 animate-pop-in rounded-[2rem] bg-white p-6 text-center shadow-soft sm:p-8">
        <p className="font-display text-xl font-extrabold">Boş yerə hansı söz gəlir?</p>
        <p className="mt-6 font-display text-3xl font-extrabold text-sky-deep">
          {picked ? r.word.ex.de : r.sentence}
        </p>
        <p className="mt-2 font-semibold text-ink-soft">{r.word.ex.az}</p>
        <div className="mt-6">
          <ChoiceButtons options={r.options} correct={r.word} picked={picked} onPick={(o) => q.choose(o, o === r.word, () => speak(r.word.ex.de))} render={(o) => o.base.replace(/…/g, "").trim()} />
        </div>
      </div>
    </div>
  );
}

/* ── 5. Emoji uyğunlaşdırma: şəkli alman sözü ilə ── */
function PicturePairs({ onExit }) {
  const { recordGame } = useStore();
  const make = () =>
    [0, 1].map(() => {
      const chosen = [];
      for (const w of shuffle(words)) {
        if (chosen.length === 5) break;
        if (!chosen.some((c) => c.emoji === w.emoji)) chosen.push(w);
      }
      const pairs = chosen.map((w) => ({ key: w.de, left: { emoji: w.emoji }, right: { label: w.de }, word: w.de }));
      return { pairs, rightOrder: shuffle(pairs.map((p) => p.key)) };
    });
  const [boards, setBoards] = useState(make);
  const [b, setB] = useState(0);
  const [misses, setMisses] = useState(0);
  const [result, setResult] = useState(null);

  if (result !== null) {
    return <GameResult stars={result} line={`${misses} səhv`} onAgain={() => { setBoards(make()); setB(0); setMisses(0); setResult(null); }} onExit={onExit} />;
  }
  return (
    <div className="mx-auto max-w-2xl">
      <GameTop onExit={onExit} score={b * 5} i={b} total={boards.length} />
      <p className="mt-4 text-center font-display text-xl font-extrabold">Emojini uyğun alman sözü ilə birləşdir</p>
      <div key={b} className="mt-5 animate-pop-in">
        <MatchBoard
          pairs={boards[b].pairs}
          rightOrder={boards[b].rightOrder}
          leftTitle="Şəkil"
          rightTitle="Almanca"
          onDone={({ misses: m }) => {
            const total = misses + m;
            setMisses(total);
            if (b + 1 < boards.length) setB(b + 1);
            else {
              const stars = Math.max(3, 10 - total);
              recordGame(stars);
              setResult(stars);
            }
          }}
        />
      </div>
    </div>
  );
}

const GAME_COMPONENTS = { g1: FindTheWord, g2: MemoryGame, g3: ListenPick, g4: FillBlank, g5: PicturePairs };

export default function Games() {
  // #/oyunlar?g=g3 — ana ekrandan birbaşa oyunu açmaq üçün
  const [playing, setPlaying] = useState(() => (GAME_COMPONENTS[getQuery("g")] ? getQuery("g") : null));
  const Game = playing ? GAME_COMPONENTS[playing] : null;

  // Menyudan yenidən "Oyunlar"a basanda oyun siyahısına qayıt
  useEffect(() => {
    const back = () => setPlaying(GAME_COMPONENTS[getQuery("g")] ? getQuery("g") : null);
    window.addEventListener("hashchange", back);
    return () => window.removeEventListener("hashchange", back);
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {Game ? (
        <Game onExit={() => setPlaying(null)} />
      ) : (
        <>
          <PageHeader de="Die Spiele" title="Oyna və öyrən" sub="Hər düzgün cavaba ulduz qazan, sonra qarderobda avatarını bəzə!" />
          <ul className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {games.map((g, i) => (
              <li key={g.id} className={cn("flex", i === games.length - 1 && games.length % 2 === 1 && "col-span-2 md:col-span-1")}>
                <button onClick={() => setPlaying(g.id)} className="group flex w-full flex-col overflow-hidden rounded-3xl bg-white p-2 text-left shadow-soft ring-1 ring-lilac/15 transition hover:-translate-y-1">
                  <div className={cn("relative flex w-full items-center justify-center rounded-2xl bg-gradient-to-br", g.tone, i === games.length - 1 && games.length % 2 === 1 ? "aspect-[8/3] md:aspect-[4/3]" : "aspect-[4/3]")}>
                    <span className="text-6xl transition-transform group-hover:scale-110" aria-hidden="true">{g.emoji}</span>
                  </div>
                  <div className="flex w-full flex-1 flex-col items-center p-3 text-center">
                    <h3 className="font-display text-lg font-extrabold leading-tight">{g.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{g.text}</p>
                    <span className="mt-auto pt-3">
                      <span className="inline-block rounded-full bg-mint-deep px-5 py-2 text-sm font-bold text-white">Oyna</span>
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
