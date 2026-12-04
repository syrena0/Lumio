import { useEffect, useState } from "react";
import { useStore, GOALS, WELCOME_STARS } from "@/lib/store";
import { Logo } from "@/components/Navbar";
import { SkyDecor, Star } from "@/components/Decor";
import { useToast } from "@/components/toast/ToastProvider";
import { useCelebrate } from "@/components/Celebration";
import { cn } from "@/lib/utils";
import CharacterStage from "@/components/CharacterStage";

const STEPS = [
  { id: "profile", title: "Profil", emoji: "🙋", required: true },
  { id: "level", title: "Səviyyə", emoji: "📶", required: false },
  { id: "aims", title: "Məqsədlər", emoji: "🎯", required: false },
  { id: "time", title: "Gündəlik vaxt", emoji: "⏰", required: true },
  { id: "review", title: "Təsdiq", emoji: "✅", required: true },
];

const LEVELS = [
  { id: "zero", emoji: "🌱", title: "Sıfırdan başlayıram", text: "Hələ heç bir alman sözü bilmirəm" },
  { id: "some", emoji: "🌿", title: "Bir neçə söz bilirəm", text: "Məsələn, Hallo və Danke" },
  { id: "a1", emoji: "🌳", title: "Sadə cümlələr qururam", text: "Özümü almanca təqdim edə bilirəm" },
];

const AIMS = [
  { id: "friends", emoji: "🗣️", title: "Dostlarla danışmaq" },
  { id: "school", emoji: "🏫", title: "Məktəb üçün" },
  { id: "travel", emoji: "✈️", title: "Almaniyaya getmək" },
  { id: "cartoons", emoji: "📺", title: "Almanca cizgi filmlərinə baxmaq" },
  { id: "fun", emoji: "✨", title: "Sadəcə xoşuma gəlir" },
];

const emptyData = { name: "", character: null, level: null, aims: [], goalMinutes: null };

function Stepper({ step, done }) {
  return (
    <>
      {/* Böyük ekran: üfüqi addımlar */}
      <ol className="hidden items-center sm:flex" aria-label="Qeydiyyat addımları">
        {STEPS.map((s, i) => {
          const state = i === step ? "active" : done.includes(i) || i < step ? "done" : "todo";
          return (
            <li key={s.id} className="flex flex-1 items-center last:flex-none" aria-current={i === step ? "step" : undefined}>
              <span className="flex flex-col items-center gap-1.5">
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold ring-4 transition-all duration-300",
                    state === "active" && "scale-110 bg-lilac-deep text-white ring-lilac-soft",
                    state === "done" && "bg-mint text-mint-deep ring-mint-soft",
                    state === "todo" && "bg-white text-ink-soft ring-white"
                  )}
                >
                  {state === "done" ? "✓" : s.emoji}
                </span>
                <span className={cn("text-xs font-bold", state === "active" ? "text-lilac-deep" : "text-ink-soft")}>
                  {s.title}
                  {!s.required && <span className="font-semibold opacity-70"> (istəyə bağlı)</span>}
                </span>
              </span>
              {i < STEPS.length - 1 && (
                <span className="mx-2 mb-6 h-1 flex-1 overflow-hidden rounded-full bg-white">
                  <span className={cn("block h-full rounded-full bg-mint-deep transition-all duration-500", i < step ? "w-full" : "w-0")} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {/* Telefon: sadə göstərici */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="text-lilac-deep">{STEPS[step].emoji} {STEPS[step].title}</span>
          <span className="text-ink-soft">Addım {step + 1} / {STEPS.length}</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white">
          <div className="h-full rounded-full bg-gradient-to-r from-lilac to-lilac-deep transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>
    </>
  );
}

function Choice({ on, onClick, children, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "relative rounded-3xl bg-white p-5 text-center shadow-soft ring-4 transition hover:-translate-y-1",
        on ? "ring-lilac-deep" : "ring-transparent",
        className
      )}
    >
      {on && <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-mint text-sm font-bold text-mint-deep">✓</span>}
      {children}
    </button>
  );
}

export default function Onboarding() {
  const { user, setProfile, logout } = useStore();
  const toast = useToast();
  const celebrate = useCelebrate();
  const KEY = `lumio_onboarding_${user.email}`;

  // Yarımçıq qalmış qeydiyyatı bərpa et
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch {
      return null;
    }
  })();
  const [step, setStep] = useState(saved?.step ?? 0);
  const [data, setData] = useState({ ...emptyData, ...(saved?.data ?? {}) });
  const [skipped, setSkipped] = useState(saved?.skipped ?? []);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [turn, setTurn] = useState({ leo: 0, mia: 0 });
  // Profil artıq yaradılıbsa (məs. təsdiqdən sonra səhifə yeniləndi), tamamlama ekranını göstər
  const [complete, setComplete] = useState(Boolean(user.profile?.goal && user.profile?.onboarded === false));

  useEffect(() => {
    if (!complete) localStorage.setItem(KEY, JSON.stringify({ step, data, skipped }));
  }, [KEY, step, data, skipped, complete]);

  const resumed = Boolean(saved && (saved.step > 0 || saved.data?.name));
  useEffect(() => {
    if (resumed) toast.info("Qaldığın yerdən davam edək", { description: `Addım ${step + 1} / ${STEPS.length}` });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (patch) => {
    setData((d) => ({ ...d, ...patch }));
    setErrors({});
  };

  const validate = (i) => {
    const e = {};
    if (STEPS[i].id === "profile") {
      if (data.name.trim().length < 2) e.name = "Adını yaz (ən azı 2 hərf).";
      if (!data.character) e.character = "Leonu və ya Mianı seç.";
    }
    if (STEPS[i].id === "time" && !data.goalMinutes) e.goalMinutes = "Gündəlik vaxtı seç.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const go = (to) => {
    setErrors({});
    setStep(to);
  };

  const next = () => {
    if (!validate(step)) return;
    setSkipped((s) => s.filter((x) => x !== step));
    go(step + 1);
  };
  const skip = () => {
    setSkipped((s) => [...new Set([...s, step])]);
    go(step + 1);
  };

  const confirm = () => {
    if (saving) return; // iki dəfə basılmasın
    for (const i of [0, 3]) {
      if (!validate(i)) return go(i);
    }
    setSaving(true);
    const goal = GOALS.find((g) => g.minutes === data.goalMinutes);
    // Profil yalnız bir dəfə yaradılır: mövcuddursa üzərinə yazılır, ikinci profil yaranmır
    setProfile({
      name: data.name.trim(),
      character: data.character,
      level: skipped.includes(1) ? null : data.level,
      aims: skipped.includes(2) ? [] : data.aims,
      goal,
      onboarded: false,
    });
    localStorage.removeItem(KEY);
    setComplete(true);
    celebrate();
  };

  const finish = () => {
    setProfile({ onboarded: true });
    toast.success(`Xoş gəldin, ${data.name.trim() || user.profile?.name}!`, { description: `Hədiyyə: ${WELCOME_STARS} ulduz ⭐` });
  };

  const goal = GOALS.find((g) => g.minutes === data.goalMinutes);
  const s = STEPS[step];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-lilac-soft via-cream to-cream">
      <SkyDecor />
      <div className="relative mx-auto flex max-w-4xl flex-col px-4 py-6 sm:py-8">
        <div className="flex items-center justify-between">
          <Logo />
          {!complete && (
            <button onClick={logout} className="rounded-full px-4 py-2 text-sm font-bold text-ink-soft hover:bg-white">
              Hesabı dəyiş
            </button>
          )}
        </div>

        {complete ? (
          <div className="mx-auto mt-16 max-w-lg animate-pop-in rounded-[2.5rem] bg-white p-8 text-center shadow-soft sm:p-10">
            <div className="flex justify-center">
              <CharacterStage who={user.profile?.character ?? data.character ?? "leo"} height={230} turnKey={1} active />
            </div>
            <h1 className="mt-6 text-3xl font-bold sm:text-4xl">Hər şey hazırdır, {user.profile?.name}!</h1>
            <p className="mt-3 text-lg text-ink-soft">
              Hər gün <b className="text-lilac-deep">{user.profile?.goal?.words} yeni söz</b> öyrənəcəksən. Leo ilə Mia səni gözləyir!
            </p>
            <p className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full bg-sun-soft px-5 py-2 font-display text-lg font-semibold text-sun-deep">
              <Star className="w-6" /> {WELCOME_STARS} hədiyyə ulduz
            </p>
            <button onClick={finish} className="mt-8 w-full rounded-full bg-lilac-deep py-4 font-display text-xl font-semibold text-white shadow-pop transition hover:-translate-y-0.5">
              Macəraya başla →
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 rounded-[2rem] bg-white/70 p-4 backdrop-blur sm:p-6">
              <Stepper step={step} done={[...Array(step).keys()].filter((i) => !skipped.includes(i))} />
            </div>

            <div key={step} className="mt-8 animate-pop-in">
              <h1 className="text-center text-3xl font-bold sm:text-4xl">
                {s.id === "profile" && "Gəl tanış olaq!"}
                {s.id === "level" && "Alman dilini nə qədər bilirsən?"}
                {s.id === "aims" && "Niyə alman dili öyrənirsən?"}
                {s.id === "time" && "Hər gün neçə dəqiqə öyrənək?"}
                {s.id === "review" && "Hər şey düzdür?"}
              </h1>
              <p className="mt-2 text-center text-ink-soft">
                {s.id === "profile" && "Adını yaz və kiminlə öyrənəcəyini seç."}
                {s.id === "level" && "Dərsləri sənə uyğun hazırlayaq."}
                {s.id === "aims" && "Bir neçəsini seçə bilərsən."}
                {s.id === "time" && "Seçiminə görə hər gün neçə söz öyrənəcəyini hesablayacağıq."}
                {s.id === "review" && "Bir də bax. Dəyişmək istəsən, “Dəyiş”ə bas."}
              </p>

              <div className="mt-8">
                {s.id === "profile" && (
                  <div className="flex flex-col items-center">
                    <label className="w-full max-w-sm">
                      <span className="mb-1.5 block text-sm font-bold">Sənin adın *</span>
                      <input
                        value={data.name}
                        onChange={(e) => set({ name: e.target.value })}
                        maxLength={20}
                        placeholder="Məs. Aylin"
                        aria-invalid={Boolean(errors.name)}
                        className={cn("w-full rounded-2xl border-2 bg-white px-5 py-3.5 text-center font-display text-xl font-semibold outline-none focus:border-lilac-deep", errors.name ? "border-rose-deep" : "border-lilac/30")}
                      />
                      {errors.name && <span className="mt-1 block text-sm font-bold text-rose-deep" role="alert">{errors.name}</span>}
                    </label>
                    <div className="mt-6 grid w-full max-w-xl grid-cols-2 gap-4">
                      {["leo", "mia"].map((c) => (
                        <Choice
                          key={c}
                          on={data.character === c}
                          onClick={() => {
                            set({ character: c });
                            setTurn((t) => ({ ...t, [c]: t[c] + 1 }));
                          }}
                          className={cn("bg-gradient-to-b pt-6", c === "leo" ? "from-sky-soft to-white" : "from-rose-soft to-white")}
                        >
                          <CharacterStage who={c} height={230} turnKey={turn[c]} active={data.character === c} className="mx-auto" />
                          <span className="mt-3 block font-display text-2xl font-bold">{c === "leo" ? "Leo" : "Mia"}</span>
                          <span className={cn("mt-1 inline-block rounded-2xl px-3 py-1 text-sm font-semibold", c === "leo" ? "bg-sky-soft text-sky-deep" : "bg-rose-soft text-rose-deep")}>
                            {c === "leo" ? "Hallo! Ich bin Leo." : "Salam! Mənim adım Miadır."}
                          </span>
                        </Choice>
                      ))}
                    </div>
                    {errors.character && <span className="mt-3 text-sm font-bold text-rose-deep" role="alert">{errors.character}</span>}
                  </div>
                )}

                {s.id === "level" && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    {LEVELS.map((l) => (
                      <Choice key={l.id} on={data.level === l.id} onClick={() => set({ level: l.id })}>
                        <span className="text-5xl">{l.emoji}</span>
                        <span className="mt-2 block font-display text-xl font-bold">{l.title}</span>
                        <span className="text-sm text-ink-soft">{l.text}</span>
                      </Choice>
                    ))}
                  </div>
                )}

                {s.id === "aims" && (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {AIMS.map((a) => {
                      const on = data.aims.includes(a.id);
                      return (
                        <Choice key={a.id} on={on} onClick={() => set({ aims: on ? data.aims.filter((x) => x !== a.id) : [...data.aims, a.id] })}>
                          <span className="text-4xl">{a.emoji}</span>
                          <span className="mt-2 block font-display text-lg font-semibold">{a.title}</span>
                        </Choice>
                      );
                    })}
                  </div>
                )}

                {s.id === "time" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-3">
                      {GOALS.map((g) => (
                        <Choice key={g.minutes} on={data.goalMinutes === g.minutes} onClick={() => set({ goalMinutes: g.minutes })}>
                          <span className="text-5xl">{g.emoji}</span>
                          <span className="mt-2 block font-display text-2xl font-bold">{g.label}</span>
                          <span className="text-sm font-bold text-ink-soft">{g.sub}</span>
                          <span className="mt-3 inline-block rounded-full bg-sky-soft px-3 py-1 text-sm font-bold text-sky-deep">gündə {g.words} yeni söz</span>
                        </Choice>
                      ))}
                    </div>
                    {errors.goalMinutes && <p className="mt-3 text-center text-sm font-bold text-rose-deep" role="alert">{errors.goalMinutes}</p>}
                  </>
                )}

                {s.id === "review" && (
                  <ul className="mx-auto grid max-w-xl gap-3">
                    {[
                      { i: 0, label: "Ad və avatar", value: data.name ? `${data.name} · ${data.character === "mia" ? "Mia" : data.character === "leo" ? "Leo" : "—"}` : "—" },
                      { i: 1, label: "Səviyyə", value: skipped.includes(1) || !data.level ? "Keçildi" : LEVELS.find((l) => l.id === data.level)?.title },
                      { i: 2, label: "Məqsədlər", value: skipped.includes(2) || !data.aims.length ? "Keçildi" : data.aims.map((id) => AIMS.find((a) => a.id === id)?.emoji + " " + AIMS.find((a) => a.id === id)?.title).join(", ") },
                      { i: 3, label: "Gündəlik vaxt", value: goal ? `${goal.label} · gündə ${goal.words} söz` : "—" },
                    ].map((r) => (
                      <li key={r.i} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft">
                        <span className="text-2xl">{STEPS[r.i].emoji}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-extrabold uppercase tracking-wider text-ink-soft">{r.label}</span>
                          <span className="block font-semibold">{r.value}</span>
                        </span>
                        <button onClick={() => go(r.i)} className="rounded-full px-3 py-1.5 text-sm font-bold text-lilac-deep hover:bg-lilac-soft">Dəyiş</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Naviqasiya */}
            <div className="mt-10 flex items-center justify-between gap-3">
              <button
                onClick={() => go(step - 1)}
                disabled={step === 0}
                className="rounded-full px-5 py-3 font-bold text-ink-soft transition hover:bg-white disabled:invisible"
              >
                ← Geri
              </button>
              <div className="flex gap-2">
                {!s.required && (
                  <button onClick={skip} className="rounded-full px-5 py-3 font-bold text-ink-soft hover:bg-white">
                    Keç
                  </button>
                )}
                {s.id === "review" ? (
                  <button onClick={confirm} disabled={saving} className="rounded-full bg-mint-deep px-8 py-3.5 font-display text-lg font-semibold text-white shadow-[0_6px_0_0_rgb(35_128_74_/_0.3)] transition hover:-translate-y-0.5 disabled:opacity-60">
                    ✓ Təsdiqlə
                  </button>
                ) : (
                  <button onClick={next} className="rounded-full bg-lilac-deep px-8 py-3.5 font-display text-lg font-semibold text-white shadow-pop transition hover:-translate-y-0.5">
                    Davam et →
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
