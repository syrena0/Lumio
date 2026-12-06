import { useRef } from "react";
import Hero from "@/components/home/Hero";
import StarGuide, { nextStep, GuideStar } from "@/components/home/StarGuide";
import { motivationOfDay } from "@/data/motivation";
import { useStore, todayKey, GOALS } from "@/lib/store";
import { speak } from "@/lib/speech";
import { Star, Sparkle } from "@/components/Decor";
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

function Heading({ children, action, sub }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold text-lilac-deep sm:text-3xl">{children}</h2>
        {sub && <p className="mt-1 text-ink-soft">{sub}</p>}
      </div>
      {action && (
        <a href={action.href} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-lilac-deep ring-2 ring-lilac/40 transition hover:bg-lilac-soft">
          {action.label} →
        </a>
      )}
    </div>
  );
}

/* ── Bu gün: günün sözü + ulduz yolunun növbəti addımı (bir kartda) ── */
function Today({ step, onGo }) {
  const m = motivationOfDay();
  return (
    <section className="mx-auto max-w-5xl px-4 pt-4 sm:px-6 sm:pt-6">
      <div className="grid overflow-hidden rounded-[2rem] bg-white/95 shadow-soft ring-2 ring-sun/50 md:grid-cols-[1.3fr_1fr]">
        <div className="relative flex items-center gap-3 bg-gradient-to-br from-sun-soft to-white px-5 py-4 text-left md:block md:p-7 md:text-center">
          <Sparkle className="absolute right-4 top-4 w-5 text-sun animate-twinkle md:left-5 md:right-auto md:top-5" />
          <button onClick={() => speak(m.de)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-soft md:hidden" aria-label="Dinlə">🔊</button>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-sun-deep md:text-xs">Günün sözü</p>
            <button onClick={() => speak(m.de)} className="mt-0.5 block font-display text-xl font-extrabold leading-tight text-sky-deep hover:underline md:mx-auto md:mt-2 md:text-3xl" title="Dinlə">
              {m.de}
            </button>
            <p className="text-sm font-bold leading-snug text-rose-deep md:mt-1 md:text-lg">{m.az}</p>
          </div>
        </div>
        <button onClick={onGo} className="flex items-center gap-3 px-5 py-4 text-left transition hover:bg-lilac-soft/50 md:gap-4 md:p-7">
          <GuideStar className="h-11 w-11 shrink-0 md:h-14 md:w-14" />
          <span className="min-w-0">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.2em] text-ink-soft md:text-xs">Bu günkü addımın</span>
            <span className="mt-0.5 block font-display text-xl font-bold text-lilac-deep md:mt-1 md:text-2xl">{step.label} →</span>
            <span className="block text-sm font-semibold text-ink-soft">{step.why}</span>
          </span>
        </button>
      </div>
    </section>
  );
}

const CARD = "rounded-[2.5rem] bg-white/95 p-5 shadow-soft sm:p-8";

/* ── Cizgi film dərsləri: hazır dərslər + bir "tezliklə" kartı ── */
function LessonCard({ l }) {
  return (
    <a href={`#/dersler?t=${l.topicId ?? "a1-1"}`} className="group block w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-lilac/15 transition hover:-translate-y-1 sm:w-80">
      <div className="relative aspect-video overflow-hidden">
        <img src={l.thumb} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute inset-0 flex items-center justify-center bg-ink/0 transition group-hover:bg-ink/10">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-2xl text-lilac-deep shadow-soft">▶</span>
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold leading-snug">{l.title}</h3>
        <span className={cn("mt-2 inline-block rounded-full px-3 py-0.5 text-sm font-bold", tagTone[l.tag])}>{l.topic}</span>
      </div>
    </a>
  );
}

function SoonCard({ list }) {
  return (
    <a href="#/dersler" className="flex w-64 shrink-0 snap-start flex-col justify-between rounded-3xl bg-gradient-to-br from-lilac-soft to-sky-soft p-5 shadow-soft ring-1 ring-lilac/15 sm:w-80">
      <div>
        <p className="font-display text-xl font-bold text-lilac-deep">Tezliklə {list.length} yeni dərs</p>
        <ul className="mt-3 space-y-1.5">
          {list.slice(0, 4).map((l) => (
            <li key={l.id} className="flex items-center gap-2 text-sm font-bold text-ink-soft">
              <span className="h-2 w-2 rounded-full bg-lilac" />
              {l.topic}
            </li>
          ))}
          {list.length > 4 && <li className="text-sm font-bold text-ink-soft">və daha {list.length - 4} mövzu…</li>}
        </ul>
      </div>
      <span className="mt-4 text-sm font-extrabold text-lilac-deep">Bütün mövzular →</span>
    </a>
  );
}

function Lessons() {
  const track = useRef(null);
  const ready = lessons.filter((l) => l.status === "ready");
  const soon = lessons.filter((l) => l.status !== "ready");
  const scroll = (dir) => track.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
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
    <section data-stop="lessons" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-8 sm:px-6">
      <div className={CARD}>
        <Heading action={{ href: "#/dersler", label: "Bütün dərslər" }} sub="Leo almanca danışır, Mia Azərbaycanca izah edir.">
          Cizgi film dərsləri
        </Heading>
        <div className="relative">
          {ready.length + 1 > 3 && <Arrow dir={-1} />}
          <div ref={track} className="-mx-1 flex snap-x gap-5 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
            {ready.map((l) => <LessonCard key={l.id} l={l} />)}
            {soon.length > 0 && <SoonCard list={soon} />}
          </div>
          {ready.length + 1 > 3 && <Arrow dir={1} />}
        </div>
      </div>
    </section>
  );
}

/* ── Sözlər və əlifba: yan-yana iki kart ── */
function WordsAndAlphabet() {
  const { user } = useStore();
  const goal = GOALS.find((g) => g.minutes === user?.profile?.goal?.minutes) ?? GOALS[0];
  const learned = user?.days?.[todayKey()]?.learned?.length ?? 0;
  const pct = Math.min(100, Math.round((learned / goal.words) * 100));
  return (
    <section data-stop="words" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-8 sm:px-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className={cn(CARD, "flex flex-col")}>
          <p lang="de" className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-soft">Die Wörter</p>
          <h2 className="mt-1 text-2xl font-bold text-lilac-deep sm:text-3xl">Söz kartları</h2>
          <p className="mt-1 text-ink-soft">Kartı çevir, dinlə və yadda saxla. Bu günkü hədəfin: <b>{goal.words} söz</b>.</p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-lilac-soft">
            <div className="h-full rounded-full bg-gradient-to-r from-sun to-lilac-deep transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-sm font-bold text-ink-soft">{learned} / {goal.words} söz öyrənildi</p>
          <div className="mt-auto pt-5">
            <a href="#/sozler" className="inline-block rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop transition hover:-translate-y-0.5">
              Kartlara keç →
            </a>
          </div>
        </div>
        <a href="#/elifba" className={cn(CARD, "group flex flex-col bg-gradient-to-br from-sky-soft to-white transition hover:-translate-y-1")}>
          <p lang="de" className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-soft">Das Alphabet</p>
          <h2 className="mt-1 text-2xl font-bold text-lilac-deep sm:text-3xl">Əlifba</h2>
          <p className="mt-1 text-ink-soft">A-dan Z-yə, Ä Ö Ü ß ilə birlikdə. Hərfə toxun və dinlə.</p>
          <div className="mt-4 flex gap-2" aria-hidden="true">
            {["A", "B", "C", "Ä", "ß"].map((l, i) => (
              <span key={l} className={cn("flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-display text-2xl font-extrabold shadow-soft transition group-hover:-translate-y-1", ["text-sky-deep", "text-rose-deep", "text-mint-deep", "text-sun-deep", "text-lilac-deep"][i])} style={{ transitionDelay: `${i * 40}ms` }}>
                {l}
              </span>
            ))}
          </div>
          <div className="mt-auto pt-5">
            <span className="inline-block rounded-full bg-white px-6 py-3 font-display font-semibold text-lilac-deep ring-2 ring-lilac/40">Əlifbaya keç →</span>
          </div>
        </a>
      </div>
    </section>
  );
}

/* ── Oyunlar ── */
function Games() {
  return (
    <section data-stop="games" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-8 sm:px-6">
      <div className={CARD}>
        <Heading action={{ href: "#/oyunlar", label: "Bütün oyunlar" }} sub="Öyrəndiyin sözlərlə oyna, ulduz qazan.">
          Oyna və öyrən
        </Heading>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {games.map((g, i) => (
            // tək qalan sonuncu kart telefonda bütün eni tutur
            <li key={g.id} className={cn("flex", i === games.length - 1 && games.length % 2 === 1 && "col-span-2 sm:col-span-1")}>
              <a href={`#/oyunlar?g=${g.id}`} className="group flex w-full flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-soft ring-1 ring-lilac/15 transition hover:-translate-y-1">
                <div className={cn("relative flex items-center justify-center rounded-2xl bg-gradient-to-br", g.tone, i === games.length - 1 && games.length % 2 === 1 ? "aspect-[8/3] sm:aspect-[4/3]" : "aspect-[4/3]")}>
                  <span className="text-6xl drop-shadow-sm transition-transform group-hover:-rotate-6 group-hover:scale-110" aria-hidden="true">{g.emoji}</span>
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-3 text-center">
                  <h3 className="font-display text-base font-semibold leading-tight">{g.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{g.text}</p>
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
    <section data-stop="arena" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-14 pt-8 sm:px-6">
      <div className="relative grid items-center gap-6 overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-lilac-deep to-lilac p-8 text-white shadow-soft sm:p-10 md:grid-cols-[1fr_auto]">
        <Star className="absolute right-8 top-6 w-8 animate-twinkle" />
        <div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold">Yarış meydanı</span>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Dostlarınla vaxta qarşı yarış!</h2>
          <p className="mt-2 max-w-xl text-white/90">Sürətli sözlər, yaddaş kartları, söz cütləri və tələffüz yarışı. Rekord qır, dostunu çağır və görün kim daha sürətlidir!</p>
        </div>
        <a href="#/yaris" className="w-fit rounded-full bg-sun px-7 py-4 font-display text-lg font-semibold text-ink shadow-[0_6px_0_0_rgb(168_107_0_/_0.45)] transition hover:-translate-y-0.5">
          Yarışa qoşul →
        </a>
      </div>
    </section>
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
      <Today step={step} onGo={go} />
      {/* geniş ekranda ulduz yolu üçün iki tərəfdən bərabər boşluq: səhifə ortada qalır */}
      <div ref={box} className="relative min-[1344px]:px-24">
        <StarGuide containerRef={box} step={step} motion={motion} />
        <Lessons />
        <WordsAndAlphabet />
        <Games />
        <ArenaBanner />
      </div>
    </>
  );
}
