import { cn } from "@/lib/utils";

export function Star({ className, style }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("text-sun", className)} style={style} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
      />
    </svg>
  );
}

export function Sparkle({ className, style }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("text-lilac", className)} style={style} aria-hidden="true">
      <path fill="currentColor" d="M12 2c.6 4.6 2.4 6.9 7 8-4.6 1.1-6.4 3.4-7 8-.6-4.6-2.4-6.9-7-8 4.6-1.1 6.4-3.4 7-8z" />
    </svg>
  );
}

export function Cloud({ className, style }) {
  return (
    <svg viewBox="0 0 120 60" className={cn("text-white", className)} style={style} aria-hidden="true">
      <path
        fill="currentColor"
        d="M30 55h62a22 22 0 0 0 2-44 28 28 0 0 0-52 6A19 19 0 0 0 30 55z"
      />
    </svg>
  );
}

// Bölmələr arasında dalğalı keçid. className ilə rəng verilir (məs. text-white)
export function Wave({ className, flip = false }) {
  return (
    <svg
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={cn("block h-10 w-full sm:h-16", flip && "rotate-180", className)}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 40c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0v40H0z"
      />
    </svg>
  );
}

// Fonda səpələnmiş ulduzlar və parıltılar
export function SkyDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <Cloud className="absolute -left-6 top-16 w-40 opacity-90 animate-float" />
      <Cloud className="absolute right-4 top-6 w-28 opacity-80 animate-float [animation-delay:1.5s]" />
      <Star className="absolute left-[12%] top-[62%] w-5 animate-twinkle" />
      <Star className="absolute right-[18%] top-[28%] w-4 animate-twinkle [animation-delay:.8s]" />
      <Sparkle className="absolute left-[46%] top-10 w-5 animate-twinkle [animation-delay:1.2s]" />
      <Sparkle className="absolute right-[8%] bottom-16 w-6 text-rose animate-twinkle [animation-delay:.4s]" />
    </div>
  );
}
