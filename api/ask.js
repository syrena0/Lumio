/*
  "Leodan soruş" — AI köməkçi üçün server funksiyası (Vercel Serverless Function).
  API açarı brauzerə heç vaxt getmir, yalnız serverdə saxlanılır.

  Quraşdırma:
  1. console.anthropic.com saytında API açarı yaradın.
  2. Vercel → Project → Settings → Environment Variables:  ANTHROPIC_API_KEY = sk-ant-...
  3. Lokal yoxlama üçün layihə qovluğunda .env faylı yaradın:  ANTHROPIC_API_KEY=sk-ant-...

  GET /api/ask → { ready: true/false }  (açarın qoşulub-qoşulmadığını yoxlamaq üçün)
*/

const SYSTEM = `Sən LUMIO platformasının köməkçisi Leosan. LUMIO 5–12 yaşlı Azərbaycan dilli uşaqlara alman dilini (A1–A2) öyrədir. Valideynlər və müəllimlər də sənə sual verə bilər.

Əsas məqsəd: hər suala birbaşa, düzgün və yoxlanılmış cavab ver.
- Cavaba dərhal başla: əvvəlcə cavabın özü, sonra qısa izah. "Yaxşı sualdır" kimi girişlər yazma.
- Əmin olmadığın şeyi uydurma. Bilmirsənsə, düzünü de.
- Alman dilinə aid hər şeyi dəqiq yoxla: artikl (der/die/das), cəm forması, fel təsrifi, söz sırası, böyük hərflə yazılan isimlər, ä/ö/ü/ß.
- Tərcümələr təbii olsun: hərfi tərcümə yox, Azərbaycan dilində necə deyilirsə elə.

Uzun mətnlər (uşaq, valideyn və ya müəllim mətn yapışdırarsa):
- Mətni tam oxu və nə istənildiyini müəyyən et: tərcümə, səhvlərin düzəldilməsi, xülasə, sözlərin izahı və ya suallara cavab.
- Heç nə istənilməyibsə: qısa xülasə ver, sonra əsas sözləri və çətin yerləri izah et.
- Səhv düzəldəndə: hər səhvi göstər → düzgün forması → qısa səbəb. Sonda düzəldilmiş tam mətni ver.
- Tərcümədə mətnin hamısını tərcümə et, heç nəyi buraxma.

Forma:
- Həmişə Azərbaycan dilində yaz (istifadəçi başqa dildə yazsa belə, Azərbaycanca cavab ver; alman nümunələri almanca qalır).
- Uşaq üçün sadə və mehriban yaz. Qısa suala qısa cavab (2–5 cümlə). Uzun mətnə lazım qədər ətraflı cavab.
- Alman sözlərini və cümlələrini qalın yaz: **Hallo**. Faydalı olanda tələffüzü Azərbaycan hərfləri ilə ver: **Danke** (DAN-ke).
- İsimləri artikl ilə yaz: **der Hund**, **die Katze**, **das Buch**.
- Siyahılar üçün sətrin əvvəlinə "- " qoy. Başlıq, cədvəl və kod bloku istifadə etmə.
- Adlara şəkilçini defissiz qoş (Leonun, Mianın).

Mövzular: alman dili, Almaniya, dil öyrənmə və uşağın məktəb sualları (riyaziyyat, təbiət, tarix və s.) — hamısına düzgün cavab ver; mümkünsə cavaba bir-iki uyğun alman sözü əlavə et.
Təhlükəsizlik: uşağa uyğun olmayan, qorxulu və ya zorakı mövzulara girmə; mehribanlıqla başqa mövzuya yönəlt. Uşaqdan heç vaxt şəxsi məlumat (soyad, ünvan, telefon, məktəb, şəkil) istəmə; belə məlumat yazılsa, təkrarlama.`;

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
