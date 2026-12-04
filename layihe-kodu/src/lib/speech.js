/*
  Səsləndirmə: iki peşəkar səs.
   • Alman dili  → "Leo səsi"  (Claude tts, "rounded" səsi, language "de")
   • Azərbaycan  → "Mia səsi"  (Claude tts, "airy" səsi, language "az")
  claude.ai səhifəsindən kənarda brauzerin ən keyfiyyətli səsi seçilir
  (Microsoft "Natural", Google, Apple Siri səsləri). Azərbaycan səsi tapılmasa, türk səsi istifadə olunur.
  Videodakı səs faylları artıq istifadə olunmur (arxada quş səsi və s. var idi).
*/

export const VOICES = {
  de: { tts: "rounded", lang: "de-DE", label: "Alman səsi" },
  az: { tts: "airy", lang: "az-AZ", label: "Azərbaycan səsi" },
};

// Mətni müqayisə üçün sadələşdir: kiçik hərf, durğu işarələri və "…" olmadan
export const normText = (s) =>
  String(s)
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[.,!?¿¡…:;"“”'’()-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const clean = (t) => String(t).replace(/…/g, "").replace(/\s+/g, " ").trim();

// claude.ai səhifəsinin Claude səsi (yalnız orada var)
let ttsPromise = null;
let ttsBlocked = false;
function getTts() {
  if (ttsPromise) return ttsPromise;
  ttsPromise = (async () => {
    try {
      if (typeof window.claude?.use !== "function") return null;
      return await Promise.race([window.claude.use("tts"), new Promise((r) => setTimeout(() => r(null), 8000))]);
    } catch {
      return null;
    }
  })();
  return ttsPromise;
}
if (typeof window !== "undefined") setTimeout(getTts, 0);

// Brauzer səsləri: cihazdakı ən təbii (neyron) səsi seç.
// Sıra: Microsoft Edge "Natural" səsləri → Google → Apple Premium/Enhanced → qalanları. Robot səsləri (eSpeak) ən sonda.
const PREFER = {
  de: [/Katja.*Natural/i, /Conrad.*Natural/i, /Seraphina|Florian|Amala|Killian|Louisa|Kasper/i, /Natural|Neural/i, /Google Deutsch/i, /Anna.*(Premium|Enhanced)|Helena.*(Premium|Enhanced)|Markus.*(Premium|Enhanced)/i, /Premium|Enhanced|Siri/i, /Anna|Helena|Markus|Petra|Yannick/i, /Google/i],
  az: [/Banu.*Natural/i, /Babek.*Natural/i, /Natural|Neural/i, /Emel|Ahmet/i, /Google Türkçe/i, /Yelda.*(Premium|Enhanced)/i, /Yelda/i, /Google/i],
};
const ROBOT = /espeak|festival|pico|mbrola/i;
let preferred = { de: null, az: null }; // istifadəçinin seçdiyi səsin adı
export function setVoicePref(pref) {
  preferred = { ...preferred, ...pref };
}
export function voicesFor(lang) {
  const all = window.speechSynthesis?.getVoices?.() ?? [];
  const want = lang.slice(0, 2).toLowerCase();
  let list = all.filter((v) => v.lang?.toLowerCase().startsWith(want));
  if (!list.length && want === "az") list = all.filter((v) => v.lang?.toLowerCase().startsWith("tr"));
  const rules = PREFER[want] ?? [];
  const score = (v) => {
    if (ROBOT.test(v.name)) return -100;
    const i = rules.findIndex((re) => re.test(v.name));
    return (i === -1 ? 0 : 100 - i * 10) + (v.localService ? 0 : 1);
  };
  const sorted = list.sort((a, b) => score(b) - score(a));
  const human = sorted.filter((v) => !ROBOT.test(v.name));
  return human.length ? human : sorted; // robot səsi yalnız başqa səs yoxdursa
}
function bestVoice(lang) {
  const list = voicesFor(lang);
  const key = lang.startsWith("az") ? "az" : "de";
  return list.find((v) => v.name === preferred[key]) ?? list[0] ?? null;
}
// Səslər bəzən gec yüklənir: ilk dəfə bir az gözləyirik
let voicesReady = null;
function waitVoices() {
  if (voicesReady) return voicesReady;
  voicesReady = new Promise((resolve) => {
    const ss = window.speechSynthesis;
    if (!ss) return resolve();
    if (ss.getVoices().length) return resolve();
    const done = () => resolve();
    ss.addEventListener?.("voiceschanged", done, { once: true });
    setTimeout(done, 1200);
  });
  return voicesReady;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.getVoices();

async function browserSpeak(text, lang) {
  if (!("speechSynthesis" in window)) return false;
  await waitVoices();
  return new Promise((resolve) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = bestVoice(lang);
    u.lang = v?.lang ?? lang;
    try {
      if (v) u.voice = v;
    } catch {
      /* bəzi brauzerlər səsi dəyişməyə icazə vermir */
    }
    // Təbii temp: alman dili bir az yavaş və aydın, uşaq üçün
    const natural = v && /Natural|Neural|Premium|Enhanced|Google/i.test(v.name);
    u.rate = lang.startsWith("de") ? (natural ? 0.9 : 0.85) : 0.95;
    u.pitch = 1;
    u.onend = u.onerror = () => resolve(true);
    window.speechSynthesis.speak(u);
    setTimeout(() => resolve(true), 8000);
  });
}

// Vercel-dəki sayt: Azure təbii səsləri (/api/tts). Açar qoşulmayıbsa bir dəfə yoxlanır və brauzer səsinə keçilir.
let azureOff = false;
let current = null;
const audioCache = new Map();
async function azureSpeak(text, key) {
  if (azureOff || typeof window === "undefined" || typeof window.claude?.use === "function" || !/^https?:$/.test(location.protocol)) return false;
  try {
    const id = `${key}:${text}`;
    let url = audioCache.get(id);
    if (!url) {
      const r = await fetch(`/api/tts?l=${key}&t=${encodeURIComponent(text)}`);
      if (r.status === 503 || r.status === 404) {
        azureOff = true;
        return false;
      }
      if (!r.ok || !(r.headers.get("content-type") ?? "").includes("audio")) return false;
      url = URL.createObjectURL(await r.blob());
      audioCache.set(id, url);
    }
    current?.pause();
    const a = new Audio(url);
    current = a;
    await new Promise((resolve) => {
      a.onended = a.onerror = resolve;
      a.play().catch(resolve);
      setTimeout(resolve, 15000);
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Mətni səsləndir. lang: "de-DE" (alman) və ya "az-AZ".
 * Qaytarır: "tts" | "browser" | "none"
 */
export async function speak(text, lang = "de-DE") {
  const t = clean(text);
  if (!t) return "none";
  const key = lang.startsWith("az") ? "az" : "de";
  if (await azureSpeak(t, key)) return "azure";
  const tts = await getTts();
  if (tts && !ttsBlocked) {
    try {
      await tts.speak(t, { voice: VOICES[key].tts, language: key, rate: key === "de" ? 0.85 : 0.95 });
      return "tts";
    } catch (e) {
      // İstifadəçi səsi söndürübsə, başqa yolla oxumuruq
      if (e?.code === "not_granted") {
        ttsBlocked = true;
        return "none";
      }
      if (e?.code === "stopped") return "tts";
    }
  }
  return (await browserSpeak(t, VOICES[key].lang)) ? "browser" : "none";
}

export function stopSpeaking() {
  current?.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  getTts().then((t) => t?.stop?.().catch(() => {}));
}
