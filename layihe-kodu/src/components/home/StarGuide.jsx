import { useEffect, useRef, useState } from "react";
import { todayKey, GOALS } from "@/lib/store";
import { prefersReducedMotion } from "@/components/bg/Backdrop";

/*
  Ulduz bələdçi: girişdəki "Almaniyaya gedən yol" kimi, ana ekranda da qızıl yol var.
  Uşaq aşağı sürüşdürdükcə ulduz yol boyunca hərəkət edir, hər bölmədə dayanır
  və bu günkü növbəti addımı göstərir: Dərslər → Sözlər → Oyunlar → Yarış.
  Mobil ekranda sadələşir: aşağıda kiçik "Bu günkü addımın" düyməsi.
*/

export const STOPS = [
  { id: "lessons", label: "Dərslər", hint: "Cizgi film dərsinə bax" },
  { id: "words", label: "Sözlər", hint: "Söz kartlarını öyrən" },
  { id: "games", label: "Oyunlar", hint: "Bir oyun oyna" },
  { id: "arena", label: "Yarış", hint: "Dostunla yarış" },
];

// Bu günkü növbəti addım
export function nextStep(user) {
  const day = user?.days?.[todayKey()] ?? {};
  const goal = GOALS.find((g) => g.minutes === user?.profile?.goal?.minutes) ?? GOALS[0];
  const watched = Object.keys(user?.dialogues ?? {}).length > 0;
  if (!watched) return { ...STOPS[0], why: "Birinci dərsdən başla!" };
  if ((day.learned?.length ?? 0) < goal.words) return { ...STOPS[1], why: `Bu gün ${goal.words} söz öyrən (${day.learned?.length ?? 0}/${goal.words})` };
  if ((day.correct ?? 0) < goal.words + 5) return { ...STOPS[2], why: "Öyrəndiyin sözlərlə oyna" };
  return { ...STOPS[3], why: "Bu günkü hədəf tamam! İndi yarış vaxtı 🏆" };
}

const RAIL = 96; // yolun eni (px)

export default function StarGuide({ containerRef, step, motion = true }) {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const starRef = useRef(null);
  const [geo, setGeo] = useState(null); // { h, d, stops: [{id, y}] }
  const [desk, setDesk] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1344);
  const moving = motion && !prefersReducedMotion();

  // Bölmələrin yerini ölç və yolu qur
  useEffect(() => {
    const box = containerRef.current;
    if (!box) return;
    const measure = () => {
      setDesk(window.innerWidth >= 1344);
      const top = box.getBoundingClientRect().top + window.scrollY;
      const stops = STOPS.map((s) => {
        const el = box.querySelector(`[data-stop="${s.id}"]`);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { ...s, y: r.top + window.scrollY - top + 56 };
      }).filter(Boolean);
      const h = box.scrollHeight;
      // Başlanğıc nöqtəsi yuxarıda, sonra yol bölmələr arasında sağa-sola qıvrılır
      const pts = [{ x: RAIL / 2, y: 40 }, ...stops.map((s, i) => ({ x: i % 2 ? RAIL * 0.32 : RAIL * 0.68, y: s.y })), { x: RAIL / 2, y: h - 40 }];
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const my = (a.y + b.y) / 2;
        const swing = i % 2 ? RAIL * 0.42 : -RAIL * 0.42;
        d += ` C ${a.x + swing} ${my - (b.y - a.y) * 0.2}, ${b.x - swing} ${my + (b.y - a.y) * 0.2}, ${b.x} ${b.y}`;
      }
      // yol kartların dərhal solunda dursun (geniş ekranda uzaq kənara düşməsin)
      const card = box.querySelector("section > div");
      const left = card ? Math.max(0, card.getBoundingClientRect().left - box.getBoundingClientRect().left - RAIL - 8) : 0;
      setGeo({ h, d, left, stops: stops.map((s, i) => ({ ...s, x: pts[i + 1].x })) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef]);

  // Ulduzu sürüşdürməyə görə yol üzərində hərəkət etdir (bölmələrdə "maqnit" kimi dayanır)
  useEffect(() => {
    if (!geo || !desk) return;
    const path = pathRef.current, star = starRef.current, box = containerRef.current;
    if (!path || !star || !box) return;
    const len = path.getTotalLength();
    // y → uzunluq cədvəli (yol yuxarıdan aşağı gedir)
    const table = [];
    for (let l = 0; l <= len; l += 8) table.push([l, path.getPointAtLength(l).y]);
    const lenAtY = (y) => {
      let lo = 0, hi = table.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (table[mid][1] < y) lo = mid + 1;
        else hi = mid;
      }
      return table[lo]?.[0] ?? 0;
    };
    const place = (l) => {
      const p = path.getPointAtLength(l);
      star.style.transform = `translate(${p.x}px, ${p.y}px)`;
    };
    const target = geo.stops.find((s) => s.id === step.id) ?? geo.stops[0];
    if (!moving) {
      place(lenAtY(target?.y ?? 40));
      return;
    }
    let cur = 0, raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const top = box.getBoundingClientRect().top;
      let y = window.innerHeight * 0.45 - top;
      // bölməyə yaxınlaşanda ona "yapışır"
      for (const s of geo.stops) if (Math.abs(y - s.y) < 140) y = s.y + (y - s.y) * 0.25;
      y = Math.max(40, Math.min(geo.h - 40, y));
      const want = lenAtY(y);
      cur += (want - cur) * 0.12;
      place(cur);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [geo, desk, moving, step.id, containerRef]);

  const goTo = () => containerRef.current?.querySelector(`[data-stop="${step.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  // Mobil: sadə düymə (yuxarıdakı "bu günkü addım" kartı görünməyəndə çıxır)
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (desk) return;
    const on = () => setScrolled(window.scrollY > 700);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [desk]);
  if (!desk) {
    if (!scrolled) return null;
    return (
      <button
        onClick={goTo}
        className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-3 z-40 flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-1.5 pr-4 text-left shadow-soft ring-2 ring-lilac/50 backdrop-blur lg:hidden"
        aria-label={`Bu günkü addımın: ${step.label}`}
      >
        <GuideStar className="h-9 w-9" spin={moving} />
        <span className="leading-tight">
          <span className="block text-[0.65rem] font-extrabold uppercase tracking-wider text-ink-soft">Bu gün</span>
          <span className="block font-display font-bold text-lilac-deep">{step.label} →</span>
        </span>
      </button>
    );
  }

  if (!geo) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-0 z-0" style={{ left: geo.left, width: RAIL, height: geo.h }}>
      <svg ref={svgRef} width={RAIL} height={geo.h} className="absolute inset-0 overflow-visible">
        <defs>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3c969" />
            <stop offset="0.5" stopColor="var(--color-lilac)" />
            <stop offset="1" stopColor="#e9b949" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {/* yumşaq parıltı + əsas yol + axan işıq */}
        <path d={geo.d} fill="none" stroke="#f6d37a" strokeOpacity="0.55" strokeWidth="30" strokeLinecap="round" filter="url(#glow)" />
        <path ref={pathRef} d={geo.d} fill="none" stroke="url(#road)" strokeWidth="11" strokeLinecap="round" />
        <path
          d={geo.d}
          fill="none"
          stroke="#fff6d6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="2 22"
          style={{ animation: moving ? "ribbon-flow 18s linear infinite" : "none" }}
        />
      </svg>

      {geo.stops.map((s) => {
        const on = s.id === step.id;
        return (
          <div key={s.id} className="absolute" style={{ left: s.x, top: s.y, transform: "translate(-50%,-50%)" }}>
            {on && <span className="absolute inset-0 rounded-full bg-sun" style={{ animation: moving ? "ping-soft 1.8s ease-out infinite" : "none" }} />}
            <span className={`relative flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold ring-4 ${on ? "bg-sun text-ink ring-white" : "bg-white text-lilac-deep ring-lilac/40"}`}>
              {STOPS.findIndex((x) => x.id === s.id) + 1}
            </span>
            <span className={`absolute left-1/2 top-10 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-extrabold shadow-soft ${on ? "bg-sun text-ink" : "bg-white/90 text-lilac-deep"}`}>
              {s.label}
            </span>
          </div>
        );
      })}

      {/* hərəkət edən ulduz */}
      <div ref={starRef} className="absolute left-0 top-0 will-change-transform" style={{ transform: "translate(48px,40px)" }}>
        <div style={{ transform: "translate(-50%,-50%)" }}>
          <GuideStar className="h-12 w-12 drop-shadow-[0_4px_10px_rgba(233,185,73,.7)]" spin={moving} />
        </div>
      </div>
    </div>
  );
}

export function GuideStar({ className = "", spin = true }) {
  return (
    <svg viewBox="0 0 48 48" className={className} style={{ animation: spin ? "twinkle 2.4s ease-in-out infinite" : "none" }}>
      <defs>
        <radialGradient id="gs" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.55" stopColor="#ffd45a" />
          <stop offset="1" stopColor="#e19a12" />
        </radialGradient>
      </defs>
      <path d="M24 3l6 13.5 14.7 1.4-11.1 9.8 3.3 14.4L24 34.6 11.1 42.1l3.3-14.4L3.3 17.9 18 16.5z" fill="url(#gs)" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="19" cy="22" r="2" fill="#5a3a00" />
      <circle cx="29" cy="22" r="2" fill="#5a3a00" />
      <path d="M19.5 27.5q4.5 3.5 9 0" stroke="#5a3a00" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
