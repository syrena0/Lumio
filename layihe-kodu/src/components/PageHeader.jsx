import { cn } from "@/lib/utils";

// Bütün səhifələrin eyni görünüşlü başlığı: ağ kart, yuxarıda almanca ad, başlıq, qısa izah
export default function PageHeader({ de, title, sub, children, className }) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-[2rem] bg-white/95 p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-8", className)}>
      <div className="min-w-0">
        {de && <p lang="de" className="text-sm font-extrabold uppercase tracking-[0.2em] text-sun-deep">{de}</p>}
        <h1 className="mt-1 text-3xl font-bold text-lilac-deep sm:text-4xl">{title}</h1>
        {sub && <p className="mt-2 text-ink-soft">{sub}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
