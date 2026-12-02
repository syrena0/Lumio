import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
  Mərkəzləşdirilmiş bildiriş sistemi.
  İstifadə:  const toast = useToast();
             toast.success("Yadda saxlanıldı");
             toast.warning("Ulduz çatmır", { action: { label: "Oyna", onClick: () => … }, duration: 6000 });
             toast.achievement("Yeni nailiyyət!", { description: "İlk 10 söz" });
*/

const TYPES = {
  success: { icon: "✅", tone: "bg-mint-soft text-mint-deep ring-mint", title: "Uğurlu", duration: 3500 },
  error: { icon: "⛔", tone: "bg-rose-soft text-rose-deep ring-rose", title: "Xəta", duration: 6000 },
  warning: { icon: "⚠️", tone: "bg-sun-soft text-sun-deep ring-sun", title: "Diqqət", duration: 5000 },
  info: { icon: "💡", tone: "bg-sky-soft text-sky-deep ring-sky", title: "Məlumat", duration: 3500 },
  achievement: { icon: "🏆", tone: "bg-gradient-to-r from-lilac-soft to-sun-soft text-lilac-deep ring-lilac", title: "Nailiyyət", duration: 6000 },
};
const MAX_VISIBLE = 4;

const ToastContext = createContext(null);

function ToastCard({ t, onClose }) {
  const cfg = TYPES[t.type];
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(null);

  const close = useCallback(() => {
    setLeaving(true);
    setTimeout(() => onClose(t.id), 250);
  }, [onClose, t.id]);

  const start = useCallback(() => {
    if (t.duration === Infinity) return;
    timer.current = setTimeout(close, t.duration);
  }, [close, t.duration]);

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
  }, [start]);

  return (
    <li
      role={t.type === "error" ? "alert" : "status"}
      onMouseEnter={() => clearTimeout(timer.current)}
      onMouseLeave={start}
      className={cn(
        "pointer-events-auto flex w-full items-start gap-3 rounded-3xl p-4 shadow-soft ring-2 backdrop-blur",
        cfg.tone,
        leaving ? "animate-[toast-out_.25s_ease_forwards]" : "animate-[toast-in_.35s_cubic-bezier(.34,1.56,.64,1)]"
      )}
    >
      <span className={cn("text-2xl", t.type === "achievement" && "animate-float")} aria-hidden="true">{t.icon ?? cfg.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-base font-semibold leading-snug">{t.title}</p>
        {t.description && <p className="mt-0.5 text-sm font-semibold text-ink/75">{t.description}</p>}
        {t.action && (
          <button
            onClick={() => {
              t.action.onClick();
              close();
            }}
            className="mt-2 rounded-full bg-white px-3 py-1 text-sm font-bold text-ink shadow-sm hover:bg-cream"
          >
            {t.action.label}
          </button>
        )}
      </div>
      <button onClick={close} className="rounded-full p-1 text-lg leading-none opacity-60 hover:bg-white/60 hover:opacity-100" aria-label="Bildirişi bağla">
        ×
      </button>
    </li>
  );
}

export function ToastProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const nextId = useRef(1);

  const remove = useCallback((id) => setQueue((q) => q.filter((t) => t.id !== id)), []);

  const push = useCallback((type, title, opts = {}) => {
    const id = nextId.current++;
    setQueue((q) => {
      // eyni mətnli bildiriş artıq görünürsə, təkrarlama
      if (q.some((t) => t.type === type && t.title === title)) return q;
      return [...q, { id, type, title, duration: opts.duration ?? TYPES[type].duration, ...opts }];
    });
    return id;
  }, []);

  const api = useRef(null);
  if (!api.current) {
    api.current = {
      success: (title, o) => push("success", title, o),
      error: (title, o) => push("error", title, o),
      warning: (title, o) => push("warning", title, o),
      info: (title, o) => push("info", title, o),
      achievement: (title, o) => push("achievement", title, o),
      dismiss: remove,
    };
  }

  const visible = queue.slice(0, MAX_VISIBLE);

  return (
    <ToastContext.Provider value={api.current}>
      {children}
      {/* Ekran oxuyucuları üçün canlı region */}
      <ol
        aria-live="polite"
        aria-label="Bildirişlər"
        className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col gap-3 sm:inset-x-auto sm:right-4 sm:top-20 sm:w-96"
      >
        {visible.map((t) => (
          <ToastCard key={t.id} t={t} onClose={remove} />
        ))}
      </ol>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
