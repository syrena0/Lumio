import { useStore } from "@/lib/store";
import { itemById } from "@/data/shop";
import { cn } from "@/lib/utils";

/*
  Uşağın avatarı: seçdiyi personaj (Leo/Mia) + fon + çərçivə + aksesuarlar.
  size: piksel ölçüsü. equipped/character verilməsə, daxil olmuş istifadəçinin avatarı göstərilir.
*/
export default function Avatar({ size = 160, character, equipped, className, preview }) {
  const { user } = useStore();
  const who = character ?? user?.profile?.character ?? "leo";
  const eq = { ...(equipped ?? user?.equipped ?? {}), ...(preview ? { [preview.slot]: preview.id } : {}) };

  const bg = itemById[eq.bg] ?? itemById["bg-sky"];
  const frame = itemById[eq.frame] ?? itemById["frame-lilac"];
  const outfit = itemById[eq.outfit];
  const src = outfit?.images?.[who] ?? `characters/${who}.webp`;

  const acc = (slot) => itemById[eq[slot]]?.emoji;
  const fs = (k) => ({ fontSize: size * k, lineHeight: 1 });

  return (
    <div className={cn("relative shrink-0 select-none", className)} style={{ width: size, height: size }}>
      <div className="h-full w-full rounded-full shadow-soft" style={{ background: frame.css, padding: size * 0.05 }}>
        <div className="h-full w-full rounded-full" style={{ background: bg.css, padding: size * 0.07 }}>
          <img src={src} alt={who === "leo" ? "Leo avatarı" : "Mia avatarı"} className="h-full w-full rounded-full object-cover" draggable="false" />
        </div>
      </div>

      {acc("head") && (
        <span className="absolute left-1/2 -translate-x-1/2 -rotate-6 drop-shadow" style={{ top: -size * 0.1, ...fs(0.36) }}>
          {acc("head")}
        </span>
      )}
      {acc("face") && (
        <span className="absolute left-1/2 -translate-x-1/2 drop-shadow" style={{ top: size * 0.47, ...fs(0.3) }}>
          {acc("face")}
        </span>
      )}
      {acc("neck") && (
        <span className="absolute left-1/2 -translate-x-1/2 drop-shadow" style={{ bottom: -size * 0.06, ...fs(0.26) }}>
          {acc("neck")}
        </span>
      )}
      {acc("pet") && (
        <span className="absolute animate-float drop-shadow" style={{ right: -size * 0.1, bottom: size * 0.02, ...fs(0.3) }}>
          {acc("pet")}
        </span>
      )}
    </div>
  );
}
