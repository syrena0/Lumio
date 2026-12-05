// Saytın menyu quruluşu: oxşar bölmələr bir qrupda.
// Yuxarı menyu, telefon menyusu və aşağı panel eyni siyahıdan istifadə edir.
export const NAV = [
  { to: "/", label: "Ana ekran", icon: "home" },
  {
    id: "learn",
    label: "Dərslər",
    icon: "lessons",
    items: [
      { to: "/dersler", label: "Cizgi film dərsləri", text: "Videolar, dialoq və yeni sözlər", icon: "lessons" },
      { to: "/qrammatika", label: "Qrammatika", text: "der, die, das və sadə qaydalar", icon: "grammar" },
      { to: "/elifba", label: "Əlifba", text: "A-dan Z-yə, Ä Ö Ü ß", icon: "abc" },
      { to: "/sozler", label: "Söz kartları", text: "Çevir, dinlə, yadda saxla", icon: "cards" },
    ],
  },
  {
    id: "play",
    label: "Oyunlar",
    icon: "games",
    items: [
      { to: "/oyunlar", label: "Oyunlar", text: "Sözlərlə oyna, ulduz qazan", icon: "games" },
      { to: "/yaris", label: "Yarış", text: "Vaxta qarşı yarış, rekord qır", icon: "trophy" },
      { to: "/dostlar", label: "Dostlar", text: "Dost əlavə et, birlikdə öyrən", icon: "friends" },
    ],
  },
  { to: "/soru", label: "Leo AI", icon: "chat" },
];

export const groupOf = (path) => NAV.find((n) => n.items?.some((i) => i.to === path));
export const isActive = (n, path) => (n.items ? n.items.some((i) => i.to === path) : n.to === path);

// Xətti ikonlar (24×24, stroke)
export const ICONS = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  lessons: "M4 5h16v12H4z M10 9l5 2.5-5 2.5z M8 21h8",
  grammar: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5 M9 8h7 M9 12h5",
  abc: "M3 18l4-11 4 11 M4.5 14h5 M14 7h3.5a2.5 2.5 0 0 1 0 5H14z M14 12h4a3 3 0 0 1 0 6h-4z",
  cards: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 8h6 M9 12h6",
  games: "M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6L14 15h-4l-1 .6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4z M8 11v3 M6.5 12.5h3 M16 12h.01 M18 13.5h.01",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M8 21h8 M9 17h6v4H9z",
  friends: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21a7 7 0 0 1 14 0 M16 3.5a4 4 0 0 1 0 7.5 M18 14a6 6 0 0 1 4 7",
  chat: "M4 5h16v11H9l-5 4z M8 9h8 M8 12h5",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0",
};

export function NavIcon({ name, className = "h-5 w-5" }) {
  const d = ICONS[name];
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.split(" M").map((seg, i) => <path key={i} d={(i ? "M" : "") + seg} />)}
    </svg>
  );
}
