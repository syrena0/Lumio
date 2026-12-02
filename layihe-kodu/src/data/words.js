// Oyunların istifadə etdiyi söz siyahısı: söz bazasından (src/data/vocabulary.js + müəllim paneli) gəlir.
// "de" sahəsi ekran formasıdır (məs. "der Hund") və statistikada açar kimi istifadə olunur.
import { getVocabularySync } from "@/lib/vocab";

export const words = getVocabularySync().map((w) => ({ ...w, de: w.label, base: w.de }));
