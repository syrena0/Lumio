/*
  Təbii səs (Microsoft Azure). Saytdakı hər söz/cümlə buradan peşəkar səslə oxunur:
    almanca  → de-DE-ConradNeural (Leo)
    Azərbaycanca → az-AZ-BanuNeural (Mia)
  Bir dəfə yaradılan səs Vercel-in yaddaşında (CDN) saxlanılır, növbəti dəfə dərhal gəlir.

  Quraşdırma: Vercel → Settings → Environment Variables
    AZURE_SPEECH_KEY    = Azure "Speech service" açarı (Key 1)
    AZURE_SPEECH_REGION = məs. westeurope
  Açar yoxdursa, funksiya 503 qaytarır və sayt brauzerin öz səsinə keçir.
*/

const VOICES = {
  de: { lang: "de-DE", name: "de-DE-ConradNeural", rate: "-8%" },
  az: { lang: "az-AZ", name: "az-AZ-BanuNeural", rate: "0%" },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export default async function handler(req, res) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) return res.status(503).json({ error: "no_key" });

  const text = String(req.query.t ?? "").replace(/…/g, "").trim().slice(0, 300);
  const v = VOICES[req.query.l === "az" ? "az" : "de"];
  if (!text) return res.status(400).json({ error: "no_text" });

  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${v.lang}"><voice name="${v.name}"><prosody rate="${v.rate}">${esc(text)}</prosody></voice></speak>`;
  try {
    const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "lumio",
      },
      body: ssml,
    });
    if (!r.ok) return res.status(502).json({ error: "azure", status: r.status });
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
    return res.status(200).send(buf);
  } catch {
    return res.status(502).json({ error: "network" });
  }
}
