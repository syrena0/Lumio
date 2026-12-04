import { useRef } from "react";
import Hero from "@/components/home/Hero";
import StarGuide, { nextStep, GuideStar } from "@/components/home/StarGuide";
import { motivationOfDay } from "@/data/motivation";
import { useStore, todayKey, GOALS } from "@/lib/store";
import { speak } from "@/lib/speech";
import { CharacterAvatar } from "@/components/kit";
import { Star, Sparkle } from "@/components/Decor";
import { topics } from "@/data/topics";
import { lessons, games } from "@/data/lessons";
import { cn } from "@/lib/utils";

const tagTone = {
  rose: "bg-rose-soft text-rose-deep",
  sky: "bg-sky-soft text-sky-deep",
  sun: "bg-sun-soft text-sun-deep",
  mint: "bg-mint-soft text-mint-deep",
  lilac: "bg-lilac-soft text-lilac-deep",
};
const thumbTone = {
  rose: "from-rose-soft to-rose",
  sky: "from-sky-soft to-sky",
  sun: "from-sun-soft to-sun",
  mint: "from-mint-soft to-mint",
  lilac: "from-lilac-soft to-lilac",
};
const tileTone = ["from-sky-soft", "from-rose-soft", "from-sun-soft", "from-mint-soft", "from-lilac-soft"];

function Heading({ children, action }) {
  return (
    <div className="mb-7 flex items-center justify-center gap-3 sm:justify-between">
      <span className="hidden w-40 sm:block" />
      <h2 className="flex items-center gap-2 text-center text-2xl font-bold text-lilac-deep sm:gap-3 sm:text-4xl">
        <Sparkle className="w-5 text-sun" />
        {children}
        <Sparkle className="w-5 text-sun" />
      </h2>
      {action ? (
        <a href={action.href} className="hidden w-40 rounded-full bg-white px-4 py-2 text-center text-sm font-bold text-lilac-deep ring-2 ring-lilac/40 transition hover:bg-lilac-soft sm:block">
          {action.label}
        </a>
      ) : (
        <span className="hidden w-40 sm:block" />
      )}
    </div>
  );
}

/* ── Mövzular ── */
function Signpost() {
  const boards = [
    ["Kəşf et", "bg-sun", "-rotate-6"],
    ["Öyrən", "bg-mint", "rotate-3"],
    ["Əylən", "bg-rose", "-rotate-3"],
  ];
  return (
    <div className="relative hidden h-56 w-36 xl:block" aria-hidden="true">
      <div className="absolute bottom-0 left-1/2 h-full w-3 -translate-x-1/2 rounded-full bg-[#c99a6b]" />
      {boards.map(([t, bg, rot], i) => (
        <span
          key={t}
          className={cn("absolute left-2 rounded-xl px-4 py-2 font-display text-lg font-semibold text-ink shadow-soft", bg, rot)}
          style={{ top: `${i * 3.6 + 0.5}rem` }}
        >
          {t} ➜
        </span>
      ))}
    </div>
  );
}

function Topics() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <div className="rounded-[2.5rem] bg-white/85 p-5 shadow-soft backdrop-blur-sm sm:p-8">
      <Heading>Mövzunu seç</Heading>
      <div className="flex items-end gap-6">
        <div className="hidden shrink-0 flex-col items-center xl:flex">
          <div className="mb-2 max-w-[11rem] rounded-3xl rounded-bl-md bg-rose-soft px-4 py-2 text-sm font-bold text-rose-deep shadow-soft">
            Gəl, salamlaşmaqdan başlayaq! 👋
          </div>
          <CharacterAvatar who="mia" className="h-32 w-32 animate-float" />
        </div>

        <ul className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {topics.map((t, i) => (
            <li key={t.id}>
              <a
                href={t.ready ? `#/dersler?t=${t.id}` : undefined}
                className={cn(
                  "group relative flex h-full flex-col items-center rounded-3xl bg-gradient-to-b to-white p-4 text-center ring-2 transition-all",
                  tileTone[i % tileTone.length],
                  t.ready ? "ring-lilac/50 shadow-soft hover:-translate-y-1.5 hover:ring-lilac-deep" : "ring-white"
                )}
              >
                {!t.ready && (
                  <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs shadow-soft" title="Tezliklə">🔒</span>
                )}
                {t.ready && (
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-mint px-2 py-0.5 text-[0.65rem] font-extrabold text-mint-deep">AÇIQ</span>
                )}
                <span className={cn("my-2 text-5xl transition-transform group-hover:scale-110", !t.ready && "opacity-70")}>{t.emoji}</span>
                <span className="font-display text-base font-semibold leading-tight">{t.title}</span>
                <span className="mt-0.5 text-xs font-bold text-sky-deep">{t.de}</span>
              </a>
            </li>
          ))}
        </ul>

        <Signpost />
      </div>
      </div>
    </section>
  );
}

/* ── Cizgi film dərsləri (karusel) ── */
function LessonCard({ l }) {
  const ready = l.status === "ready";
  return (
    <article className="w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-lilac/15 transition hover:-translate-y-1 sm:w-72">
      <div className="relative aspect-video overflow-hidden">
        {l.thumb ? (
          <img src={l.thumb} alt="" className={cn("h-full w-full object-cover", !ready && "blur-[2px] brightness-90")} />
        ) : (
          <div className={cn("flex h-full w-full items-center justify-center bg-gradient-to-br text-6xl", thumbTone[l.tag])}>
            <span className="opacity-80">{l.emoji}</span>
          </div>
        )}
        {ready ? (
          <a href={`#/dersler?t=${l.topicId ?? "a1-1"}`} className="absolute inset-0 flex items-center justify-center bg-ink/0 transition hover:bg-ink/15" aria-label={`${l.title} — bax`}>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-2xl text-lilac-deep shadow-soft">▶</span>
          </a>
        ) : (
          <span className="absolute left-2 top-2">
            <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink-soft shadow-soft">
              {l.status === "soon" ? "⏳ Tezliklə" : "🔒 Kilidli"}
            </span>
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold leading-snug">{l.title}</h3>
        <div className="mt-2 flex items-center justify-between">
          <span className={cn("rounded-full px-3 py-0.5 text-xs font-bold", tagTone[l.tag])}>{l.topic}</span>
          {ready && <span className="flex gap-0.5"><Star className="w-4" /><Star className="w-4" /><Star className="w-4 text-lilac-soft" /></span>}
        </div>
      </div>
    </article>
  );
}

function Lessons() {
  const track = useRef(null);
  const scroll = (dir) => track.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  const Arrow = ({ dir }) => (
    <button
      onClick={() => scroll(dir)}
      className={cn(
        "absolute top-[38%] z-10 hidden h-11 w-11 items-center justify-center rounded-full bg-lilac-deep text-xl font-bold text-white shadow-pop transition hover:scale-105 md:flex",
        dir < 0 ? "-left-5" : "-right-5"
      )}
      aria-label={dir < 0 ? "Əvvəlki" : "Növbəti"}
    >
      {dir < 0 ? "‹" : "›"}
    </button>
  );
  return (
    <section data-stop="lessons" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-10 sm:px-6">
      <div className="rounded-[2.5rem] bg-white/90 p-5 shadow-soft backdrop-blur-sm sm:p-8">
      <div>
        <Heading action={{ href: "#/dersler", label: "Bütün dərslər" }}>Cizgi film dərsləri</Heading>
        <div className="relative">
          <Arrow dir={-1} />
          <div ref={track} className="-mx-1 flex snap-x gap-5 overflow-x-auto px-1 pb-4 [scrollbar-width:none]">
            {lessons.map((l) => <LessonCard key={l.id} l={l} />)}
          </div>
          <Arrow dir={1} />
        </div>
      </div>
      </div>
    </section>
  );
}

/* ── Oyunlar ── */
function Games() {
  return (
    <section data-stop="games" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-10 sm:px-6">
      <div className="rounded-[2.5rem] bg-white/90 p-5 shadow-soft backdrop-blur-sm sm:p-8">
        <Heading action={{ href: "#/oyunlar", label: "Bütün oyunlar" }}>Oyna və öyrən</Heading>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {games.map((g) => (
            <li key={g.id}>
              <a href="#/oyunlar" className="group block overflow-hidden rounded-3xl bg-white p-2 shadow-soft ring-1 ring-lilac/15 transition hover:-translate-y-1">
                <div className={cn("relative flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br", g.tone)}>
                  <span className="text-6xl drop-shadow-sm transition-transform group-hover:scale-110 group-hover:-rotate-6">{g.emoji}</span>
                  <span className="absolute bottom-2 left-1/2 flex h-10 w-10 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-mint-deep text-white ring-4 ring-white">▶</span>
                </div>
                <div className="px-2 pb-2 pt-7 text-center">
                  <h3 className="font-display text-base font-semibold">{g.title}</h3>
                  <p className="text-xs text-ink-soft">{g.text}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Yarış ── */
function ArenaBanner() {
  return (
    <section data-stop="arena" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-14 pt-10 sm:px-6">
      <div className="relative grid items-center gap-6 overflow-hidden rounded-[2.25rem] bg-gradient-to-r from-lilac-deep to-lilac p-8 text-white sm:p-10 md:grid-cols-[1fr_auto]">
        <Star className="absolute right-8 top-6 w-8 animate-twinkle" />
        <Sparkle className="absolute bottom-8 left-1/2 w-6 text-rose animate-twinkle [animation-delay:.5s]" />
        <div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold">🏆 Yarış meydanı</span>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Dostlarınla vaxta qarşı yarış!</h2>
          <p className="mt-2 max-w-xl text-white/85">⚡ Sürətli sözlər, 🃏 Yaddaş kartları, 🔗 Söz cütləri və 🎤 Düz de! Rekord qır, dostunu yarışa çağır və görün kim daha sürətlidir!</p>
        </div>
        <a href="#/yaris" className="w-fit rounded-full bg-sun px-7 py-4 font-display text-lg font-semibold text-ink shadow-[0_6px_0_0_rgb(168_107_0_/_0.45)] transition hover:-translate-y-0.5">
          Yarışa qoşul ⚔️
        </a>
      </div>
    </section>
  );
}

/* ── Günün motivasiyası ── */
function Motivation() {
  const m = motivationOfDay();
  return (
    <section className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-sun-soft via-white to-lilac-soft p-6 text-center shadow-soft ring-2 ring-sun/60 sm:p-8">
        <Sparkle className="absolute left-5 top-5 w-6 text-sun animate-twinkle" />
        <Star className="absolute bottom-5 right-6 w-6 animate-twinkle [animation-delay:.6s]" />
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sun-deep">Günün sözü</p>
        <button onClick={() => speak(m.de)} className="mt-2 font-display text-2xl font-extrabold text-sky-deep hover:underline sm:text-4xl" title="Dinlə">
          {m.de} <span className="text-xl align-middle">🔊</span>
        </button>
        <p className="mt-2 text-lg font-bold text-rose-deep sm:text-xl">{m.az}</p>
      </div>
    </section>
  );
}

/* ── Sözlər ── */
function Words() {
  const { user } = useStore();
  const goal = GOALS.find((g) => g.minutes === user?.profile?.goal?.minutes) ?? GOALS[0];
  const learned = user?.days?.[todayKey()]?.learned?.length ?? 0;
  const pct = Math.min(100, Math.round((learned / goal.words) * 100));
  return (
    <section data-stop="words" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-10 sm:px-6">
      <div className="grid items-center gap-6 rounded-[2.5rem] bg-white/90 p-6 shadow-soft backdrop-blur-sm sm:p-8 md:grid-cols-[auto_1fr_auto]">
        <div className="flex justify-center gap-2 text-5xl" aria-hidden="true">
          <span className="-rotate-6 rounded-3xl bg-sky-soft p-4 shadow-soft">🐶</span>
          <span className="rotate-3 rounded-3xl bg-rose-soft p-4 shadow-soft">🍎</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-lilac-deep sm:text-3xl">Söz kartları</h2>
          <p className="mt-1 text-ink-soft">Kartı çevir, dinlə və yadda saxla. Bu günkü hədəfin: <b>{goal.words} söz</b>.</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-lilac-soft">
            <div className="h-full rounded-full bg-gradient-to-r from-sun to-lilac-deep transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-sm font-bold text-ink-soft">{learned} / {goal.words} söz öyrənildi</p>
        </div>
        <a href="#/sozler" className="w-fit justify-self-center rounded-full bg-lilac-deep px-7 py-3.5 font-display text-lg font-semibold text-white shadow-pop transition hover:-translate-y-0.5">
          Kartlara keç ➜
        </a>
      </div>
    </section>
  );
}

/* ── Əlifba və qrammatika ── */
function Basics() {
  const cards = [
    { to: "#/elifba", de: "Das Alphabet", title: "Əlifba", text: "A-dan Z-yə, Ä Ö Ü ß ilə birlikdə. Hərfə toxun, dinlə!", icon: "🔤", tone: "from-sky-soft to-sky" },
    { to: "#/qrammatika", de: "Die Grammatik", title: "Qrammatika", text: "der, die, das; ich bin; ich habe — sadə qaydalar və testlər.", icon: "🧩", tone: "from-mint-soft to-mint" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <div className="grid gap-5 md:grid-cols-2">
        {cards.map((c) => (
          <a key={c.to} href={c.to} className={`group flex items-center gap-5 rounded-[2.5rem] bg-gradient-to-br ${c.tone} p-6 shadow-soft transition hover:-translate-y-1 sm:p-8`}>
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white text-5xl shadow-soft transition group-hover:rotate-6" aria-hidden="true">{c.icon}</span>
            <span className="min-w-0">
              <span className="block text-xs font-extrabold uppercase tracking-[0.2em] text-ink-soft">{c.de}</span>
              <span className="block font-display text-3xl font-bold">{c.title}</span>
              <span className="mt-1 block text-ink">{c.text}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ── Bu günkü addım (yuxarıda) ── */
function TodayStep({ step, onGo }) {
  return (
    <div className="mx-auto mt-5 flex max-w-4xl justify-center px-4">
      <button onClick={onGo} className="flex items-center gap-3 rounded-full bg-white/95 py-2 pl-2 pr-5 text-left shadow-soft ring-2 ring-sun transition hover:-translate-y-0.5">
        <GuideStar className="h-10 w-10" />
        <span className="leading-tight">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-sun-deep">Ulduz yolu · bu günkü addımın</span>
          <span className="block font-display text-lg font-bold">{step.label}: <span className="font-semibold text-ink-soft">{step.why}</span></span>
        </span>
      </button>
    </div>
  );
}

export default function Home() {
  const { user } = useStore();
  const box = useRef(null);
  const step = nextStep(user);
  const motion = user?.settings?.motion !== false;
  const go = () => box.current?.querySelector(`[data-stop="${step.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  return (
    <>
      <Hero />
      <TodayStep step={step} onGo={go} />
      <Motivation />
      <div ref={box} className="relative lg:pl-24">
        <StarGuide containerRef={box} step={step} motion={motion} />
        <Topics />
        <Lessons />
        <Words />
        <Basics />
        <Games />
        <ArenaBanner />
      </div>
    </>
  );
}
