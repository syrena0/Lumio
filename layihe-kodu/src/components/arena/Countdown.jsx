import { useEffect, useRef, useState } from "react";

// 3-2-1 Los! geri sayımı (səhifə yenidən çəkiləndə sıfırlanmır)
export default function Countdown({ onDone }) {
  const [n, setN] = useState(3);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (n === 0) {
      const t = setTimeout(() => doneRef.current(), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setN(n - 1), 800);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center">
      <p className="font-bold text-ink-soft">Hazır ol…</p>
      <span key={n} className="mt-2 animate-pop-in font-display text-9xl font-extrabold text-lilac-deep">
        {n === 0 ? "Los! 🚀" : n}
      </span>
    </div>
  );
}
