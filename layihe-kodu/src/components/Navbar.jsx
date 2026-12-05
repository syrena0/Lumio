import { useEffect, useRef, useState } from "react";
import { Link, navigate } from "@/lib/router";
import { topics } from "@/data/topics";
import { lessons } from "@/data/lessons";
import { useStore } from "@/lib/store";
import { useCloud } from "@/components/CloudSync";
import Avatar from "@/components/Avatar";
import { Star } from "@/components/Decor";
import { cn } from "@/lib/utils";

import { NAV, isActive, NavIcon } from "@/lib/nav";

// Qrup menyusu: üzərinə gələndə və ya basanda alt bölmələr açılır
function NavGroup({ g, path }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const active = isActive(g, path);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && (e.preventDefault(), setOpen(false));
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <li ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className={cn("relative flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 font-bold transition-colors hover:text-lilac-deep", active ? "text-lilac-deep" : "text-ink")}
      >
        {g.label}
        <svg viewBox="0 0 24 24" className={cn("h-4 w-4 transition-transform", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        {active && <span className="absolute inset-x-3 -bottom-0.5 h-1 rounded-full bg-sun" />}
      </button>
      {open && (
        <div className="absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-2">
          <ul className="animate-pop-in rounded-3xl bg-white p-2 shadow-soft ring-1 ring-lilac/20">
            {g.items.map((it) => (
              <li key={it.to}>
                <Link
                  to={it.to}
                  className={cn("flex items-center gap-3 rounded-2xl p-3 transition hover:bg-lilac-soft", path === it.to && "bg-lilac-soft")}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lilac-soft text-lilac-deep">
                    <NavIcon name={it.icon} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-ink">{it.label}</span>
                    <span className="block text-sm text-ink-soft">{it.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

// Admin üçün menyuda əlavə link
function AdminLink() {
  const { isAdmin } = useCloud();
  if (!isAdmin) return null;
  return (
    <Link to="/admin" className="mt-2 flex items-center justify-between rounded-2xl bg-lilac-deep px-3 py-2.5 font-bold text-white">
      Admin paneli <span>→</span>
    </Link>
  );
}

// Yaddaş vəziyyəti: hesabın harada saxlanıldığını göstərir
function SaveStatus() {
  const { save } = useCloud();
  const view =
    save.mode === "server"
      ? { dot: save.status === "error" ? "bg-rose-deep" : "bg-mint-deep", text: save.status === "saving" ? "Yadda saxlanılır…" : save.status === "error" ? "İnternet yoxdur, sonra yazılacaq" : "Serverdə yadda saxlanılır ✓", sub: "İstənilən cihazdan daxil ola bilərsən" }
      : save.mode === "cloud"
      ? { dot: "bg-mint-deep", text: save.status === "saving" ? "Yadda saxlanılır…" : save.status === "error" ? "Bulud xətası, yenidən cəhd olunur" : "Buludda yadda saxlanılır ✓", sub: "Başqa cihazdan da açıla bilər" }
      : save.mode === "local"
      ? { dot: "bg-sky-deep", text: "Bu cihazda yadda saxlanılır ✓", sub: save.inArtifact ? "Buluda yazmaq üçün claude.ai-da daxil olun" : "Eyni brauzerdə açanda qalır" }
      : { dot: "bg-rose-deep", text: "Yadda saxlanmır!", sub: "claude.ai-da hesabınıza daxil olun" };
  return (
    <div className="mt-2 flex items-start gap-2 rounded-2xl bg-cream px-3 py-2">
      <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", view.dot)} />
      <span className="leading-tight">
        <span className="block text-sm font-bold">{view.text}</span>
        <span className="block text-xs text-ink-soft">{view.sub}</span>
      </span>
    </div>
  );
}

// Bildiriş zəngi: dostluq istəkləri + dostların yenilikləri
function Bell() {
  const { social } = useCloud();
  const n = social?.unread ?? 0;
  return (
    <a href="#/dostlar" className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-lilac-deep ring-2 ring-lilac/30 transition hover:ring-lilac-deep" aria-label={n ? `${n} yeni bildiriş` : "Bildirişlər"}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" /><path d="M10 20a2.2 2.2 0 0 0 4 0" />
      </svg>
      {n > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-deep px-1 text-[0.7rem] font-extrabold text-white ring-2 ring-white">{n > 9 ? "9+" : n}</span>}
    </a>
  );
}

function UserMenu() {
  const { user, logout } = useStore();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div className="relative" ref={box}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 ring-2 ring-lilac/30 transition hover:ring-lilac-deep" aria-label="Profil menyusu">
        <Avatar size={36} />
        <span className="hidden max-w-24 truncate font-bold sm:block">{user.profile.name}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-14 w-64 animate-pop-in rounded-3xl bg-white p-3 shadow-soft ring-1 ring-lilac/20">
          <div className="flex items-center gap-3 border-b border-lilac/15 px-2 pb-3">
            <Avatar size={52} />
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold">{user.profile.name}</p>
              <p className="truncate text-xs text-ink-soft">{user.email}</p>
            </div>
          </div>
          <SaveStatus />
          <AdminLink />
          {[
            ["/kabinet", "Mənim səhifəm"],
            ["/qarderob", "Qarderob və geyimlər"],
            ["/fon", "Arxa plan və səs"],
            ["/dostlar", "Dostlar"],
            ["/avatar", "Personajı dəyiş"],
          ].map(([to, l]) => (
            <a key={to} href={`#${to}`} onClick={() => setOpen(false)} className="block rounded-2xl px-3 py-2.5 font-bold hover:bg-lilac-soft">{l}</a>
          ))}
          <button onClick={() => { logout(); window.location.hash = "/"; }} className="mt-1 flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-left font-bold text-lilac-deep hover:bg-lilac-soft">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" /><path d="M10 17l5-5-5-5M15 12H3" /></svg>
            Hesabı dəyiş
          </button>
        </div>
      )}
    </div>
  );
}

// Rəngli hərflərlə LUMIO loqosu (açar şəkildəki loqonun üslubunda, bizim palitra ilə)
const letters = [
  ["L", "text-sky-deep"],
  ["U", "text-sun-deep"],
  ["M", "text-lilac-deep"],
  ["I", "text-rose-deep"],
  ["O", "text-sky-deep"],
];

export function Logo({ light = false }) {
  return (
    <Link to="/" className="group flex flex-col leading-none" aria-label="LUMIO ana səhifə">
      <span className="whitespace-nowrap font-display text-[1.6rem] font-bold tracking-wide sm:text-[1.9rem]">
        {letters.map(([l, c], i) => (
          <span key={i} className={cn("inline-block transition-transform group-hover:-translate-y-0.5", light ? "text-white" : c)} style={{ transitionDelay: `${i * 30}ms` }}>
            {l}
          </span>
        ))}
      </span>
      <span className={cn("hidden whitespace-nowrap text-[0.68rem] font-bold tracking-[0.18em] sm:block", light ? "text-white/80" : "text-ink-soft")}>
        LEARN · PLAY · EXPLORE
      </span>
    </Link>
  );
}

function Search() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef(null);

  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const term = q.trim().toLowerCase();
  const results = term
    ? [
        ...topics.filter((t) => (t.title + " " + t.de).toLowerCase().includes(term)).map((t) => ({ key: t.id, emoji: t.emoji, label: t.title, sub: t.de, to: "/dersler" })),
        ...lessons.filter((l) => (l.title + " " + l.topic).toLowerCase().includes(term)).map((l) => ({ key: l.id, emoji: "🎬", label: l.title, sub: l.topic, to: "/dersler" })),
      ].slice(0, 6)
    : [];

  return (
    <div className="relative hidden sm:block" ref={box}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lilac-deep ring-2 ring-lilac/30 transition hover:ring-lilac-deep"
        aria-label="Axtar"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-14 w-80 animate-pop-in rounded-3xl bg-white p-3 shadow-soft ring-1 ring-lilac/20">
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && results[0] && (navigate(results[0].to), setOpen(false))}
            placeholder="Mövzu və ya söz axtar… (məsələn, Hallo)"
            className="w-full rounded-2xl bg-cream px-4 py-3 font-semibold outline-none placeholder:text-ink-soft/70 focus:ring-2 focus:ring-lilac"
          />
          <ul className="mt-2">
            {results.map((r) => (
              <li key={r.key}>
                <a href={`#${r.to}`} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-lilac-soft">
                  <span className="text-2xl">{r.emoji}</span>
                  <span>
                    <span className="block font-bold">{r.label}</span>
                    <span className="text-sm text-sky-deep">{r.sub}</span>
                  </span>
                </a>
              </li>
            ))}
            {term && results.length === 0 && <li className="px-3 py-3 text-ink-soft">Heç nə tapılmadı 🙈</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

function StarCount() {
  const { user } = useStore();
  return (
    <a href="#/qarderob" className="flex items-center gap-1.5 rounded-full bg-sun px-4 py-2 font-display text-lg font-semibold text-ink shadow-[0_4px_0_0_rgb(168_107_0_/_0.35)] transition hover:-translate-y-0.5" title="Ulduzların">
      <Star className="w-5 text-white" /> {user.stars}
    </a>
  );
}

export default function Navbar({ path }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-cream/90 shadow-[0_1px_0_var(--color-border)] backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) =>
            n.items ? (
              <NavGroup key={n.id} g={n} path={path} />
            ) : (
              <li key={n.to}>
                <Link
                  to={n.to}
                  className={cn("relative whitespace-nowrap rounded-full px-3 py-2 font-bold transition-colors hover:text-lilac-deep", path === n.to ? "text-lilac-deep" : "text-ink")}
                >
                  {n.label}
                  {path === n.to && <span className="absolute inset-x-3 -bottom-0.5 h-1 rounded-full bg-sun" />}
                </Link>
              </li>
            )
          )}
        </ul>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Search />
          <Bell />
          <StarCount />
          <UserMenu />
          <button
            className="rounded-xl p-2 text-lilac-deep hover:bg-lilac-soft lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menyu"
            aria-expanded={open}
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div className="max-h-[75vh] overflow-y-auto border-t border-lilac/20 bg-cream px-4 pb-4 lg:hidden">
          {NAV.map((n) =>
            n.items ? (
              <div key={n.id} className="mt-3">
                <p className="px-4 pb-1 text-sm font-extrabold uppercase tracking-wider text-ink-soft">{n.label}</p>
                <ul className="grid grid-cols-2 gap-1">
                  {n.items.map((it) => (
                    <li key={it.to}>
                      <Link to={it.to} onClick={() => setOpen(false)} className={cn("flex items-center gap-2 rounded-2xl px-3 py-3 font-bold hover:bg-lilac-soft", path === it.to && "bg-lilac-soft text-lilac-deep")}>
                        <NavIcon name={it.icon} className="h-5 w-5 shrink-0 text-lilac-deep" />
                        {it.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className={cn("mt-2 flex items-center gap-2 rounded-2xl px-4 py-3 font-bold hover:bg-lilac-soft", path === n.to && "bg-lilac-soft text-lilac-deep")}>
                <NavIcon name={n.icon} className="h-5 w-5 text-lilac-deep" />
                {n.label}
              </Link>
            )
          )}
        </div>
      )}
    </header>
  );
}
