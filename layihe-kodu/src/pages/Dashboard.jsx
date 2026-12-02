import { useState } from "react";
import { useStore, todayKey, streakOf, reviewWords, wordCategory } from "@/lib/store";
import { words as allWords } from "@/data/words";
import { speak } from "@/lib/speech";
import Avatar from "@/components/Avatar";
import GoalPicker from "@/components/GoalPicker";
import { Star } from "@/components/Decor";
import { cn } from "@/lib/utils";

const dict = Object.fromEntries(allWords.map((w) => [w.de, w]));
const weekdays = ["B", "Be", "Ça", "Ç", "Ca", "C", "Ş"]; // bazar, bazar ertəsi, …

function Ring({ value, max, color, label, unit }) {
  const pct = Math.min(1, max ? value / max : 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-36 w-36">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" strokeWidth="12" className="stroke-cream" />
          <circle
            cx="60" cy="60" r={r} fill="none" strokeWidth="12" strokeLinecap="round"
            stroke={color} strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
            style={{ transition: "stroke-dashoffset .8s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-bold">{value}<span className="text-lg text-ink-soft">/{max}</span></span>
          <span className="text-xs font-bold text-ink-soft">{unit}</span>
        </div>
      </div>
      <span className="mt-2 font-bold">{label}</span>
    </div>
  );
}

export default function Dashboard() {
  const { user, setProfile } = useStore();
  const [editGoal, setEditGoal] = useState(false);

  const goal = user.profile.goal;
  const today = user.days?.[todayKey()] ?? { min: 0, correct: 0, wrong: 0, learned: [] };
  const learnedToday = today.learned.length;
  const leftWords = Math.max(0, goal.words - learnedToday);
  const leftMin = Math.max(0, goal.minutes - today.min);
  const goalDone = leftWords === 0;
  const streak = streakOf(user.days);
  const totalLearned = Object.values(user.words ?? {}).filter((s) => wordCategory(s) === "learned").length;
  const review = reviewWords(user.words);
  // Bu gün öyrənilməli yeni sözlər: hələ heç düzgün cavablanmamış sözlərdən hədəf qədər
  const newToLearn = allWords
    .filter((w) => wordCategory(user.words?.[w.de]) === "new" && !today.learned.includes(w.de))
    .slice(0, leftWords);

  // Son 7 gün
  const week = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = todayKey(d);
    const day = user.days?.[k];
    return { k, label: weekdays[d.getDay()], active: day && (day.min > 0 || day.correct > 0), met: day && day.learned.length >= goal.words, today: i === 6 };
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Başlıq */}
      <div className="flex flex-col items-center gap-5 rounded-[2rem] bg-white p-6 shadow-soft sm:flex-row sm:p-8">
        <Avatar size={110} />
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-3xl font-bold sm:text-4xl">Hallo, {user.profile.name}! 👋</h1>
          <p className="mt-1 text-lg text-ink-soft">
            Gündəlik hədəfin: <b className="text-lilac-deep">{goal.minutes === 30 ? "30+" : goal.minutes} dəqiqə · {goal.words} söz</b>
            <button onClick={() => setEditGoal((e) => !e)} className="ml-2 text-sm font-bold text-sky-deep hover:underline">dəyiş</button>
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            <a href="#/qarderob" className="rounded-full bg-lilac-deep px-5 py-2.5 font-display font-extrabold text-white shadow-pop transition hover:-translate-y-0.5">
              Qarderob
            </a>
            <a href="#/avatar" className="rounded-full bg-white px-5 py-2.5 font-display font-extrabold text-lilac-deep ring-2 ring-lilac/40 transition hover:bg-lilac-soft">
              Personajı dəyiş
            </a>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="rounded-3xl bg-rose-soft px-5 py-3 text-center">
            <p className={cn("text-4xl", streak > 0 && "animate-float")}>🔥</p>
            <p className="font-display text-2xl font-bold text-rose-deep">{streak}</p>
            <p className="text-xs font-bold text-rose-deep">gün ardıcıl</p>
          </div>
          <div className="rounded-3xl bg-sun-soft px-5 py-3 text-center">
            <Star className="mx-auto w-10" />
            <p className="font-display text-2xl font-bold text-sun-deep">{user.stars}</p>
            <p className="text-xs font-bold text-sun-deep">ulduz</p>
          </div>
        </div>
      </div>

      {editGoal && (
        <div className="mt-6 animate-pop-in rounded-[2rem] bg-lilac-soft p-6">
          <h2 className="mb-5 text-center text-2xl font-bold">Yeni hədəf seç</h2>
          <GoalPicker value={goal} compact saveLabel="Yadda saxla" onSave={(g) => { setProfile({ goal: g }); setEditGoal(false); }} />
        </div>
      )}

      {/* Xatırlatma */}
      <div className={cn("mt-6 flex flex-col items-center gap-4 rounded-[2rem] p-5 sm:flex-row", goalDone ? "bg-mint-soft" : "bg-sun-soft")}>
        <span className="text-4xl">{goalDone ? "🎉" : "⏰"}</span>
        <p className={cn("flex-1 text-center font-display text-xl font-semibold sm:text-left", goalDone ? "text-mint-deep" : "text-sun-deep")}>
          {goalDone
            ? "Bugünkü hədəfə çatdın! Sabah da gəl ki, ardıcıl günlərin qırılmasın."
            : `Unutma: bugünkü hədəfə ${leftWords} söz${leftMin > 0 ? ` və ${leftMin} dəqiqə` : ""} qalıb!`}
        </p>
        {!goalDone && (
          <a href="#/oyunlar" className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop">Məşq et ➜</a>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Bugünkü irəliləyiş */}
        <div className="rounded-[2rem] bg-white p-6 shadow-soft lg:col-span-2">
          <h2 className="text-2xl font-bold text-lilac-deep">Bu gün</h2>
          <div className="mt-5 flex flex-wrap items-center justify-around gap-6">
            <Ring value={learnedToday} max={goal.words} color="#6d3fd1" label="Yeni sözlər" unit="söz" />
            <Ring value={today.min} max={goal.minutes} color="#23804a" label="Məşq vaxtı" unit="dəqiqə" />
            <div className="grid gap-3">
              <div className="rounded-2xl bg-mint-soft px-5 py-3">
                <p className="font-display text-3xl font-bold text-mint-deep">{today.correct}</p>
                <p className="text-sm font-bold text-mint-deep">düzgün cavab</p>
              </div>
              <div className="rounded-2xl bg-rose-soft px-5 py-3">
                <p className="font-display text-3xl font-bold text-rose-deep">{today.wrong}</p>
                <p className="text-sm font-bold text-rose-deep">səhv</p>
              </div>
            </div>
          </div>

          {learnedToday > 0 && (
            <div className="mt-6">
              <p className="text-sm font-bold text-ink-soft">Bu gün öyrəndiklərin:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {today.learned.map((de) => (
                  <button key={de} onClick={() => speak(de)} className="rounded-full bg-sky-soft px-3 py-1.5 font-bold text-sky-deep hover:bg-sky/40">
                    {dict[de]?.emoji} {de} 🔊
                  </button>
                ))}
              </div>
            </div>
          )}

          {newToLearn.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-bold text-ink-soft">Bu gün öyrənəcəyin sözlər:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {newToLearn.map((w) => (
                  <button key={w.de} onClick={() => speak(w.de)} className="rounded-full bg-lilac-soft px-3 py-1.5 font-bold text-lilac-deep hover:bg-lilac/40">
                    {w.emoji} {w.de} <span className="font-semibold text-ink-soft">— {w.az}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Həftə və ümumi */}
        <div className="space-y-6">
          <div className="rounded-[2rem] bg-white p-6 shadow-soft">
            <h2 className="text-2xl font-bold text-lilac-deep">Bu həftə</h2>
            <div className="mt-4 flex justify-between">
              {week.map((d) => (
                <div key={d.k} className="flex flex-col items-center gap-1">
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full text-lg",
                      d.met ? "bg-mint text-mint-deep" : d.active ? "bg-rose-soft" : "bg-cream",
                      d.today && "ring-2 ring-lilac-deep"
                    )}
                  >
                    {d.met ? "✓" : d.active ? "🔥" : ""}
                  </span>
                  <span className="text-xs font-bold text-ink-soft">{d.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs font-semibold text-ink-soft">🔥 məşq etdin · ✓ hədəfə çatdın</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-3xl bg-white p-4 text-center shadow-soft">
              <p className="font-display text-3xl font-bold text-sky-deep">{totalLearned}</p>
              <p className="text-xs font-bold text-ink-soft">cəmi öyrənilən söz</p>
            </div>
            <div className="rounded-3xl bg-white p-4 text-center shadow-soft">
              <p className="font-display text-3xl font-bold text-rose-deep">{review.length}</p>
              <p className="text-xs font-bold text-ink-soft">təkrarlamalı</p>
            </div>
          </div>
        </div>
      </div>

      {/* Təkrar siyahısı */}
      <div className="mt-6 rounded-[2rem] bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-rose-deep">🔁 Təkrarla — səhv etdiyin sözlər</h2>
          {review.length > 0 && <a href="#/oyunlar" className="rounded-full bg-rose-deep px-5 py-2.5 font-display font-semibold text-white">Bu sözləri məşq et</a>}
        </div>
        {review.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-mint-soft p-4 font-bold text-mint-deep">Təkrarlanacaq söz yoxdur. Əla gedirsən! 🌟</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {review.map((w) => (
              <li key={w.de} className="flex items-center gap-3 rounded-2xl bg-cream p-3">
                <span className="text-3xl">{dict[w.de]?.emoji ?? "📝"}</span>
                <span className="min-w-0 flex-1">
                  <button onClick={() => speak(w.de)} className="block font-display text-lg font-semibold text-sky-deep hover:underline">{w.de} 🔊</button>
                  <span className="text-sm text-ink-soft">{dict[w.de]?.az}</span>
                </span>
                <span className="rounded-full bg-rose-soft px-2.5 py-1 text-xs font-extrabold text-rose-deep">✗ {w.w}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
