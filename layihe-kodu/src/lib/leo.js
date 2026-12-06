/*
  Leo AI-a sual göndərmək.
   1) claude.ai səhifəsində: Claude-un özü ("sample" imkanı), cavab yazıldıqca ekranda görünür.
   2) Vercel-dəki saytda: /api/ask (ANTHROPIC_API_KEY qoşulubsa).
   3) Heç biri yoxdursa: saytın öz bilik bazası (lüğət, qrammatika, əlifba) ilə cavab.
*/
import { LEO_SYSTEM } from "@/data/leoPrompt";
import { words } from "@/data/words";
import { GRAMMAR } from "@/data/grammar";
import { ALPHABET } from "@/data/alphabet";
import { inArtifact } from "@/lib/cloud";

export const MAX_INPUT = 8000;

let samplePromise = null;
const getSample = () => {
  if (!samplePromise) {
    samplePromise = (async () => {
      try {
        if (!inArtifact() || typeof window.claude?.use !== "function") return null;
        return await Promise.race([window.claude.use("sample"), new Promise((r) => setTimeout(() => r(null), 8000))]);
      } catch {
        return null;
      }
    })();
  }
  return samplePromise;
};

/**
 * history: [{role, content}] (ilk salam mesajı daxil olmadan)
 * onText(text): cavab yazıldıqca (yalnız claude.ai-da)
 * Qaytarır: { text, source: "claude" | "server" | "local", truncated? }
 */
export async function askLeo(history, { onText, signal } = {}) {
  const msgs = history.slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, MAX_INPUT) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const question = msgs[msgs.length - 1]?.content ?? "";

  // 1) claude.ai: Claude yaddaşsızdır, ona görə təlimat hər dəfə ilk mesajla gedir
  const sample = await getSample();
  if (sample) {
    const input = msgs.map((m, i) => (i === 0 ? { ...m, content: `${LEO_SYSTEM}\n\n---\nİstifadəçinin mesajı:\n${m.content}` } : m));
    try {
      const r = await sample(input, {
        cache: false,
        modelTier: question.length > 600 ? "complex" : "default",
        signal,
        onText: onText ? ({ text }) => onText(text) : undefined,
      });
      return { text: r.text.trim(), source: "claude", truncated: r.truncated };
    } catch (e) {
      if (e?.code === "rate_limited") return { text: "Bir az çox sual oldu 🙂 Bir dəqiqə sonra yenidən soruş.", source: "claude" };
      // not_granted və ya başqa xəta: aşağıdakı yollara keç
    }
  }

  // 2) Vercel serveri
  if (!inArtifact()) {
    try {
      const r = await fetch("api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: msgs }),
        signal,
      });
      if (r.ok) {
        const data = await r.json();
        if (data.answer) return { text: data.answer, source: "server", truncated: data.truncated };
      }
    } catch {
      /* serverə çatmadı */
    }
  }

  // 3) Saytın öz bilik bazası
  return { text: localAnswer(question), source: "local" };
}

/* ───────── Oflayn cavab: lüğət, qrammatika, əlifba ───────── */
const norm = (s) => String(s).toLowerCase().replace(/[“”"'.,!?;:()…]/g, " ").replace(/\s+/g, " ").trim();
const bare = (de) => de.replace(/^(der|die|das) /i, "").replace(/ …$/, "");

function findWord(t) {
  return (
    words.find((w) => new RegExp(`(^| )${norm(bare(w.de))}( |$)`).test(t)) ??
    words.find((w) => {
      const az = norm(w.az.split(/[/,]/)[0]);
      return az.length > 2 && new RegExp(`(^| )${az}( |$)`).test(t);
    })
  );
}

const GRAMMAR_KEYS = [
  [/artikl|der die das|\bder\b.*\bdie\b|cins/, "artikel"],
  [/\bsein\b|ich bin|du bist|olmaq/, "sein"],
  [/\bhaben\b|ich habe|məndə var/, "haben"],
  [/cəm|çoxluq|plural/, "plural"],
  [/sual söz|\bwer\b|\bwas\b|\bwo\b|\bwie\b/, "fragen"],
  [/\bnicht\b|\bkein|inkar/, "nicht"],
  [/fel|təsrif|spiele|ich spiele/, "verb"],
  [/cümlə|söz sırası/, "satz"],
];

export function localAnswer(q) {
  const t = norm(q);

  // Uzun mətn: tanıdığımız alman sözlərini çıxar
  if (q.length > 120) {
    const found = [];
    for (const w of words) {
      const b = norm(bare(w.de));
      if (b.length > 1 && new RegExp(`(^| )${b}( |$)`).test(t) && !found.includes(w)) found.push(w);
      if (found.length >= 12) break;
    }
    if (found.length)
      return `Mətndə tanıdığım sözlər:\n${found.map((w) => `- **${w.de}** — ${w.az}`).join("\n")}\n\nMətnin tam tərcüməsi və təhlili üçün Leo AI serverə qoşulmalıdır.`;
  }

  // Hərf haqqında
  const letter = q.match(/(?:^|\s)["“]?([A-ZÄÖÜa-zäöüß])["”]?\s*hərf/i);
  if (letter) {
    const a = ALPHABET.find((x) => x.l.toLowerCase() === letter[1].toLowerCase());
    if (a) return `**${a.l}** hərfi [${a.name}] kimi oxunur.\n\nNümunə: **${a.word}** (${a.say}) — ${a.az} ${a.emoji}`;
  }

  // Qrammatika
  for (const [re, id] of GRAMMAR_KEYS) {
    if (re.test(t)) {
      const g = GRAMMAR.find((x) => x.id === id);
      return `${g.intro}\n\n${g.table.rows.slice(0, 4).map((r) => `- ${r[0].replace(/[💙❤️💚]/gu, "").trim()}: **${r[1]}** — ${r[2]}`).join("\n")}\n\n${g.tip}`;
    }
  }

  // Söz
  const w = findWord(t);
  if (w) return `**${w.de}** (${w.say}) — Azərbaycan dilində “${w.az}” deməkdir ${w.emoji}${w.ex ? `\n\nNümunə: **${w.ex.de}** — ${w.ex.az}` : ""}\n\nİndi sən de: **${bare(w.de)}**!`;

  return "Bu suala hələ cavab verə bilmirəm 🙈 Leo AI hazırda yalnız saytdakı sözləri, əlifbanı və qrammatikanı bilir. Məsələn soruş: “Danke nə deməkdir?” və ya “der, die, das nədir?”";
}

// Vercel-də AI açarı qoşulubmu?
export async function aiReady() {
  if (inArtifact()) return (await getSample()) !== null;
  try {
    const r = await fetch("api/ask");
    return r.ok && (await r.json()).ready === true;
  } catch {
    return false;
  }
}
