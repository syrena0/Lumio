import { useStore } from "@/lib/store";
import { BACKGROUNDS, BG_GROUPS, DEFAULT_BG, FX_LABEL } from "@/data/backgrounds";
import { cn } from "@/lib/utils";
import VoicePicker from "@/components/VoicePicker";

// Arxa plan seçimi: qruplar + pastel rənglər + hərəkəti söndür
export default function Backgrounds() {
  const { user, setSettings } = useStore();
  const current = user.settings?.bg ?? DEFAULT_BG;
  const motion = user.settings?.motion !== false;
  const pageVoice = user.settings?.pageVoice !== false;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col flex-wrap gap-4 rounded-[2rem] bg-white/95 p-6 shadow-soft sm:flex-row sm:items-center sm:p-8">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-lilac-deep sm:text-4xl">Arxa plan və səs</h1>
          <p className="mt-1 text-ink-soft">Sevdiyin fonu seç. Saytın rəngləri də ona uyğun dəyişəcək.</p>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-full bg-lilac-soft px-4 py-2.5">
          <span className="font-bold">Hərəkət</span>
          <button
            role="switch"
            aria-checked={motion}
            onClick={() => setSettings({ motion: !motion })}
            className={cn("relative h-8 w-14 rounded-full transition", motion ? "bg-lilac-deep" : "bg-ink-soft/40")}
          >
            <span className={cn("absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all", motion ? "left-7" : "left-1")} />
          </button>
          <span className="text-sm font-semibold text-ink-soft">{motion ? "açıq" : "söndürülüb"}</span>
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-full bg-sky-soft px-4 py-2.5">
          <span className="font-bold">Səhifə adları almanca 🔊</span>
          <button
            role="switch"
            aria-checked={pageVoice}
            onClick={() => setSettings({ pageVoice: !pageVoice })}
            className={cn("relative h-8 w-14 rounded-full transition", pageVoice ? "bg-sky-deep" : "bg-ink-soft/40")}
          >
            <span className={cn("absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all", pageVoice ? "left-7" : "left-1")} />
          </button>
        </label>
      </div>

      <VoicePicker />

      {BG_GROUPS.map((g) => (
        <div key={g.id} className="mt-8">
          <h2 className="mb-3 rounded-full bg-white/80 px-4 py-1.5 text-xl font-bold w-fit">{g.title}</h2>
          <ul className={cn("grid gap-4", g.id === "pastel" ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4")}>
            {BACKGROUNDS.filter((b) => b.group === g.id).map((b) => {
              const on = b.id === current;
              return (
                <li key={b.id}>
                  <button
                    onClick={() => setSettings({ bg: b.id })}
                    aria-pressed={on}
                    className={cn(
                      "group w-full overflow-hidden rounded-3xl bg-white text-left shadow-soft ring-4 transition hover:-translate-y-1",
                      on ? "ring-lilac-deep" : "ring-transparent"
                    )}
                  >
                    <span className={cn("relative block overflow-hidden", g.id === "pastel" ? "aspect-square" : "aspect-[3/2]")} style={{ background: b.grad ?? b.soft }}>
                      {b.thumb && <img src={b.thumb} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
                      <span className="absolute bottom-2 left-2 h-5 w-5 rounded-full ring-2 ring-white" style={{ background: b.deep }} />
                      {on && <span className="absolute right-2 top-2 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-lilac-deep">✓ Seçildi</span>}
                    </span>
                    <span className="block px-3 py-2">
                      <span className="block truncate font-bold">{b.name}</span>
                      {g.id !== "pastel" && <span className="block truncate text-xs font-semibold text-ink-soft">✨ {b.fx.map((f) => FX_LABEL[f]).join(", ")}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
