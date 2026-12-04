/*
  LUMIO serveri (Supabase). Vercel-dəki saytda hesablar, yaddaş, dostlar və reytinq buradadır.
  Cədvəllər bağlıdır: sayt yalnız lumio_* funksiyalarını çağırır, hər çağırış sessiya açarı ilə yoxlanılır.
  Bu açar (anon) açıq istifadə üçündür — gizli deyil.
  claude.ai səhifəsində isə claude.ai-ın öz bazası işləyir (bax: CloudSync.jsx).
*/
import { inArtifact } from "@/lib/cloud";

const URL = "https://fsbqbwzslnxbdzifwzop.supabase.co";
const KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzYnFid3pzbG54YmR6aWZ3em9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzNzUyMjIsImV4cCI6MjExMTk1MTIyMn0.2mDvMHOp1Bu9ibPj5L_vc8vybDu31OmayfsQP-qKMNw";

// Serverdən istifadə edilirmi? (claude.ai səhifəsində yox)
export const REMOTE = typeof window !== "undefined" && !inArtifact() && !window.__lumioNoRemote;

const MESSAGES = {
  exists: "Bu e-poçtla artıq hesab var. “Daxil ol” bölməsindən girin.",
  not_found: "Bu e-poçtla hesab tapılmadı. Əvvəlcə qeydiyyatdan keçin.",
  wrong_pass: "Parol düzgün deyil. Yenidən yoxlayın.",
  too_many: "Çox cəhd oldu. 10 dəqiqə sonra yenidən yoxlayın.",
  bad_email: "E-poçt ünvanını düzgün yazın (məs. ad@gmail.com).",
  bad_pass: "Parol ən azı 6 simvol olmalıdır.",
  auth: "Sessiyanın vaxtı bitib. Yenidən daxil olun.",
};

export class RemoteError extends Error {
  constructor(code, message) {
    super(message ?? MESSAGES[code] ?? "Serverlə əlaqə alınmadı. İnterneti yoxlayıb yenidən cəhd edin.");
    this.code = code;
  }
}

export async function rpc(name, args = {}, { timeout = 15000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  let res;
  try {
    res = await fetch(`${URL}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      signal: ctrl.signal,
      keepalive: name === "lumio_save",
    });
  } catch {
    throw new RemoteError("network");
  } finally {
    clearTimeout(t);
  }
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const code = String(body?.message ?? "error").trim();
    throw new RemoteError(MESSAGES[code] ? code : "error");
  }
  return body;
}

/* ── Sessiya açarları: { email: { token, id } } bu cihazda ── */
const TOKENS = "lumio_tokens";
const readTokens = () => {
  try {
    return JSON.parse(localStorage.getItem(TOKENS)) ?? {};
  } catch {
    return {};
  }
};
export const getSession = (email) => (email ? readTokens()[email] ?? null : null);
export function setSession(email, s) {
  const all = readTokens();
  if (s) all[email] = s;
  else delete all[email];
  try {
    localStorage.setItem(TOKENS, JSON.stringify(all));
  } catch {
    /* yaddaş yoxdur */
  }
}
