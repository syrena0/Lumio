import { useMemo, useState } from "react";
import { speak } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/*
  Uyğunlaşdırma lövhəsi: soldan birini, sağdan uyğununu seç (və ya əksinə).
  pairs: [{ key, left: { label, emoji?, tone? }, right: { label, emoji? }, word }]
  rightOrder: sağ sütunun sırası (açar siyahısı) — yarışda dostlar eyni sıranı görür.
*/
export default function MatchBoard({ pairs, rightOrder, onDone, leftTitle, rightTitle }) {
  const { recordAnswer } = useStore();
  const [sel, setSel] = useState(null); // { side, key }
  const [done, setDone] = useState(new Set());
  const [wrong, setWrong] = useState(null); // [leftKey, rightKey]
  const [misses, setMisses] = useState(0);

  const right = useMemo(() => {
    const byKey = Object.fromEntries(pairs.map((p) => [p.key, p]));
    return (rightOrder ?? pairs.map((p) => p.key)).map((k) => byKey[k]);
  }, [pairs, rightOrder]);

  const pick = (side, key) => {
    if (done.has(key) || wrong) return;
    if (!sel || sel.side === side) return setSel({ side, key });
    const leftKey = side === "left" ? key : sel.key;
    const rightKey = side === "right" ? key : sel.key;
    const pair = pairs.find((p) => p.key === leftKey);
    if (leftKey === rightKey) {
      const next = new Set(done).add(key);
      setDone(next);
      setSel(null);
      if (pair.word) {
        speak(pair.word);
        recordAnswer(pair.word, true);
      }
      if (next.size === pairs.length) setTimeout(() => onDone?.({ misses }), 450);
    } else {
      setMisses((m) => m + 1);
      if (pair?.word) recordAnswer(pair.word, false);
      setWrong([leftKey, rightKey]);
      setTimeout(() => {
        setWrong(null);
        setSel(null);
      }, 650);
    }
  };

  const tile = (side, p, item) => {
    const key = p.key;
    const isDone = done.has(key);
    const isSel = sel?.side === side && sel.key === key;
    const isWrong = wrong && (side === "left" ? wrong[0] : wrong[1]) === key;
    return (
      <button
        key={key}
        onClick={() => pick(side, key)}
        disabled={isDone}
        aria-pressed={isSel}
        className={cn(
          "flex min-h-16 w-full items-center justify-center gap-2 rounded-2xl px-3 py-3 text-center font-display text-lg font-extrabold ring-2 transition-all duration-200 sm:text-xl",
          isDone && "scale-95 bg-mint-soft text-mint-deep opacity-60 ring-mint",
          !isDone && !isSel && !isWrong && (side === "left" ? "bg-sky-soft text-sky-deep ring-sky hover:-translate-y-0.5" : "bg-rose-soft text-rose-deep ring-rose hover:-translate-y-0.5"),
          isSel && "-translate-y-0.5 bg-lilac-deep text-white ring-lilac-deep shadow-pop",
          isWrong && "animate-[shake_.4s] bg-rose-deep text-white ring-rose-deep"
        )}
      >
        {item.emoji && <span className={cn(item.label ? "text-2xl" : "text-4xl")}>{item.emoji}</span>}
        {item.label && <span>{item.label}</span>}
        {isDone && <span aria-hidden="true">✓</span>}
      </button>
    );
  };

  return (
    <div>
      {(leftTitle || rightTitle) && (
        <div className="mb-2 grid grid-cols-2 gap-3 text-center text-xs font-extrabold uppercase tracking-wider text-ink-soft sm:gap-6">
          <span>{leftTitle}</span>
          <span>{rightTitle}</span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <div className="grid gap-3">{pairs.map((p) => tile("left", p, p.left))}</div>
        <div className="grid gap-3">{right.map((p) => tile("right", p, p.right))}</div>
      </div>
    </div>
  );
}
