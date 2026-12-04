import { useState } from "react";
import { GOALS } from "@/lib/store";
import { cn } from "@/lib/utils";

// Gündəlik hədəf seçimi: neçə dəqiqə → gündə neçə yeni söz
export default function GoalPicker({ value, onSave, saveLabel = "Davam et →", compact = false }) {
  const [pick, setPick] = useState(value?.minutes ?? null);
  return (
    <div className="w-full">
      <div className={cn("grid gap-4", compact ? "sm:grid-cols-3" : "sm:grid-cols-3")}>
        {GOALS.map((g) => {
          const on = pick === g.minutes;
          return (
            <button
              key={g.minutes}
              onClick={() => setPick(g.minutes)}
              aria-pressed={on}
              className={cn(
                "relative flex flex-col items-center rounded-3xl bg-white p-5 shadow-soft ring-4 transition hover:-translate-y-1",
                on ? "ring-lilac-deep" : "ring-transparent"
              )}
            >
              {on && <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-mint text-sm font-bold text-mint-deep">✓</span>}
              <span className="text-5xl">{g.emoji}</span>
              <span className="mt-2 font-display text-2xl font-bold">{g.label}</span>
              <span className="text-sm font-bold text-ink-soft">{g.sub}</span>
              <span className="mt-3 rounded-full bg-sky-soft px-3 py-1 text-sm font-bold text-sky-deep">gündə {g.words} yeni söz</span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 text-center">
        <button
          disabled={!pick}
          onClick={() => onSave(GOALS.find((g) => g.minutes === pick))}
          className="rounded-full bg-lilac-deep px-10 py-4 font-display text-xl font-semibold text-white shadow-pop transition hover:-translate-y-0.5 disabled:opacity-40"
        >
          {saveLabel}
        </button>
      </div>
    </div>
  );
}
