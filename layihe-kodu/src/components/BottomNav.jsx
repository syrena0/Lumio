import { useEffect, useState } from "react";
import { useStore, todayKey } from "@/lib/store";
import { NAV, NavIcon, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";

export default function BottomNav({ path }) {
  const { user } = useStore();
  const [sheet, setSheet] = useState(null); // açıq qrup
  const goal = user.profile?.goal;
  const goalLeft = goal ? Math.max(0, goal.words - (user.days?.[todayKey()]?.learned?.length ?? 0)) : 0;
  useEffect(() => setSheet(null), [path]);

  const items = [
    ...NAV.map((n) => ({ ...n, key: n.id ?? n.to })),
    { key: "/kabinet", to: "/kabinet", label: "Profil", icon: "profile", dot: goalLeft > 0, badgeLabel: "Bugünkü hədəf tamamlanmayıb", match: ["/kabinet", "/qarderob", "/avatar", "/fon", "/haqqimizda"] },
  ];
  const group = NAV.find((n) => n.id === sheet);

  return (
    <nav aria-label="Əsas menyu" className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      {group && (
        <>
          <button aria-label="Bağla" className="fixed inset-0 -z-10 bg-ink/20" onClick={() => setSheet(null)} />
          <ul className="mx-auto mb-2 grid max-w-md animate-pop-in grid-cols-2 gap-1.5 rounded-[1.75rem] bg-white p-2 shadow-soft ring-1 ring-lilac/20">
            {group.items.map((it) => (
              <li key={it.to}>
                <a href={`#${it.to}`} className={cn("flex items-center gap-2.5 rounded-2xl p-3 font-bold", path === it.to ? "bg-lilac-soft text-lilac-deep" : "text-ink hover:bg-lilac-soft")}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lilac-soft text-lilac-deep">
                    <NavIcon name={it.icon} />
                  </span>
                  <span className="text-sm leading-tight">{it.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <ul className="mx-auto flex max-w-md items-stretch justify-between rounded-[1.75rem] bg-white/95 p-1.5 shadow-[0_-4px_30px_-8px_var(--color-border)] ring-1 ring-lilac/20 backdrop-blur-md">
        {items.map((it) => {
          const active = it.items ? isActive(it, path) || sheet === it.id : (it.match ?? [it.to]).includes(path);
          const cls = cn(
            "relative flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-xs font-bold transition-colors duration-200",
            active ? "bg-lilac-soft text-lilac-deep" : "text-ink-soft hover:text-ink"
          );
          const inner = (
            <>
              <NavIcon name={it.icon} className={cn("h-6 w-6 transition-transform duration-200", active && "-translate-y-0.5 scale-110")} />
              <span>{it.label}</span>
              {it.dot && !active && <span className="absolute right-[26%] top-2 h-2.5 w-2.5 rounded-full bg-sun-deep ring-2 ring-white" aria-label={it.badgeLabel} />}
            </>
          );
          return (
            <li key={it.key} className="flex flex-1">
              {it.items ? (
                <button onClick={() => setSheet((s) => (s === it.id ? null : it.id))} aria-expanded={sheet === it.id} className={cls}>
                  {inner}
                </button>
              ) : (
                <a href={`#${it.to}`} aria-current={active ? "page" : undefined} className={cls}>
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
