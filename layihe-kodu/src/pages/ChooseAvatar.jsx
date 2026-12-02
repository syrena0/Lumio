import { useState } from "react";
import { useStore, WELCOME_STARS } from "@/lib/store";
import { Logo } from "@/components/Navbar";
import { SkyDecor, Star } from "@/components/Decor";
import { cn } from "@/lib/utils";
import CharacterStage from "@/components/CharacterStage";
import GoalPicker from "@/components/GoalPicker";

const options = [
  { id: "leo", name: "Leo", says: "Hallo! Ich bin Leo.", tone: "sky", ring: "ring-sky-deep", bubble: "bg-sky-soft text-sky-deep" },
  { id: "mia", name: "Mia", says: "Salam! Mənim adım Miadır.", tone: "rose", ring: "ring-rose-deep", bubble: "bg-rose-soft text-rose-deep" },
];

export default function ChooseAvatar() {
  const { user, setProfile, logout } = useStore();
  const [name, setName] = useState(user?.profile?.name ?? "");
  const [pick, setPick] = useState(user?.profile?.character ?? null);
  const [error, setError] = useState("");
  const [turn, setTurn] = useState({ leo: 0, mia: 0 });
  const isChange = Boolean(user?.profile?.goal);
  // Avatar seçilib, amma hədəf hələ yoxdursa, birbaşa 2-ci addımdan başla
  const [step, setStep] = useState(user?.profile && !user.profile.goal ? 2 : 1);

  const go = () => {
    if (!name.trim()) return setError("Adını yaz 😊");
    if (!pick) return setError("Leonu və ya Mianı seç!");
    if (isChange) {
      setProfile({ name: name.trim(), character: pick });
      window.location.hash = "/qarderob";
    } else setStep(2);
  };

  if (step === 2) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-lilac-soft via-cream to-cream">
        <SkyDecor />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 py-8 text-center">
          <div className="flex w-full items-center justify-between">
            <Logo />
            <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-ink-soft">Addım 2 / 2</span>
          </div>
          <h1 className="mt-10 text-4xl font-bold sm:text-5xl">Gündəlik hədəfini seç</h1>
          <p className="mt-3 max-w-xl text-lg text-ink-soft">Hər gün neçə dəqiqə öyrənmək istəyirsən? Hədəfə görə sənə gündəlik söz planı hazırlayacağıq.</p>
          <div className="mt-10 w-full">
            <GoalPicker onSave={(goal) => setProfile({ name: (name || user?.profile?.name || "").trim(), character: pick ?? user?.profile?.character, goal })} saveLabel="Macəraya başla ➜" />
          </div>
          <p className="mt-4 text-sm font-semibold text-ink-soft">Hədəfi sonra “Mənim səhifəm”də dəyişə bilərsən.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-lilac-soft via-cream to-cream">
      <SkyDecor />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-8 text-center">
        <div className="flex w-full items-center justify-between">
          <Logo />
          {!isChange && (
            <button onClick={logout} className="rounded-full px-4 py-2 text-sm font-bold text-ink-soft hover:bg-white">
              Hesabı dəyiş
            </button>
          )}
        </div>

        {!isChange && <span className="mt-6 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-ink-soft">Addım 1 / 2</span>}
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Avatarını seç!</h1>
        <p className="mt-3 text-lg text-ink-soft">Kiminlə öyrənmək istəyirsən?</p>

        <label className="mt-8 w-full max-w-sm text-left">
          <span className="mb-1.5 block text-sm font-bold">Sənin adın</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            placeholder="Məs. Aylin"
            className="w-full rounded-2xl border-2 border-lilac/30 bg-white px-5 py-3.5 text-center font-display text-xl font-semibold outline-none focus:border-lilac-deep"
          />
        </label>

        <div className="mt-8 grid w-full gap-6 sm:grid-cols-2">
          {options.map((o) => {
            const active = pick === o.id;
            return (
              <button
                key={o.id}
                onClick={() => {
                  setPick(o.id);
                  setError("");
                  setTurn((t) => ({ ...t, [o.id]: t[o.id] + 1 }));
                }}
                className={cn(
                  "group relative flex flex-col items-center rounded-[2rem] bg-gradient-to-b p-6 pt-8 shadow-soft ring-4 transition-all hover:-translate-y-1",
                  o.tone === "sky" ? "from-sky-soft to-white" : "from-rose-soft to-white",
                  active ? cn(o.ring, "scale-[1.02]") : "ring-transparent"
                )}
                aria-pressed={active}
              >
                {active && (
                  <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-mint text-lg font-bold text-mint-deep">✓</span>
                )}
                <CharacterStage who={o.id} height={240} turnKey={turn[o.id]} active={active} />
                <span className="mt-4 font-display text-3xl font-bold">{o.name}</span>
                <span className={cn("mt-2 rounded-2xl px-4 py-2 font-semibold", o.bubble)}>{o.says}</span>
              </button>
            );
          })}
        </div>

        {error && <p className="mt-5 rounded-2xl bg-rose-soft px-4 py-2 font-bold text-rose-deep">{error}</p>}

        <button
          onClick={go}
          className="mt-8 rounded-full bg-lilac-deep px-10 py-4 font-display text-xl font-semibold text-white shadow-pop transition hover:-translate-y-0.5"
        >
          {isChange ? "Yadda saxla ➜" : "Davam et ➜"}
        </button>
        {!isChange && (
          <p className="mt-4 flex items-center gap-1.5 font-bold text-sun-deep">
            <Star className="w-5" /> Hədiyyə: {WELCOME_STARS} ulduz səni gözləyir!
          </p>
        )}
      </div>
    </div>
  );
}
