import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { voicesFor, speak, setVoicePref } from "@/lib/speech";
import { cn } from "@/lib/utils";

const SAMPLE = { de: "Hallo! Ich bin Leo. Wie heißt du?", az: "Salam! Mən Miayam. Sənin adın nədir?" };
const LABEL = { de: "Alman səsi", az: "Azərbaycan səsi" };
const short = (n) => n.replace(/^(Microsoft|Google)\s*/i, "").replace(/\s*-\s*.*$/, "").replace(/Online \(Natural\)/i, "✨ təbii");

// Cihazdakı səslər arasından uşağın xoşuna gələni seçmək
export default function VoicePicker() {
  const { user, setSettings } = useStore();
  const [lists, setLists] = useState({ de: [], az: [] });

  useEffect(() => {
    const load = () => setLists({ de: voicesFor("de-DE").slice(0, 6), az: voicesFor("az-AZ").slice(0, 4) });
    load();
    window.speechSynthesis?.addEventListener?.("voiceschanged", load);
    return () => window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
  }, []);

  const chosen = { de: user.settings?.voiceDe ?? null, az: user.settings?.voiceAz ?? null };
  const pick = (key, name) => {
    setSettings(key === "de" ? { voiceDe: name } : { voiceAz: name });
    setVoicePref({ [key]: name });
    speak(SAMPLE[key], key === "de" ? "de-DE" : "az-AZ");
  };

  if (!lists.de.length && !lists.az.length) return null;
  return (
    <div className="mt-8 rounded-[2rem] bg-white/95 p-6 shadow-soft">
      <h2 className="text-2xl font-bold">🔊 Səs seçimi</h2>
      <p className="mt-1 text-ink-soft">Səsə toxun, dinlə və ən xoşuna gələni seç. Ən təbii səslər Microsoft Edge brauzerində (“təbii” yazılanlar) olur.</p>
      {["de", "az"].map((key) =>
        lists[key].length ? (
          <div key={key} className="mt-5">
            <p className="mb-2 font-display text-lg font-bold">{LABEL[key]}</p>
            <div className="flex flex-wrap gap-2">
              {lists[key].map((v, i) => {
                const on = chosen[key] ? chosen[key] === v.name : i === 0;
                return (
                  <button
                    key={v.name}
                    onClick={() => pick(key, v.name)}
                    className={cn("rounded-full px-4 py-2.5 text-sm font-bold transition", on ? "bg-lilac-deep text-white shadow-pop" : "bg-cream hover:bg-lilac-soft")}
                  >
                    ▶ {short(v.name)}
                    {i === 0 && <span className={cn("ml-1.5 rounded-full px-2 py-0.5 text-[0.65rem]", on ? "bg-white/25" : "bg-sun-soft text-sun-deep")}>tövsiyə</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null
      )}
    </div>
  );
}
