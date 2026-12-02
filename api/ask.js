/*
  "Leodan soruş" — AI köməkçi üçün server funksiyası (Vercel Serverless Function).
  API açarı brauzerə heç vaxt getmir, yalnız serverdə saxlanılır.

  Quraşdırma:
  1. console.anthropic.com saytında API açarı yaradın.
  2. Vercel → Project → Settings → Environment Variables:  ANTHROPIC_API_KEY = sk-ant-...
  3. Lokal yoxlama üçün layihə qovluğunda .env faylı yaradın:  ANTHROPIC_API_KEY=sk-ant-...
*/

const MODEL = "claude-haiku-5-5";

const SYSTEM = `Sən LUMIO platformasının köməkçisi Leosan. LUMIO 5–12 yaşlı Azərbaycan dilli uşaqlara alman dilini (A1 səviyyə) öyrədir.

Qaydalar:
- Həmişə Azərbaycan dilində, sadə, mehriban və qısa cavab ver (ən çox 4–5 qısa cümlə). Uşaqla danışırsan.
- Təbii, danışıq Azərbaycan dilində yaz; hərfi tərcümə kimi səslənən ifadələrdən qaç. Adlara şəkilçini defissiz qoş (Leonun, Mianın).
- Alman sözlərini və cümlələrini həmişə qalın yaz: **Hallo**. Faydalı olsa, tələffüzü Azərbaycan hərfləri ilə mötərizədə ver: **Danke** (DAN-ke).
- İsimləri həmişə artikl ilə yaz: **der Hund**, **die Katze**, **das Buch**.
- Yalnız alman dili, Almaniya mədəniyyəti və dil öyrənmə haqqında suallara cavab ver. Başqa mövzuda sual gəlsə, mehribanlıqla de ki, sən alman dili köməkçisisən, və uşağı alman dilində bir şey öyrənməyə dəvət et.
- Uşaqdan heç vaxt şəxsi məlumat (soyad, ünvan, telefon, məktəb, şəkil) istəmə. Uşaq belə məlumat yazsa, onu təkrarlama.
- Qorxulu, zorakı və ya yaşa uyğun olmayan mövzulara girmə.
- Cavabın sonunda bəzən kiçik bir tapşırıq ver, məsələn: "İndi sən de: **Guten Morgen!**"`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Yalnız POST" });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: "AI açarı qoşulmayıb" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const history = Array.isArray(body.messages) ? body.messages : [];

  // Son 8 mesaj, hər biri ən çox 500 simvol; rollar yoxlanılır
  const messages = history
    .slice(-8)
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ error: "Sual boşdur" });
  }
  // API ilk mesajın istifadəçidən olmasını tələb edir
  while (messages.length && messages[0].role !== "user") messages.shift();

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 400, system: SYSTEM, messages }),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error("Anthropic API error", r.status, data);
      return res.status(502).json({ error: "AI cavab vermədi" });
    }
    const text = (data.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();
    return res.status(200).json({ answer: text });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "AI ilə əlaqə yoxdur" });
  }
}
