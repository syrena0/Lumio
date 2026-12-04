import { useEffect, useRef } from "react";

/*
  Yüngül hissəcik sistemi (canvas). Hər fon öz effektlərini istifadə edir:
  snow, leaves, petals, stars, shooting, fireflies, bokeh, lights, shimmer, birds, clouds, mist, dust, bubbles, gold
  Sekmə gizli olanda dayanır. Mobil ekranda say azalır.
*/

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

const LEAF = ["#d9682b", "#e8a13a", "#b8461b", "#f0c05a", "#9c4a1a"];
const PETAL = ["#ffd3e2", "#ffc0d6", "#ffe4ee", "#f7a8c4"];

// Hər effekt: n = 1000x1000 px sahəyə düşən say, make = yeni hissəcik, step = hərəkət + çəkmə
const FX = {
  snow: {
    n: 70,
    make: (w, h, init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : -10, r: rnd(1.2, 3.6), vy: rnd(0.35, 1.1), ph: rnd(0, 6.3), a: rnd(0.55, 0.95) }),
    step(p, c, w, h, t) {
      p.y += p.vy;
      p.x += Math.sin(t / 1400 + p.ph) * 0.45;
      c.globalAlpha = p.a;
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.3);
      c.fill();
      return p.y < h + 10;
    },
  },
  leaves: {
    n: 14,
    make: (w, h, init) => ({ x: rnd(-40, w), y: init ? rnd(0, h) : -20, s: rnd(7, 13), vy: rnd(0.5, 1.2), vx: rnd(0.2, 0.8), rot: rnd(0, 6.3), vr: rnd(-0.03, 0.03), ph: rnd(0, 6.3), col: pick(LEAF) }),
    step(p, c, w, h, t) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(t / 900 + p.ph) * 0.9;
      p.rot += p.vr + Math.sin(t / 700 + p.ph) * 0.01;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.globalAlpha = 0.9;
      c.fillStyle = p.col;
      c.beginPath();
      c.moveTo(0, -p.s);
      c.quadraticCurveTo(p.s * 0.9, 0, 0, p.s);
      c.quadraticCurveTo(-p.s * 0.9, 0, 0, -p.s);
      c.fill();
      c.strokeStyle = "rgba(90,40,10,.35)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, -p.s);
      c.lineTo(0, p.s);
      c.stroke();
      c.restore();
      return p.y < h + 20 && p.x < w + 40;
    },
  },
  petals: {
    n: 22,
    make: (w, h, init) => ({ x: rnd(-60, w), y: init ? rnd(0, h) : -14, s: rnd(4, 7.5), vy: rnd(0.4, 0.95), vx: rnd(0.3, 0.9), rot: rnd(0, 6.3), ph: rnd(0, 6.3), col: pick(PETAL) }),
    step(p, c, w, h, t) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(t / 800 + p.ph) * 0.6;
      p.rot += 0.02;
      const sq = Math.abs(Math.sin(t / 500 + p.ph)) * 0.7 + 0.3; // fırlanma effekti
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, sq);
      c.globalAlpha = 0.92;
      c.fillStyle = p.col;
      c.beginPath();
      c.ellipse(0, 0, p.s, p.s * 0.62, 0, 0, 6.3);
      c.fill();
      c.restore();
      return p.y < h + 14 && p.x < w + 30;
    },
  },
  stars: {
    n: 60,
    top: 0.65,
    make: (w, h) => ({ x: rnd(0, w), y: rnd(0, h * 0.65), r: rnd(0.6, 1.9), ph: rnd(0, 6.3), sp: rnd(900, 2200) }),
    step(p, c, w, h, t) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t / p.sp + p.ph));
      c.globalAlpha = a;
      c.fillStyle = "#fffbe8";
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.3);
      c.fill();
      if (p.r > 1.5) {
        c.globalAlpha = a * 0.5;
        c.fillRect(p.x - p.r * 3, p.y - 0.4, p.r * 6, 0.8);
        c.fillRect(p.x - 0.4, p.y - p.r * 3, 0.8, p.r * 6);
      }
      return true;
    },
  },
  shooting: {
    n: 0.6,
    make: (w, h) => ({ x: rnd(w * 0.2, w), y: rnd(0, h * 0.3), life: 0, wait: rnd(60, 420), len: rnd(70, 140) }),
    step(p, c, w) {
      if (p.wait > 0) return p.wait--, true;
      p.life++;
      p.x -= 7;
      p.y += 3.2;
      const g = c.createLinearGradient(p.x, p.y, p.x + p.len, p.y - p.len * 0.45);
      g.addColorStop(0, "rgba(255,255,240,.95)");
      g.addColorStop(1, "rgba(255,255,240,0)");
      c.globalAlpha = Math.max(0, 1 - p.life / 70);
      c.strokeStyle = g;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x + p.len, p.y - p.len * 0.45);
      c.stroke();
      return p.life < 70 && p.x > -200 && w > 0;
    },
  },
  fireflies: {
    n: 26,
    make: (w, h) => ({ x: rnd(0, w), y: rnd(h * 0.35, h), ph: rnd(0, 6.3), vx: rnd(-0.3, 0.3), vy: rnd(-0.25, 0.25) }),
    step(p, c, w, h, t) {
      p.x += p.vx + Math.sin(t / 1300 + p.ph) * 0.3;
      p.y += p.vy + Math.cos(t / 1500 + p.ph) * 0.3;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < h * 0.3 || p.y > h) p.vy *= -1;
      const a = 0.25 + 0.75 * Math.max(0, Math.sin(t / 700 + p.ph));
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9);
      g.addColorStop(0, `rgba(255,240,150,${a})`);
      g.addColorStop(1, "rgba(255,220,100,0)");
      c.globalAlpha = 1;
      c.fillStyle = g;
      c.beginPath();
      c.arc(p.x, p.y, 9, 0, 6.3);
      c.fill();
      return true;
    },
  },
  bokeh: {
    n: 16,
    make: (w, h, init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : h + 30, r: rnd(10, 28), vy: rnd(0.15, 0.4), ph: rnd(0, 6.3), hue: pick(["255,214,140", "255,180,120", "200,230,255", "255,240,200"]) }),
    step(p, c, w, h, t) {
      p.y -= p.vy;
      p.x += Math.sin(t / 2000 + p.ph) * 0.2;
      const a = 0.12 + 0.12 * Math.sin(t / 1100 + p.ph);
      c.globalAlpha = 1;
      c.fillStyle = `rgba(${p.hue},${a})`;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.3);
      c.fill();
      return p.y > -40;
    },
  },
  lights: {
    n: 40,
    make: (w, h) => ({ x: rnd(0, w), y: rnd(h * 0.45, h * 0.85), r: rnd(0.8, 2.2), ph: rnd(0, 6.3), sp: rnd(500, 1500) }),
    step(p, c, w, h, t) {
      const a = 0.3 + 0.7 * Math.abs(Math.sin(t / p.sp + p.ph));
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(255,226,150,${a})`);
      g.addColorStop(1, "rgba(255,200,120,0)");
      c.globalAlpha = 1;
      c.fillStyle = g;
      c.beginPath();
      c.arc(p.x, p.y, p.r * 4, 0, 6.3);
      c.fill();
      return true;
    },
  },
  shimmer: {
    n: 50,
    make: (w, h) => ({ x: rnd(0, w), y: rnd(h * 0.62, h), l: rnd(8, 26), ph: rnd(0, 6.3), sp: rnd(600, 1400) }),
    step(p, c, w, h, t) {
      const a = Math.max(0, Math.sin(t / p.sp + p.ph));
      c.globalAlpha = a * 0.55;
      c.fillStyle = "#fffdf0";
      c.fillRect(p.x + Math.sin(t / 1800 + p.ph) * 6, p.y, p.l, 1.4);
      return true;
    },
  },
  birds: {
    n: 0.9,
    make: (w, h) => ({ x: -40, y: rnd(h * 0.08, h * 0.32), s: rnd(5, 9), v: rnd(0.8, 1.5), ph: rnd(0, 6.3), wait: rnd(0, 600), flock: (Math.random() * 3 + 2) | 0 }),
    step(p, c, w, h, t) {
      if (p.wait > 0) return p.wait--, true;
      p.x += p.v;
      p.y += Math.sin(t / 900 + p.ph) * 0.15;
      c.globalAlpha = 0.75;
      c.strokeStyle = "#2d2a35";
      c.lineWidth = 1.5;
      c.lineCap = "round";
      for (let i = 0; i < p.flock; i++) {
        const bx = p.x - i * p.s * 3.2, by = p.y + (i % 2 ? 1 : -1) * i * p.s * 1.1;
        const flap = Math.sin(t / 140 + p.ph + i) * p.s * 0.55;
        c.beginPath();
        c.moveTo(bx - p.s, by - flap);
        c.quadraticCurveTo(bx - p.s * 0.4, by - p.s * 0.2, bx, by);
        c.quadraticCurveTo(bx + p.s * 0.4, by - p.s * 0.2, bx + p.s, by - flap);
        c.stroke();
      }
      return p.x < w + 120;
    },
  },
  // Yumşaq kənarlı buludlar: bir neçə radial qradiyent üst-üstə (boz dairə görünməsin)
  clouds: {
    n: 1.6,
    make: (w, h, init) => ({ x: init ? rnd(-200, w) : -420, y: rnd(h * 0.02, h * 0.28), r: rnd(60, 110), v: rnd(0.06, 0.16), puffs: Array.from({ length: 5 }, (_, i) => [i * 0.55 - 1.1 + rnd(-0.1, 0.1), rnd(-0.25, 0.15), rnd(0.75, 1.15)]) }),
    step(p, c, w) {
      p.x += p.v;
      c.globalAlpha = 1;
      for (const [dx, dy, k] of p.puffs) {
        const cx = p.x + dx * p.r, cy = p.y + dy * p.r, rr = p.r * k;
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, rr);
        g.addColorStop(0, "rgba(255,255,255,.32)");
        g.addColorStop(0.55, "rgba(255,255,255,.16)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g;
        c.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      }
      return p.x < w + 500;
    },
  },
  mist: {
    n: 3,
    make: (w, h, init) => ({ x: init ? rnd(-300, w) : -500, y: rnd(h * 0.35, h * 0.9), r: rnd(180, 320), v: rnd(0.12, 0.3) }),
    step(p, c, w) {
      p.x += p.v;
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, "rgba(255,255,255,.28)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.globalAlpha = 1;
      c.fillStyle = g;
      c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      return p.x < w + 500;
    },
  },
  dust: {
    n: 45,
    make: (w, h) => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(0.6, 1.8), vx: rnd(-0.15, 0.15), vy: rnd(-0.2, -0.05), ph: rnd(0, 6.3) }),
    step(p, c, w, h, t) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -5) p.y = h + 5;
      c.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t / 1500 + p.ph));
      c.fillStyle = "#fff3d0";
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.3);
      c.fill();
      return true;
    },
  },
  bubbles: {
    n: 14,
    make: (w, h, init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : h + 40, r: rnd(8, 30), vy: rnd(0.2, 0.55), ph: rnd(0, 6.3) }),
    step(p, c, w, h, t) {
      p.y -= p.vy;
      p.x += Math.sin(t / 1600 + p.ph) * 0.35;
      c.globalAlpha = 0.5;
      c.strokeStyle = "rgba(255,255,255,.9)";
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.3);
      c.stroke();
      c.fillStyle = "rgba(255,255,255,.25)";
      c.fill();
      c.globalAlpha = 0.8;
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.18, 0, 6.3);
      c.fill();
      return p.y > -40;
    },
  },
  gold: {
    n: 40,
    make: (w, h, init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : h + 6, r: rnd(0.8, 2.4), vy: rnd(0.15, 0.5), ph: rnd(0, 6.3) }),
    step(p, c, w, h, t) {
      p.y -= p.vy;
      p.x += Math.sin(t / 1300 + p.ph) * 0.3;
      c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t / 800 + p.ph));
      c.fillStyle = "#e9b949";
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.3);
      c.fill();
      return p.y > -6;
    },
  },
};

export default function Particles({ fx = [], className = "", density = 1 }) {
  const ref = useRef(null);
  const key = fx.join(",");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !key) return;
    const c = canvas.getContext("2d");
    if (!c) return;
    const kinds = key.split(",").filter((k) => FX[k]);
    let w = 0, h = 0, raf = 0, parts = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const target = (k) => {
      const area = (w * h) / 1e6;
      const mobile = w < 640 ? 0.55 : 1;
      return Math.max(FX[k].n < 1 ? 1 : 1, Math.round(FX[k].n * Math.max(area, 0.35) * mobile * density));
    };
    const fill = (init) => {
      for (const k of kinds) {
        const have = parts.filter((p) => p.k === k).length;
        for (let i = have; i < target(k); i++) parts.push({ ...FX[k].make(w, h, init), k });
      }
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = [];
      fill(true);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      c.clearRect(0, 0, w, h);
      parts = parts.filter((p) => {
        c.globalAlpha = 1;
        return FX[p.k].step(p, c, w, h, t);
      });
      fill(false);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [key, density]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
