// 1-ci dərs videosu: "Leo & Mia | Alman–Azərbaycan 3D Dialoq #1"
// Mia Azərbaycan dilində, Leo alman dilində danışır.
// start/end: videoda cümlənin göründüyü an (saniyə). audio: videodan kəsilmiş səs.
export const lesson1Lines = [
  { id: "01", speaker: "mia", lang: "az", text: "Salam!", tr: "Hallo!", start: 43.0, end: 46.2 },
  { id: "02", speaker: "leo", lang: "de", text: "Hallo!", tr: "Salam!", start: 46.2, end: 47.8 },
  { id: "03", speaker: "mia", lang: "az", text: "Necəsən?", tr: "Wie geht's dir?", start: 47.8, end: 50.9 },
  { id: "04", speaker: "leo", lang: "de", text: "Wie geht's dir?", tr: "Necəsən?", start: 50.9, end: 53.2 },
  { id: "05", speaker: "mia", lang: "az", text: "Mən də yaxşıyam!", tr: "Mir geht's auch gut!", start: 53.2, end: 56.9 },
  { id: "06", speaker: "leo", lang: "de", text: "Mir geht's auch gut!", tr: "Mən də yaxşıyam!", start: 56.9, end: 60.8 },
  { id: "07", speaker: "mia", lang: "az", text: "Sənin adın nədir?", tr: "Wie heißt du?", start: 60.8, end: 64.9 },
  { id: "08", speaker: "leo", lang: "de", text: "Wie heißt du?", tr: "Sənin adın nədir?", start: 64.9, end: 67.6 },
  { id: "09", speaker: "mia", lang: "az", text: "Mənim adım Miadır.", tr: "Ich heiße Mia.", start: 67.6, end: 70.2 },
  { id: "10", speaker: "leo", lang: "de", text: "Ich heiße Leo!", tr: "Mənim adım Leodur!", start: 70.2, end: 72.8 },
  { id: "11", speaker: "mia", lang: "az", text: "Bəs sənin neçə yaşın var?", tr: "Und wie alt bist du?", start: 72.8, end: 76.8 },
  { id: "12", speaker: "leo", lang: "de", text: "Wie alt bist du?", tr: "Sənin neçə yaşın var?", start: 76.8, end: 79.6 },
  { id: "13", speaker: "mia", lang: "az", text: "Mənim 7 yaşım var.", tr: "Ich bin 7 Jahre alt.", start: 79.6, end: 82.9 },
  { id: "14", speaker: "leo", lang: "de", text: "Ich bin 8 Jahre alt.", tr: "Mənim 8 yaşım var.", start: 82.9, end: 85.6 },
  { id: "15", speaker: "mia", lang: "az", text: "Tanış olduğuma şadam!", tr: "Freut mich!", start: 85.6, end: 88.7 },
  { id: "16", speaker: "leo", lang: "de", text: "Freut mich!", tr: "Tanış olduğuma şadam!", start: 88.7, end: 90.6 },
  { id: "17", speaker: "mia", lang: "az", text: "Sabah yenə burda görüşərik!", tr: "Wir sehen uns morgen wieder hier!", start: 90.6, end: 93.9 },
  { id: "18", speaker: "leo", lang: "de", text: "Ja, wir sehen uns morgen!", tr: "Bəli, sabah görüşərik!", start: 93.9, end: 96.8 },
].map((l) => ({ ...l, audio: `audio/l1-${l.id}.mp3` }));
