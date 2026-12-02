import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const VIEWS = ["front", "side", "back", "side2"];
export const viewSrc = (who, view) => `characters/${who}-${view}.webp`;

/*
  Tam boy personaj: yüngülcə yellənir, `turnKey` dəyişəndə bir dəfə ətrafında fırlanır
  (ön → yan → arxa → digər yan → ön) — bütün geyimi görünür.
  outfitSrc: paltar şəkli verilsə, ön görünüş əvəzinə o göstərilir.
*/
export default function CharacterStage({ who, height = 280, turnKey = 0, active = false, className, outfitSrc }) {
  const [view, setView] = useState(0);
  const timers = useRef([]);

  // Bütün görünüşləri əvvəlcədən yüklə ki, fırlananda qırpılmasın
  useEffect(() => {
    VIEWS.forEach((v) => {
      const i = new Image();
      i.src = viewSrc(who, v);
    });
  }, [who]);

  useEffect(() => {
    if (!turnKey) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    timers.current.forEach(clearTimeout);
    timers.current = [1, 2, 3, 0].map((v, k) => setTimeout(() => setView(v), 190 * (k + 1)));
    return () => timers.current.forEach(clearTimeout);
  }, [turnKey]);

  const src = view === 0 && outfitSrc ? outfitSrc : viewSrc(who, VIEWS[view]);

  return (
    <div className={cn("relative flex flex-col items-center", className)} style={{ height }}>
      <img
        src={src}
        alt={who === "leo" ? "Leo" : "Mia"}
        draggable="false"
        className={cn(
          "relative z-10 h-full w-auto select-none object-contain drop-shadow-[0_10px_12px_rgba(45,38,64,0.18)] transition-transform duration-300",
          active ? "animate-[sway_3.2s_ease-in-out_infinite]" : "animate-[sway_4.5s_ease-in-out_infinite]"
        )}
      />
      {/* yer kölgəsi */}
      <span
        aria-hidden="true"
        className="absolute bottom-[-6px] h-4 rounded-[50%] bg-ink/15 blur-[2px] animate-[shadow_4.5s_ease-in-out_infinite]"
        style={{ width: height * 0.42 }}
      />
    </div>
  );
}
