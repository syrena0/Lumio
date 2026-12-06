// Cizgi film dərsləri. Video hazır olanda status: "ready" edin.
// youtube: YouTube video ID-si (linkdəki youtu.be/ sonrakı hissə). Yoxdursa video: "videos/....mp4" faylı oynayır.
// status: "ready" (baxmaq olar) · "soon" (hazırlanır) · "locked" (əvvəlki mövzu bitməlidir)
export const lessons = [
  { id: "l1", topic: "Salamlaşma", tag: "rose", topicId: "a1-1", title: "Leo və Mia tanış olur", status: "ready", thumb: "images/lesson-1.jpg", video: "videos/lesson-1.mp4", youtube: "UiijRdhfQgQ", lines: "lesson1" },
  { id: "l2", topic: "Səhər və ailə", topicId: "a1-morgen", tag: "sun", title: "Guten Morgen, Kinder!", status: "ready", thumb: "images/lesson-2.jpg", video: "videos/lesson-2.mp4", youtube: "xwAc0urPwc4", lines: "lesson2" },
  { id: "l3", topic: "Rəqəmlər və rənglər", topicId: "a1-3", tag: "lilac", title: "Farben und Zahlen", status: "ready", thumb: "images/lesson-3.jpg", video: "videos/lesson-3.mp4", youtube: "7AFbFXZUBH4", lines: "lesson3" },
  { id: "l4", topic: "Mən kiməm?", tag: "sky", title: "Wie heißt du?", status: "locked", emoji: "🙋" },
  { id: "l5", topic: "Ailəm", tag: "mint", title: "Das ist meine Familie", status: "locked", emoji: "👨‍👩‍👧" },
];

export const games = [
  { id: "g1", title: "Sözü tap", text: "Şəkildəkinin almancasını tap", emoji: "🐱", tone: "from-sky-soft to-sky" },
  { id: "g2", title: "Yaddaş kartları", text: "Sözü tərcüməsi ilə cütləşdir", emoji: "🃏", tone: "from-rose-soft to-rose" },
  { id: "g3", title: "Dinlə və seç", text: "Eşitdiyin sözün şəklini tap", emoji: "🎧", tone: "from-lilac-soft to-lilac" },
  { id: "g4", title: "Cümləni tamamla", text: "Boş yerə düzgün sözü qoy", emoji: "✏️", tone: "from-sun-soft to-sun" },
  { id: "g5", title: "Emoji uyğunlaşdırma", text: "Emojini alman sözü ilə birləşdir", emoji: "🧩", tone: "from-mint-soft to-mint" },
];
