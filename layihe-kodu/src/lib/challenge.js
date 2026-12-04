// Dost çağırışı: oyunun "toxumu" (seed) və çağıranın xalı linkə yazılır.
// Dost linki açanda eyni kartlarla oynayır, nəticələr müqayisə olunur. Server lazım deyil.

export const MODES = {
  sprint: { id: "sprint", title: "Sürətli sözlər", emoji: "⚡", text: "60 saniyəyə neçə söz tapa bilərsən?" },
  memory: { id: "memory", title: "Yaddaş kartları", emoji: "🃏", text: "Alman sözlərini tərcüməsi ilə ən tez cütləşdir!" },
  pairs: { id: "pairs", title: "Söz cütləri", emoji: "🔗", text: "5 alman sözünü 5 Azərbaycanca tərcüməsi ilə ən tez birləşdir!" },
  speak: { id: "speak", title: "Düz de!", emoji: "🎤", text: "8 sözü almanca özün de. Düz tələffüz etdikcə xal qazan!" },
};

// Toxumdan təkrarlanan təsadüfi ədədlər (mulberry32)
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const shuffleWith = (arr, rand) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
export const randomId = () => Math.random().toString(36).slice(2, 10);

// Ulduz mükafatı: hər 20 xala 1 ulduz (ən azı 1)
export const starsFor = (score) => Math.max(1, Math.round(score / 20));
export const WIN_BONUS = 5;

import { ARTIFACT_URL, inArtifact } from "@/lib/cloud";

// Link yalnız hərf və rəqəmlərdən ibarət olsun (claude.ai səhifəsi #ad formatını ötürür): JSON → UTF-8 → hex
const toHex = (obj) => [...new TextEncoder().encode(JSON.stringify(obj))].map((b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (h) => JSON.parse(new TextDecoder().decode(new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)))));
const fromB64 = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));

// Ünvandakı dəvət kodu: yeni format #c-<hex>, köhnə format #/yaris?c=<base64>
export function getIncomingCode() {
  const h = window.location.hash;
  if (h.startsWith("#c-")) return h.slice(3);
  const q = h.split("?")[1];
  return q ? new URLSearchParams(q).get("c") : null;
}

// Linkə yalnız ad, avatar və xal gedir. E-poçt və başqa şəxsi məlumat getmir.
export function makeChallengeLink({ mode, seed, score, user, code, uid }) {
  const { bg, frame, head, face, neck, pet } = user.equipped ?? {};
  const e = Object.fromEntries(Object.entries({ bg, frame, head, face, neck, pet }).filter(([, v]) => v));
  const payload = { v: 1, m: mode, s: seed, p: score, id: user.pid, n: user.profile.name, c: user.profile.character, e, k: code, u: uid || undefined };
  const base = inArtifact() ? ARTIFACT_URL : `${window.location.origin}${window.location.pathname}`;
  return `${base}#c-${toHex(payload)}`;
}

export function readChallenge(code) {
  try {
    const d = /^[0-9a-f]+$/.test(code) ? fromHex(code) : fromB64(code);
    if (d.v !== 1 || !MODES[d.m] || typeof d.s !== "number" || typeof d.p !== "number") return null;
    return {
      mode: d.m,
      seed: d.s,
      score: Math.max(0, Math.min(9999, Math.round(d.p))),
      code: typeof d.k === "string" ? d.k.slice(0, 16) : null,
      senderUid: typeof d.u === "string" ? d.u.slice(0, 200) : null,
      friend: {
        pid: String(d.id || "").slice(0, 12),
        name: String(d.n || "Dost").slice(0, 20),
        character: d.c === "mia" ? "mia" : "leo",
        equipped: d.e && typeof d.e === "object" ? d.e : {},
      },
    };
  } catch {
    return null;
  }
}

const PENDING = "lumio_pending_challenge";
export const savePending = (code) => {
  try {
    localStorage.setItem(PENDING, code);
  } catch {
    /* yaddaş yoxdur */
  }
};
export const hasPending = () => {
  try {
    return Boolean(localStorage.getItem(PENDING));
  } catch {
    return false;
  }
};
export const takePending = () => {
  try {
    const c = localStorage.getItem(PENDING);
    localStorage.removeItem(PENDING);
    return c;
  } catch {
    return null;
  }
};

/* ── Dostluq linki: #f-<hex>  { u: bulud ID, n: ad, c: personaj } ── */
export function makeFriendLink({ uid, user }) {
  const payload = { v: 1, u: uid, n: user.profile.name, c: user.profile.character };
  const base = inArtifact() ? ARTIFACT_URL : `${window.location.origin}${window.location.pathname}`;
  return `${base}#f-${toHex(payload)}`;
}

export function readFriendCode(code) {
  try {
    const d = fromHex(code);
    if (d.v !== 1 || typeof d.u !== "string" || !(d.u.includes("~") || /^[0-9a-f-]{36}$/.test(d.u))) return null;
    return { uid: d.u.slice(0, 200), name: String(d.n || "Dost").slice(0, 20), character: d.c === "mia" ? "mia" : "leo" };
  } catch {
    return null;
  }
}

const PENDING_F = "lumio_pending_friend";
export function captureFriendCode() {
  const h = window.location.hash;
  if (!h.startsWith("#f-")) return;
  try {
    localStorage.setItem(PENDING_F, h.slice(3));
  } catch {
    /* yaddaş yoxdur */
  }
  window.__lumioFriendCode = h.slice(3);
  window.history.replaceState(null, "", "#/dostlar");
}
export function peekFriendCode() {
  try {
    return localStorage.getItem(PENDING_F) || window.__lumioFriendCode || null;
  } catch {
    return window.__lumioFriendCode || null;
  }
}
export function clearFriendCode() {
  window.__lumioFriendCode = null;
  try {
    localStorage.removeItem(PENDING_F);
  } catch {
    /* yaddaş yoxdur */
  }
}
