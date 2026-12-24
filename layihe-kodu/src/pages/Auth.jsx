import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { useCloud } from "@/components/CloudSync";
import Particles from "@/components/bg/Particles";
import { prefersReducedMotion } from "@/components/bg/Backdrop";
import { cn } from "@/lib/utils";
import { lessons } from "@/data/lessons";

/*
  Giriş: "Almaniyaya gedən yol". Drezden şəkli (yazısız), üstündə hərəkət:
  qızıl lent boyunca axan işıq, uçan quşlar, sudakı parıltılar, sürüşən buludlar.
  Kompüterdə şəkil formanın yanında, telefonda yuxarıda (kəsilmiş, qısa). Leo və Mia kartın üstündə durur.
  "Pulsuz dərsə bax": hesab açmadan 1-ci dərsin videosu.
  Bütün koordinatlar şəklin öz ölçüsündədir (736 × 1104).
*/

const demo = lessons[0];
const W = 736;
const H = 1104;
const PAPER = "#ebe2d9";
const GOLD = { "--color-lilac-deep": "#8a5a12", "--color-lilac": "#e6c189", "--color-lilac-soft": "#f9f2e7" };

// Lentin orta xətti: adamın əlindən yuxarı, şəhərin arxasından keçib sola
const RIBBON = "M 606 948 C 640 905, 700 850, 668 790 C 640 742, 560 724, 500 690 C 430 650, 380 590, 330 545 C 280 500, 200 470, 130 430 C 70 395, 30 340, 6 270";
// Yuxarıdakı lent: səmanın kənarı ilə sağa doğru
const RIBBON_TOP = "M 388 18 C 330 80, 250 170, 300 240 C 350 300, 470 330, 590 380 C 660 410, 720 450, 732 540 C 738 600, 712 640, 690 668";
// Sudakı parıltı nöqtələri
const GLINTS = [[430, 560], [470, 590], [520, 575], [560, 610], [600, 585], [640, 620], [680, 600], [500, 630], [610, 645], [455, 612], [700, 560], [580, 560]];

const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

function Field({ label, type = "text", value, onChange, placeholder, autoComplete, right }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-ink">{label}</span>
      <span className="relative block">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          className="w-full rounded-2xl border-2 border-[#e6c189] bg-white/80 px-4 py-3.5 font-semibold outline-none transition placeholder:font-normal placeholder:text-ink-soft/60 focus:border-[#8a5a12] focus:bg-white"
        />
        {right}
      </span>
    </label>
  );
}

function Scene({ moving }) {
  return (
    <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}`, background: PAPER }}>
      <img src="images/login-road.webp" alt="Drezden şəhəri qızıl lentin içində: Almaniyaya gedən yol" className="login-fade absolute inset-0 h-full w-full object-cover" draggable="false" />
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="flow" x1="0" x2="1">
            <stop offset="0" stopColor="#fff7d1" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff2b8" stopOpacity="1" />
            <stop offset="1" stopColor="#fff7d1" stopOpacity="0" />
          </linearGradient>
          <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <radialGradient id="cloud">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* sürüşən buludlar (yuxarı solda, səmada) */}
        <g style={{ animation: moving ? "drift 22s ease-in-out infinite alternate" : "none" }}>
          <ellipse cx="150" cy="90" rx="150" ry="40" fill="url(#cloud)" />
          <ellipse cx="420" cy="300" rx="120" ry="26" fill="url(#cloud)" />
        </g>

        {/* lent boyunca axan qızıl işıq */}
        {[RIBBON, RIBBON_TOP].map((d, i) => (
          <g key={i} style={{ mixBlendMode: "screen" }}>
            <path d={d} fill="none" stroke="#ffe08a" strokeWidth="26" strokeLinecap="round" strokeDasharray="120 880" filter="url(#soft)" opacity=".75"
              style={{ animation: moving ? `ribbon-flow ${i ? 9 : 7}s linear infinite` : "none", animationDelay: `${i * -3}s` }} />
            <path d={d} fill="none" stroke="#fffbe6" strokeWidth="5" strokeLinecap="round" strokeDasharray="60 940"
              style={{ animation: moving ? `ribbon-flow ${i ? 9 : 7}s linear infinite` : "none", animationDelay: `${i * -3}s` }} />
            <path d={d} fill="none" stroke="#fff6c8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 46" opacity=".9"
              style={{ animation: moving ? `ribbon-flow ${i ? 26 : 20}s linear infinite reverse` : "none" }} />
          </g>
        ))}

        {/* sudakı parıltılar */}
        {GLINTS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 -7 L1.6 -1.6 L7 0 L1.6 1.6 L0 7 L-1.6 1.6 L-7 0 L-1.6 -1.6 Z" fill="#fffbe6"
              style={{ transformBox: "fill-box", transformOrigin: "center", animation: moving ? `glint ${2.4 + (i % 4) * 0.5}s ease-in-out ${i * 0.37}s infinite` : "none", opacity: moving ? 0 : 0.6 }} />
          </g>
        ))}

        {/* uçan quşlar */}
        {moving &&
          [0, 1, 2].map((k) => (
            <g key={k} style={{ animation: `fly ${26 + k * 6}s linear ${k * -9}s infinite` }}>
              {[0, 1, 2].map((b) => (
                <path key={b} transform={`translate(${200 + b * 24 + k * 40} ${150 + (b % 2) * 12 + k * 30})`}
                  d="M-7 0 Q-3.5 -5 0 0 Q3.5 -5 7 0" fill="none" stroke="#3b3326" strokeWidth="1.6" strokeLinecap="round" />
              ))}
            </g>
          ))}

        {/* LUMIO və şüar: şəklin aşağı sol boş hissəsində (telefonda ayrıca başlıq var) */}
        <g className="hidden lg:inline">
          <text x="60" y="880" className="font-display" fontSize="124" fontWeight="900" letterSpacing="6" fill="#8a5a12" opacity=".12" transform="translate(4 6)">LUMIO</text>
          <text x="60" y="880" className="font-display" fontSize="124" fontWeight="900" letterSpacing="6" fill="url(#lumioGold)">LUMIO</text>
          <text x="66" y="938" className="font-display" fontSize="38" fontWeight="800" fill="#4a3518">Almaniyaya gedən yol</text>
          <text x="66" y="984" className="font-display" fontSize="27" fontWeight="700" fontStyle="italic" fill="#8a5a12">Der Weg nach Deutschland</text>
          <path d="M 66 1010 C 160 1000, 260 1018, 360 1006" fill="none" stroke="#c8901f" strokeWidth="3" strokeLinecap="round" strokeDasharray="300" strokeDashoffset={moving ? 300 : 0}
            style={{ animation: moving ? "draw 2.4s .6s ease forwards" : "none" }} />
          <linearGradient id="lumioGold" x1="0" x2="1" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor="#8a5a12" />
            <stop offset="0.35" stopColor="#c8901f">
              {moving && <animate attributeName="offset" values="0.1;0.6;0.1" dur="6s" repeatCount="indefinite" />}
            </stop>
            <stop offset="0.5" stopColor="#ffe7a3">
              {moving && <animate attributeName="offset" values="0.25;0.8;0.25" dur="6s" repeatCount="indefinite" />}
            </stop>
            <stop offset="1" stopColor="#8a5a12" />
          </linearGradient>
        </g>
      </svg>
    </div>
  );
}

// Hesab açmadan baxmaq üçün 1-ci dərs
function DemoLesson({ onClose, onRegister }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-labelledby="demo-title"
      className="m-auto w-[min(56rem,calc(100vw-1.5rem))] rounded-[2rem] bg-white p-0 text-ink shadow-soft backdrop:bg-ink/60"
    >
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="demo-title" className="text-xl font-bold sm:text-2xl">1-ci dərs: Leo və Mia tanış olur</h2>
          <button type="button" onClick={() => ref.current.close()} aria-label="Bağla" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f3e8d6] text-lg font-bold text-[#8a5a12]">✕</button>
        </div>
        <video src={demo.video} poster={demo.thumb} controls autoPlay playsInline className="mt-4 aspect-video w-full rounded-2xl bg-ink" />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink-soft">Bəyəndiniz? Oyunlar və söz kartları qeydiyyatdan sonra açılır.</p>
          <button type="button" onClick={onRegister} className="rounded-full bg-[#8a5a12] px-6 py-3 font-display font-semibold text-white">Qeydiyyatdan keç</button>
        </div>
      </div>
    </dialog>
  );
}

export default function Auth() {
  const { login, register } = useStore();
  const { loaded, save } = useCloud();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const moving = !prefersReducedMotion();

  const isReg = mode === "register";
  const waiting = !loaded; // bulud hesabları hələ yüklənir

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (waiting) return setError("Hesablar yüklənir, bir saniyə gözləyin…");
    if (!emailOk(email)) return setError("E-poçt ünvanını düzgün yazın (məs. ad@gmail.com).");
    if (pass.length < 6) return setError("Parol ən azı 6 simvol olmalıdır.");
    if (isReg && pass !== pass2) return setError("Parollar eyni deyil.");
    setBusy(true);
    try {
      await (isReg ? register(email, pass) : login(email, pass));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const eye = (
    <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm font-bold text-[#8a5a12] hover:bg-[#f9f2e7]">
      {show ? "Gizlət" : "Göstər"}
    </button>
  );

  return (
    <div className="min-h-screen lg:flex" style={{ background: PAPER, ...GOLD }}>
      {/* Şəkil: telefonda yuxarıda yalnız şəhər hissəsi, kompüterdə solda tam (ekran hündürlüyünə görə) */}
      <div className="login-scene relative mx-auto w-full max-w-md overflow-hidden lg:mx-0 lg:h-screen lg:w-auto lg:max-w-none lg:shrink-0">
        <Scene moving={moving} />
      </div>

      {/* Forma */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-12 sm:px-10 lg:py-10">
        {moving && <Particles fx={["gold"]} density={0.8} className="absolute inset-0 h-full w-full" />}
        <div className="relative w-full max-w-md">
          {/* Başlıq + Leo və Mia: kartın üstündə dururlar */}
          <div className="flex items-end justify-between gap-2 pl-2 pr-3">
            <div className="pb-5">
              <p className="font-display text-4xl font-black tracking-wide text-[#8a5a12] lg:hidden">LUMIO</p>
              <p className="mt-1 max-w-[13rem] font-display text-lg font-extrabold leading-snug text-[#4a3518] sm:max-w-[15rem] sm:text-xl">Uşaqlar üçün alman dili: Leo və Mia ilə</p>
            </div>
            <div className="flex shrink-0 items-end">
              <img src="characters/leo-front.webp" alt="Leo" width="207" height="541" className="h-36 w-auto sm:h-40" draggable="false" />
              <img src="characters/mia-front.webp" alt="Mia" width="213" height="558" className="-ml-1 h-36 w-auto sm:h-40" draggable="false" />
            </div>
          </div>
        <div className="relative animate-pop-in rounded-[2rem] bg-white/70 p-6 shadow-[0_20px_60px_-20px_rgba(138,90,18,.35)] ring-1 ring-[#e6c189] backdrop-blur-md sm:p-8">
          <h1 className="text-3xl font-bold sm:text-4xl">{isReg ? "Yola çıxaq!" : "Xoş gəldin!"}</h1>
          <p className="mt-2 text-ink-soft">
            {isReg ? "Valideynin e-poçtu ilə hesab yaradın. Sonra uşaq öz personajını seçəcək." : "Valideynin e-poçtu və parolu ilə daxil olun."}
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-full bg-[#f3e8d6] p-1.5">
            {[["login", "Daxil ol"], ["register", "Qeydiyyat"]].map(([m, l]) => (
              <button
                key={m}
                onClick={() => (setMode(m), setError(""))}
                className={cn("rounded-full py-2.5 font-display font-semibold transition", mode === m ? "bg-white text-[#8a5a12] shadow-soft" : "text-ink-soft hover:text-ink")}
              >
                {l}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <Field label="Valideynin e-poçtu" type="email" value={email} onChange={setEmail} placeholder="ad@gmail.com" autoComplete="email" />
            <Field label="Parol" type={show ? "text" : "password"} value={pass} onChange={setPass} placeholder="Ən azı 6 simvol" autoComplete={isReg ? "new-password" : "current-password"} right={eye} />
            {isReg && <Field label="Parolu təkrarla" type={show ? "text" : "password"} value={pass2} onChange={setPass2} placeholder="Parolu yenidən yazın" autoComplete="new-password" />}

            {error && <p role="alert" className="rounded-2xl bg-rose-soft px-4 py-3 text-sm font-bold text-rose-deep">{error}</p>}

            <button
              type="submit"
              disabled={busy || waiting}
              className="w-full rounded-full bg-gradient-to-r from-[#8a5a12] via-[#b47b1c] to-[#8a5a12] py-4 font-display text-lg font-semibold text-white shadow-[0_6px_0_0_rgba(138,90,18,.3)] transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {waiting ? "Yüklənir…" : busy ? "Gözləyin…" : isReg ? "Qeydiyyatdan keç →" : "Daxil ol →"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className="mt-4 w-full rounded-full border-2 border-[#e6c189] bg-white py-3 font-display text-lg font-semibold text-[#8a5a12] transition hover:bg-[#f9f2e7]"
          >
            ▶ Pulsuz dərsə bax
          </button>

          <p className="mt-5 text-center text-sm text-ink-soft">
            {isReg ? "Hesabınız var? " : "Hesabınız yoxdur? "}
            <button onClick={() => setMode(isReg ? "login" : "register")} className="font-bold text-[#8a5a12] hover:underline">
              {isReg ? "Daxil olun" : "Qeydiyyatdan keçin"}
            </button>
          </p>

          <p className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-ink-soft">
            <span className={cn("h-2 w-2 rounded-full", save.mode === "cloud" || save.mode === "server" ? "bg-mint-deep" : save.mode === "local" ? "bg-sky-deep" : "bg-rose-deep")} />
            {save.mode === "server" ? "İstənilən cihazdan daxil ola bilərsiniz" : save.mode === "cloud" ? "İstənilən cihazdan daxil ola bilərsiniz" : save.mode === "local" ? "Hesab bu cihazda saxlanılır" : "Diqqət: bu baxışda yaddaş yoxdur. claude.ai-da hesabınıza daxil olun"}
          </p>
        </div>
        </div>
      </div>

      {demoOpen && <DemoLesson onClose={() => setDemoOpen(false)} onRegister={() => (setDemoOpen(false), setMode("register"), setError(""))} />}
    </div>
  );
}
