import { useEffect } from "react";
import { bgById } from "@/data/backgrounds";
import Particles from "@/components/bg/Particles";

// "#aabbcc" → "170 187 204"
const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

export const prefersReducedMotion = () => {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

// Saytın əsas rəngini seçilmiş fona uyğunlaşdırır (bütün düymə, başlıq, haşiyələr dəyişir)
export function applyTheme(bg) {
  const s = document.documentElement.style;
  s.setProperty("--color-lilac-deep", bg.deep);
  s.setProperty("--color-lilac", bg.mid);
  s.setProperty("--color-lilac-soft", bg.soft);
  s.setProperty("--color-primary", bg.deep);
  s.setProperty("--color-muted", bg.soft);
  s.setProperty("--color-border", `rgb(${rgb(bg.mid)} / 0.45)`);
  s.setProperty("--theme-rgb", rgb(bg.deep));
  s.setProperty("--theme-soft-rgb", rgb(bg.soft));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", bg.soft);
}

/**
 * Bütün səhifənin arxasında dayanan hərəkətli fon.
 * motion=false → şəkil sabit qalır, hissəciklər dayanır.
 */
export default function Backdrop({ bgId, motion = true }) {
  const bg = bgById(bgId);
  const moving = motion && !prefersReducedMotion();

  useEffect(() => {
    applyTheme(bg);
  }, [bg]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: bg.grad ?? bg.soft }}>
      {bg.src && (
        <img
          key={bg.id}
          src={bg.src}
          alt=""
          decoding="async"
          className="absolute inset-0 h-full w-full scale-105 object-cover"
          // arxa fon bir az yumşaldılır: kartların arxası sakit görünür, şəklin aydın versiyası ana ekranın yuxarısındadır
          style={{ objectPosition: bg.focus, filter: "blur(3px) saturate(1.05)", animation: moving ? "kenburns 38s ease-in-out infinite alternate" : "none", transformOrigin: bg.focus }}
        />
      )}
      {moving && bg.fx.includes("sweep") && <div className="lumio-sweep absolute inset-0" />}
      {moving && <Particles fx={bg.fx} className="absolute inset-0 h-full w-full" />}
      {/* oxunaqlılıq üçün yumşaq örtük: yuxarıda şəkil daha çox görünür */}
      {bg.src && (
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgb(${rgb(bg.soft)} / 0.30) 0%, rgb(${rgb(bg.soft)} / 0.62) 38%, rgb(${rgb(bg.soft)} / 0.80) 100%)`,
          }}
        />
      )}
    </div>
  );
}
