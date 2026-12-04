import { useStore, todayKey } from "@/lib/store";
import { cn } from "@/lib/utils";

const Icon = {
  home: (
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  ),
  lessons: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m10 9 5 3-5 3z" fill="currentColor" />
    </>
  ),
  words: (
    <>
      <rect x="6" y="3" width="13" height="16" rx="2.5" />
      <path d="M4 7v12a2 2 0 0 0 2 2h10" />
      <path d="M10 8h5M10 12h5" />
    </>
  ),
  grammar: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
      <path d="M9 8h7M9 12h5" />
    </>
  ),
  games: (
    <>
      <rect x="2.5" y="7" width="19" height="11" rx="5" />
      <path d="M7.5 10.5v4M5.5 12.5h4" />
      <circle cx="15.5" cy="11.5" r="1" fill="currentColor" />
      <circle cx="18" cy="13.5" r="1" fill="currentColor" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
};

/* Telefon və planşet üçün alt menyu (böyük ekranda gizlidir) */
export default function BottomNav({ path }) {
  const { user } = useStore();
  const goal = user.profile?.goal;
  const goalLeft = goal ? Math.max(0, goal.words - (user.days?.[todayKey()]?.learned?.length ?? 0)) : 0;

  const items = [
    { to: "/", label: "Ana ekran", icon: "home" },
    { to: "/dersler", label: "Dərslər", icon: "lessons" },
    { to: "/qrammatika", label: "Qrammatika", icon: "grammar" },
    { to: "/oyunlar", label: "Oyunlar", icon: "games", match: ["/oyunlar", "/yaris"] },
    { to: "/kabinet", label: "Profil", icon: "profile", dot: goalLeft > 0, badgeLabel: "Bugünkü hədəf tamamlanmayıb", match: ["/kabinet", "/qarderob", "/avatar", "/fon", "/dostlar"] },
  ];

  return (
    <nav
      aria-label="Əsas menyu"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between rounded-[1.75rem] bg-white/95 p-1.5 shadow-[0_-4px_30px_-8px_var(--color-border)] ring-1 ring-lilac/20 backdrop-blur-md">
        {items.map((it) => {
          const active = (it.match ?? [it.to]).includes(path);
          return (
            <li key={it.to} className="flex-1">
              <a
                href={`#${it.to}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[0.7rem] font-bold transition-colors duration-200",
                  active ? "bg-lilac-soft text-lilac-deep" : "text-ink-soft hover:text-ink"
                )}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={cn("h-6 w-6 transition-transform duration-200", active && "-translate-y-0.5 scale-110")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {Icon[it.icon]}
                </svg>
                <span>{it.label}</span>
                {it.badge && (
                  <span className="absolute right-[18%] top-1 min-w-5 rounded-full bg-rose-deep px-1.5 text-center text-[0.65rem] leading-5 text-white" aria-label={it.badgeLabel}>
                    {it.badge > 9 ? "9+" : it.badge}
                  </span>
                )}
                {it.dot && !active && <span className="absolute right-[26%] top-2 h-2.5 w-2.5 rounded-full bg-sun-deep ring-2 ring-white" aria-label={it.badgeLabel} />}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
