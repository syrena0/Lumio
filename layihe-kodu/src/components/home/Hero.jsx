import { Star, Sparkle } from "@/components/Decor";
import { useStore } from "@/lib/store";
import { bgById, DEFAULT_BG } from "@/data/backgrounds";
import Particles from "@/components/bg/Particles";
import { prefersReducedMotion } from "@/components/bg/Backdrop";


// Qarşılama: tam enli açar şəkil + üstünə düşən ağ kart
export default function Hero() {
  const { user } = useStore();
  const name = user?.profile?.name;
  const bg = bgById(user?.settings?.bg ?? DEFAULT_BG);
  const moving = user?.settings?.motion !== false && !prefersReducedMotion();
  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="relative h-[42vh] min-h-[280px] w-full overflow-hidden rounded-[2rem] shadow-soft ring-4 ring-white/70 sm:h-[58vh] sm:rounded-[2.75rem] lg:h-[620px]">
        {/* Seçilmiş arxa plan: profildəki "Arxa plan" bölməsində dəyişir */}
        <div className="absolute inset-0" style={{ background: bg.grad ?? bg.soft }} />
        {bg.src && (
          <img
            key={bg.id}
            src={bg.src}
            alt={bg.name}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: bg.focus, transformOrigin: bg.focus, animation: moving ? "kenburns 30s ease-in-out infinite alternate" : "none" }}
          />
        )}
        {bg.fx.includes("sweep") && moving && <div className="lumio-sweep absolute inset-0" />}
        {moving && <Particles fx={bg.fx} className="absolute inset-0 h-full w-full" />}
        <a href="#/fon" className="absolute right-4 top-4 rounded-full bg-white/85 px-4 py-2 text-sm font-bold text-lilac-deep shadow-soft backdrop-blur hover:bg-white">🎨 Fonu dəyiş</a>

        <Star className="absolute left-[6%] top-[12%] hidden w-7 animate-twinkle sm:block" />
        <Sparkle className="absolute right-[4%] top-[42%] hidden w-6 text-white animate-twinkle [animation-delay:.7s] sm:block" />
      </div>
      </div>

      <div className="relative z-10 mx-auto -mt-24 max-w-4xl px-4 sm:-mt-32">
        <div className="animate-pop-in rounded-[2.25rem] bg-white/95 px-6 py-7 text-center shadow-soft ring-1 ring-lilac/20 backdrop-blur sm:px-10">
          <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
            <span className="text-sky-deep">Hallo{name ? `, ${name}` : ""}!</span>{" "}
            <span className="text-lilac-deep">Bu gün nə öyrənək?</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-ink-soft sm:text-lg">
            Leo almanca danışır, Mia isə Azərbaycan dilində izah edir. Cizgi filmlərinə bax, oyun oyna, ulduz topla!
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href="#/dersler" className="inline-flex items-center gap-2 rounded-full bg-lilac-deep px-7 py-3.5 font-display text-lg font-semibold text-white shadow-pop transition hover:-translate-y-0.5">
              ▶ Öyrənməyə başla
            </a>
            <a href="#/oyunlar" className="inline-flex items-center gap-2 rounded-full bg-sun px-7 py-3.5 font-display text-lg font-semibold text-ink shadow-[0_6px_0_0_rgb(168_107_0_/_0.35)] transition hover:-translate-y-0.5">
              🎮 Oyna, ulduz qazan
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
