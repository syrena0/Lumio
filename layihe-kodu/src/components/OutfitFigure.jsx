import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
  Tam boy personaj + seçilmiş geyim rəngləri + saat.
  Hər personaj üçün hazırlanmış "maska" şəkli (characters/<who>-mask.png) paltarın hissələrini göstərir:
    Leo: 1 kofta, 2 köynək, 3 şalvar, 4 saç, 5 ayaqqabı
    Mia: 1 kofta, 6 don (üst hissə), 7 yubka, 4 saç, 5 ayaqqabı, 8 bant
  Rəngləmə piksel-piksel edilir: parça kölgələri və işıqları qalır, yalnız rəng dəyişir.
*/

export const REGIONS = { kofta: [1], koynek: [2], salvar: [3], sac: [4], ayaqqabi: [5], don: [6, 7], yubka: [7], bant: [8] };

// Saatın biləkdəki yeri (şəklin öz pikselləri ilə) və bucağı
const WRIST = { leo: { x: 25, y: 292, r: -18 }, mia: { x: 192, y: 318, r: 12 } };

const hexToHsl = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
};
const hue2 = (p, q, t) => {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
};
const hslToRgb = (h, s, l) => {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return [hue2(p, q, h + 1 / 3) * 255, hue2(p, q, h) * 255, hue2(p, q, h - 1 / 3) * 255];
};

const cache = new Map();
const loadImg = (src) => {
  if (!cache.has(src))
    cache.set(
      src,
      new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = src;
      })
    );
  return cache.get(src);
};

// Orijinal şəkil + maska → piksel massivləri (bir dəfə hesablanır)
const prepared = new Map();
async function prepare(who) {
  if (prepared.has(who)) return prepared.get(who);
  const p = (async () => {
    const [img, mask] = await Promise.all([loadImg(`characters/${who}-front.webp`), loadImg(`characters/${who}-mask.png`)]);
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const base = x.getImageData(0, 0, w, h);
    x.clearRect(0, 0, w, h);
    x.drawImage(mask, 0, 0, w, h);
    const m = x.getImageData(0, 0, w, h).data;
    const labels = new Uint8Array(w * h);
    const sum = {}, cnt = {};
    for (let i = 0; i < w * h; i++) {
      const lab = m[i * 4];
      labels[i] = lab;
      if (!lab) continue;
      const d = base.data;
      const [, , l] = rgbL(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      sum[lab] = (sum[lab] ?? 0) + l;
      cnt[lab] = (cnt[lab] ?? 0) + 1;
    }
    const mean = Object.fromEntries(Object.keys(sum).map((k) => [k, sum[k] / cnt[k]]));
    return { w, h, base, labels, mean };
  })();
  prepared.set(who, p);
  return p;
}
const rgbL = (r, g, b) => {
  const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255;
  return [0, 0, (mx + mn) / 2];
};

function Watch({ color = "#e23b3b", face = "#fff" }) {
  return (
    <g>
      <rect x="-3.2" y="-9" width="6.4" height="18" rx="2.6" fill={color} />
      <circle r="5.4" fill="#c9a227" />
      <circle r="4.3" fill={face} />
      <path d="M0 0 V-2.8 M0 0 H2.2" stroke="#2d2640" strokeWidth=".9" strokeLinecap="round" />
    </g>
  );
}

/**
 * colors: { kofta: "#hex", şalvar: ... } — yalnız dəyişdirilən hissələr
 * watch: { band, face } | null
 */
export default function OutfitFigure({ who = "leo", colors = {}, watch = null, height = 380, className, sway = true }) {
  const canvasRef = useRef(null);
  const [size, setSize] = useState(null);
  const key = JSON.stringify(colors);

  useEffect(() => {
    let alive = true;
    prepare(who)
      .then(({ w, h, base, labels, mean }) => {
        if (!alive || !canvasRef.current) return;
        const c = canvasRef.current;
        c.width = w;
        c.height = h;
        setSize({ w, h });
        const out = new ImageData(new Uint8ClampedArray(base.data), w, h);
        const d = out.data;
        // etiket → hədəf rəng
        const target = {};
        for (const [part, hex] of Object.entries(JSON.parse(key))) {
          if (!hex || !REGIONS[part]) continue;
          for (const lab of REGIONS[part]) target[lab] = hexToHsl(hex);
        }
        // "don" və "yubka" eyni anda seçilibsə yubka üstün olsun
        const cs = JSON.parse(key);
        if (cs.yubka) target[7] = hexToHsl(cs.yubka);
        for (let i = 0; i < w * h; i++) {
          const lab = labels[i];
          const t = lab && target[lab];
          if (!t) continue;
          const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
          const [, , l] = rgbL(r, g, b);
          const nl = Math.min(0.97, Math.max(0.03, t[2] + (l - mean[lab]) * 0.95));
          const [nr, ng, nb] = hslToRgb(t[0], t[1], nl);
          d[i * 4] = nr;
          d[i * 4 + 1] = ng;
          d[i * 4 + 2] = nb;
        }
        c.getContext("2d").putImageData(out, 0, 0);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [who, key]);

  const wr = WRIST[who];
  return (
    <div className={cn("relative flex flex-col items-center", className)} style={{ height }}>
      <div className={cn("relative h-full", sway && "animate-[sway_4.5s_ease-in-out_infinite]")} style={{ aspectRatio: size ? `${size.w} / ${size.h}` : who === "leo" ? "207 / 541" : "213 / 558" }}>
        <canvas ref={canvasRef} className="h-full w-full drop-shadow-[0_10px_12px_rgba(45,38,64,0.18)]" aria-label={who === "leo" ? "Leo" : "Mia"} role="img" />
        {watch && size && (
          <svg viewBox={`0 0 ${size.w} ${size.h}`} className="pointer-events-none absolute inset-0 h-full w-full">
            <g transform={`translate(${wr.x} ${wr.y}) rotate(${wr.r}) scale(1.35)`}>
              <Watch color={watch.band} face={watch.face} />
            </g>
          </svg>
        )}
      </div>
      <span aria-hidden="true" className="absolute bottom-[-6px] h-4 rounded-[50%] bg-ink/15 blur-[2px]" style={{ width: height * 0.42 }} />
    </div>
  );
}
