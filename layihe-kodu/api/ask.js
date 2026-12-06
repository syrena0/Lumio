/*
  "Leodan soruş" — AI köməkçi üçün server funksiyası (Vercel Serverless Function).
  API açarı brauzerə heç vaxt getmir, yalnız serverdə saxlanılır.

  Quraşdırma:
  1. console.anthropic.com saytında API açarı yaradın.
  2. Vercel → Project → Settings → Environment Variables:  ANTHROPIC_API_KEY = sk-ant-...
  3. Lokal yoxlama üçün layihə qovluğunda .env faylı yaradın:  ANTHROPIC_API_KEY=sk-ant-...

  GET /api/ask → { ready: true/false }  (açarın qoşulub-qoşulmadığını yoxlamaq üçün)
*/

import { LEO_SYSTEM as SYSTEM } from "../src/data/leoPrompt.js";

// Dəqiq cavablar və uzun mətnlərin təhlili üçün güclü model
const MODEL = "claude-sonnet-5-5";
const MAX_INPUT = 8000; // bir mesajda ən çox simvol (uzun mətnlər üçün)



export default async function handler(req, res) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method === "GET") return res.status(200).json({ ready: Boolean(key) });
  if (req.method !== "POST") return res.status(405).json({ error: "Yalnız POST" });
  if (!key) return res.status(503).json({ error: "AI açarı qoşulmayıb" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const history = Array.isArray(body.messages) ? body.messages : [];

  // Son 12 mesaj; hər biri ən çox 8000 simvol; rollar yoxlanılır
  const messages = history
    .slice(-12)
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_INPUT) }));

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ error: "Sual boşdur" });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();

  // Uzun mətnə daha uzun cavab
  const last = messages[messages.length - 1].content;
  const maxTokens = last.length > 600 ? 2500 : 900;

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system: SYSTEM, messages }),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error("Anthropic API error", r.status, data);
      return res.status(502).json({ error: "AI cavab vermədi" });
    }
    const text = (data.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();
    return res.status(200).json({ answer: text, truncated: data.stop_reason === "max_tokens" });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "AI ilə əlaqə yoxdur" });
  }
}
