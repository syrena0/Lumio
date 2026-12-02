import { useState } from "react";
import { cn } from "@/lib/utils";

// Bütün saytda eyni düymə üslubu
const buttonVariants = {
  primary:
    "bg-lilac-deep text-white shadow-pop hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0.5 active:shadow-none",
  secondary:
    "bg-white text-lilac-deep ring-2 ring-lilac/50 hover:bg-lilac-soft hover:-translate-y-0.5",
  ghost: "text-ink hover:bg-lilac-soft",
};

export function Button({ as: Tag = "a", variant = "primary", size = "md", className, children, ...props }) {
  return (
    <Tag
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold transition-all duration-200",
        size === "lg" ? "px-7 py-3.5 text-lg" : "px-5 py-2.5 text-base",
        buttonVariants[variant],
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function SectionTitle({ eyebrow, title, subtitle, className }) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      {eyebrow && (
        <span className="inline-block rounded-full bg-lilac-soft px-4 py-1 text-sm font-bold text-lilac-deep">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-lg text-ink-soft">{subtitle}</p>}
    </div>
  );
}

// Personaj şəkli: public/characters/leo.webp və mia.webp (şəffaf fonlu baş) faylları,
// yoxdursa rəngli dairə ilə hərf göstərir.
const charStyles = {
  leo: { bg: "bg-sky", ring: "ring-sky-soft", letter: "L" },
  mia: { bg: "bg-rose", ring: "ring-rose-soft", letter: "M" },
};

export function CharacterAvatar({ who, className }) {
  const [failed, setFailed] = useState(false);
  const s = charStyles[who];
  return (
    <div className={cn("relative overflow-hidden rounded-full ring-8", s.bg, s.ring, className)}>
      {!failed ? (
        <img
          src={`characters/${who}.webp`}
          alt={who === "leo" ? "Leo" : "Mia"}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-display text-4xl font-bold text-white">
          {s.letter}
        </span>
      )}
    </div>
  );
}

// Danışıq qabarcığı: Leo mavi (alman dili), Mia çəhrayı (Azərbaycan dili)
export function SpeechBubble({ who, children, className }) {
  const isLeo = who === "leo";
  return (
    <div
      className={cn(
        "relative rounded-3xl px-5 py-3 text-base font-semibold shadow-soft",
        isLeo ? "bg-sky-soft text-sky-deep" : "bg-rose-soft text-rose-deep",
        className
      )}
    >
      <span className="mb-0.5 block text-xs font-extrabold uppercase tracking-wider opacity-70">
        {isLeo ? "Leo · Deutsch" : "Mia · Azərbaycanca"}
      </span>
      {children}
    </div>
  );
}
