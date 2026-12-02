/*
  Bulud yaddaşı: sayt claude.ai səhifəsi (artifact) kimi açılanda onun verilənlər bazası (db) ilə işləyir.
  Adi saytda (Vercel, localhost) window.claude yoxdur → hər şey brauzer yaddaşında qalır (null qaytarır).

  Bazadakı yollar:
    data/users/<uid>/lumio        → bu baxanın bütün LUMIO hesabları (gizli, yalnız özü görür)
    players/<uid>                 → ümumi liderlik cədvəli üçün: ad, avatar, rekordlar (hamı oxuyur, hər kəs özününkünü yazır)
    results/<uid>                 → qəbul edilmiş dəvətlərin nəticələri (göndərən oxuyur)
*/

// Bu səhifənin claude.ai ünvanı: dəvət linkləri bura aparır
export const ARTIFACT_URL = "https://claude.ai/artifact/A3TNXhp17fSj6uNHPV1bTS";

export const inArtifact = () => {
  try {
    return typeof window !== "undefined" && typeof window.claude?.use === "function";
  } catch {
    return false;
  }
};

let cloudPromise = null;

// { db, uid } və ya null (bulud yoxdur / daxil olmayıb / icazə yoxdur)
export function getCloud() {
  if (cloudPromise) return cloudPromise;
  cloudPromise = (async () => {
    if (!inArtifact()) return null;
    const timeout = new Promise((r) => setTimeout(() => r(null), 10_000));
    const work = (async () => {
      try {
        const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
        if (!db || !user) return null;
        const uid = await user.id();
        if (!uid) return null;
        return { db, uid };
      } catch {
        return null;
      }
    })();
    return Promise.race([work, timeout]);
  })();
  return cloudPromise;
}

// Eyni sənədə eyni anda yalnız bir yazı: sıraya qoyur və yalnız son vəziyyəti yazır
export function makeWriter(ref, onStatus) {
  let busy = false;
  let pending = null;
  let last = "";
  const flush = async () => {
    if (busy || !pending) return;
    const body = pending;
    pending = null;
    const json = JSON.stringify(body);
    if (json === last) return flush();
    busy = true;
    onStatus?.("saving");
    try {
      await ref.set(body);
      last = json;
      onStatus?.("saved");
    } catch (e) {
      onStatus?.("error");
      if (e?.code === "unavailable" || e?.code === "rate_limited") pending = pending ?? body;
    } finally {
      busy = false;
      if (pending) setTimeout(flush, 400);
    }
  };
  return (body) => {
    pending = body;
    flush();
  };
}
