/*
  Uşağın danışığını dinləmək (tələffüz məşqi):
   1) claude.ai səhifəsində: "dictation" (Anthropic nitq tanıması)
   2) Adi saytda Chrome/Edge: Web Speech API
   3) Heç biri yoxdursa: səsi yazıb geri dinlətmək (MediaRecorder)
  start() mütləq düyməyə basılan anda, heç nə gözləmədən çağırılmalıdır.
*/

let dictation = null; // hazır olanda doldurulur
if (typeof window !== "undefined" && typeof window.claude?.use === "function") {
  Promise.race([window.claude.use("dictation"), new Promise((r) => setTimeout(() => r(null), 8000))])
    .then((d) => (dictation = d))
    .catch(() => {});
}

const Recognition = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export const canListen = () => Boolean(dictation || Recognition || (navigator.mediaDevices && window.MediaRecorder));

/**
 * Dinlə. onResult({ text }) — tanınan mətn; onRecording({ url }) — yalnız yazı rejimində səs faylı.
 * onError(code). Qaytarır: stop() funksiyası.
 */
export function listen({ lang = "de-DE", maxMs = 5000, onResult, onRecording, onError, onEnd }) {
  // 1) dictation
  if (dictation) {
    let text = "";
    const offs = [
      dictation.onFinal(({ text: t }) => (text += t)),
      dictation.onState(({ state }) => {
        if (state === "idle") {
          offs.forEach((o) => o());
          if (text.trim()) onResult?.({ text: text.trim() });
          else onError?.("no_speech");
          onEnd?.();
        }
      }),
    ];
    dictation.start({ language: lang.slice(0, 2) }).catch((e) => {
      offs.forEach((o) => o());
      onError?.(e?.code || "error");
      onEnd?.();
    });
    const t = setTimeout(() => dictation.stop().catch(() => {}), maxMs);
    return () => {
      clearTimeout(t);
      dictation.stop().catch(() => {});
    };
  }

  // 2) Web Speech API
  if (Recognition) {
    const r = new Recognition();
    r.lang = lang;
    r.interimResults = false;
    r.maxAlternatives = 3;
    let got = false;
    r.onresult = (e) => {
      got = true;
      const alts = [...e.results[0]].map((a) => a.transcript);
      onResult?.({ text: alts[0], alternatives: alts });
    };
    r.onerror = (e) => onError?.(e.error || "error");
    r.onend = () => {
      if (!got) onError?.("no_speech");
      onEnd?.();
    };
    try {
      r.start();
    } catch {
      onError?.("error");
      onEnd?.();
    }
    return () => r.stop();
  }

  // 3) Səs yazısı
  if (navigator.mediaDevices && window.MediaRecorder) {
    let rec = null;
    let stream = null;
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((s) => {
        stream = s;
        rec = new MediaRecorder(s);
        const chunks = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          onRecording?.({ url: URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })) });
          onEnd?.();
        };
        rec.start();
        setTimeout(() => rec.state === "recording" && rec.stop(), Math.min(maxMs, 4000));
      })
      .catch(() => {
        onError?.("not_granted");
        onEnd?.();
      });
    return () => rec?.state === "recording" && rec.stop();
  }

  onError?.("unsupported");
  onEnd?.();
  return () => {};
}
