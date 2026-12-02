import { useCallback, useEffect, useState } from "react";
import { vocabulary } from "@/data/vocabulary";

/*
  Söz bazası (repository). Bütün səhifələr sözləri buradan oxuyur.
  İndi mənbə: src/data/vocabulary.js + müəllim panelindən əlavə olunan sözlər (localStorage).
  Supabase qoşulanda yalnız fetchVocabulary / addWord / subscribe dəyişəcək.
*/

const CUSTOM_KEY = "lumio_custom_words";
const EVENT = "lumio:vocab-changed";

// Eyni söz iki dəfə sayılmasın: artikl + söz, kiçik hərflə, artıq boşluqlar və "…" olmadan
export const wordKey = (w) =>
  `${w.article ?? ""} ${w.de}`.replace(/…/g, "").replace(/\s+/g, " ").trim().toLowerCase();

// Ekranda göstərilən forma: "der Hund", "Hallo"
export const display = (w) => (w.article ? `${w.article} ${w.de}` : w.de);

const readCustom = () => {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_KEY)) ?? [];
  } catch {
    return [];
  }
};

export function dedupe(list) {
  const seen = new Map();
  for (const w of list) {
    const k = wordKey(w);
    if (k && !seen.has(k)) seen.set(k, { ...w, id: k, label: display(w) });
  }
  return [...seen.values()];
}

// Sinxron oxu (oyunlar üçün)
export const getVocabularySync = () => dedupe([...vocabulary, ...readCustom()]);

// Asinxron oxu (gələcəkdə: Supabase sorğusu)
export async function fetchVocabulary() {
  await new Promise((r) => setTimeout(r, 250));
  return getVocabularySync();
}

export function addWord(entry) {
  const clean = {
    de: entry.de.trim(),
    article: entry.article || undefined,
    az: entry.az.trim(),
    emoji: entry.emoji?.trim() || "📝",
    say: entry.say?.trim() || "",
    topic: entry.topic || "a1-1",
    ex: entry.exDe?.trim() ? { de: entry.exDe.trim(), az: entry.exAz?.trim() ?? "" } : undefined,
  };
  if (!clean.de || !clean.az) throw new Error("Alman sözü və tərcümə mütləqdir.");
  const exists = getVocabularySync().some((w) => wordKey(w) === wordKey(clean));
  if (exists) throw new Error(`“${display(clean)}” artıq bazada var.`);
  localStorage.setItem(CUSTOM_KEY, JSON.stringify([...readCustom(), clean]));
  window.dispatchEvent(new Event(EVENT));
  return clean;
}

// Söz bazası dəyişəndə xəbər ver (eyni tab: xüsusi hadisə, digər tablar: storage hadisəsi)
export function subscribe(fn) {
  const onStorage = (e) => e.key === CUSTOM_KEY && fn();
  window.addEventListener(EVENT, fn);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("storage", onStorage);
  };
}

// React hook: { words, status: "loading" | "ready" | "error", error, reload }
export function useVocabulary() {
  const [state, setState] = useState({ words: [], status: "loading", error: null });

  const load = useCallback(async (silent = false) => {
    if (!silent) setState((s) => ({ ...s, status: s.words.length ? s.status : "loading", error: null }));
    try {
      const words = await fetchVocabulary();
      setState({ words, status: "ready", error: null });
    } catch (err) {
      setState((s) => ({ ...s, status: "error", error: err?.message || "Söz bazası yüklənmədi" }));
    }
  }, []);

  useEffect(() => {
    load();
    const unsub = subscribe(() => load(true));
    // Digər mənbələr üçün ehtiyat: hər 30 saniyədən bir yenilə
    const t = setInterval(() => load(true), 30_000);
    return () => {
      unsub();
      clearInterval(t);
    };
  }, [load]);

  return { ...state, reload: () => load() };
}
