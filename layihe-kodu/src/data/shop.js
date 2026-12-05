// Qarderob əşyaları. slot: avatarın hansı hissəsinə taxılır.
// head = başa, face = üzə, neck = boyuna, pet = çiyində dost, bg = fon, frame = çərçivə, outfit = paltar
export const categories = [
  { id: "head", label: "Papaqlar", emoji: "👑" },
  { id: "face", label: "Eynəklər", emoji: "🕶️" },
  { id: "neck", label: "Boyun", emoji: "🧣" },
  { id: "pet", label: "Dostlar", emoji: "🐱" },
  { id: "bg", label: "Fonlar", emoji: "🌈" },
  { id: "frame", label: "Çərçivələr", emoji: "⭕" },
];

export const items = [
  // Aksesuarlar personaja görə ayrılır: Leo üçün oğlan, Mia üçün qız əşyaları (for: ["leo"] / ["mia"])
  // Leo
  { id: "head-cap", slot: "head", name: "Kepka", emoji: "🧢", price: 20, for: ["leo"] },
  { id: "head-cowboy", slot: "head", name: "Kovboy papağı", emoji: "🤠", price: 30, for: ["leo"] },
  { id: "head-tophat", slot: "head", name: "Silindr papaq", emoji: "🎩", price: 30, for: ["leo"] },
  { id: "head-grad", slot: "head", name: "Məzun papağı", emoji: "🎓", price: 50, for: ["leo"] },
  { id: "face-glasses", slot: "face", name: "Eynək", emoji: "👓", price: 15, for: ["leo"] },
  { id: "face-sun", slot: "face", name: "Gün eynəyi", emoji: "🕶️", price: 25, for: ["leo"] },
  { id: "neck-tie", slot: "neck", name: "Qalstuk", emoji: "👔", price: 20, for: ["leo"] },
  { id: "neck-medal", slot: "neck", name: "Medal", emoji: "🏅", price: 35, for: ["leo"] },
  { id: "pet-dog", slot: "pet", name: "Küçük dostu", emoji: "🐶", price: 45, for: ["leo"] },
  { id: "pet-dino", slot: "pet", name: "Dinozavr", emoji: "🦖", price: 60, for: ["leo"] },
  { id: "pet-parrot", slot: "pet", name: "Tutuquşu", emoji: "🦜", price: 55, for: ["leo"] },
  // Mia
  { id: "head-bow", slot: "head", name: "Çəhrayı bant", emoji: "🎀", price: 15, for: ["mia"] },
  { id: "head-flower", slot: "head", name: "Çiçək", emoji: "🌸", price: 15, for: ["mia"] },
  { id: "head-tulip", slot: "head", name: "Lalə sancağı", emoji: "🌷", price: 20, for: ["mia"] },
  { id: "head-crown", slot: "head", name: "Tac", emoji: "👑", price: 40, for: ["mia"] },
  { id: "face-glasses-mia", slot: "face", name: "Dəyirmi eynək", emoji: "👓", price: 15, for: ["mia"] },
  { id: "face-sun-mia", slot: "face", name: "Gün eynəyi", emoji: "🕶️", price: 25, for: ["mia"] },
  { id: "neck-pearls", slot: "neck", name: "Muncuq boyunbağı", emoji: "📿", price: 30, for: ["mia"] },
  { id: "neck-scarf", slot: "neck", name: "Şərf", emoji: "🧣", price: 20, for: ["mia"] },
  { id: "pet-cat", slot: "pet", name: "Pişik dostu", emoji: "🐱", price: 45, for: ["mia"] },
  { id: "pet-bunny", slot: "pet", name: "Dovşan", emoji: "🐰", price: 60, for: ["mia"] },
  { id: "pet-unicorn", slot: "pet", name: "Təkbuynuz", emoji: "🦄", price: 70, for: ["mia"] },

  // Paltarlar: Leo/Mianın eyni pozada fərqli geyimli şəkillərini public/characters/ qovluğuna qoyub
  // buraya əlavə edin. Məsələn:
  // { id: "outfit-winter", slot: "outfit", name: "Qış geyimi", price: 40, images: { leo: "characters/leo-winter.jpg", mia: "characters/mia-winter.jpg" } },

  { id: "bg-sky", slot: "bg", name: "Səma", css: "linear-gradient(160deg,#e4f2fd,#91c9f7)", price: 0 },
  { id: "bg-garden", slot: "bg", name: "Bağça", css: "linear-gradient(160deg,#e6f6ec,#a8ddbb)", price: 10 },
  { id: "bg-sunset", slot: "bg", name: "Qürub", css: "linear-gradient(160deg,#ffe18b,#f5a9c9)", price: 20 },
  { id: "bg-night", slot: "bg", name: "Ulduzlu gecə", css: "radial-gradient(circle at 30% 20%,#b995f4,#2d2640 75%)", price: 30 },

  { id: "frame-lilac", slot: "frame", name: "Bənövşəyi", css: "#b995f4", price: 0 },
  { id: "frame-rose", slot: "frame", name: "Çəhrayı", css: "#f5a9c9", price: 10 },
  { id: "frame-gold", slot: "frame", name: "Qızıl", css: "linear-gradient(135deg,#ffe18b,#a86b00,#ffe18b)", price: 30 },
  { id: "frame-rainbow", slot: "frame", name: "Göy qurşağı", css: "conic-gradient(#91c9f7,#a8ddbb,#ffe18b,#f5a9c9,#b995f4,#91c9f7)", price: 50 },
];

/* ── Geyimlər: personajın üstündəki paltarın rəngini dəyişir (OutfitFigure) ──
   part → maskadakı hissə. for → hansı personajda var. */
export const WEAR_PARTS = [
  { part: "kofta", label: "Kofta", for: ["leo", "mia"], price: 12, hint: { leo: "Kapüşonlu kofta", mia: "Zolaqlı kofta" } },
  { part: "koynek", label: "Köynək", for: ["leo"], price: 10, hint: { leo: "Ulduzlu köynək" } },
  { part: "don", label: "Don", for: ["mia"], price: 15, hint: { mia: "Bütün don" } },
  { part: "yubka", label: "Yubka", for: ["mia"], price: 12, hint: { mia: "Yalnız yubka hissəsi" } },
  { part: "salvar", label: "Şalvar", for: ["leo"], price: 12, hint: { leo: "Cins şalvar" } },
  { part: "sac", label: "Saç rəngi", for: ["leo", "mia"], price: 15, hair: true },
  { part: "bant", label: "Bant", for: ["mia"], price: 8, hint: { mia: "Saç bantı" } },
  { part: "ayaqqabi", label: "Ayaqqabı", for: ["leo", "mia"], price: 10 },
];

export const CLOTH_COLORS = [
  ["red", "Qırmızı", "#e23b3b"], ["orange", "Narıncı", "#f08a24"], ["yellow", "Sarı", "#f2c230"], ["green", "Yaşıl", "#2fa84f"],
  ["teal", "Firuzəyi", "#1fb5ad"], ["blue", "Mavi", "#2f6fe0"], ["purple", "Bənövşəyi", "#8a4fd8"], ["pink", "Çəhrayı", "#ef6aa8"],
  ["black", "Qara", "#2b2b33"], ["white", "Ağ", "#eeeef2"],
];
export const HAIR_COLORS = [["black", "Qara", "#1e1814"], ["brown", "Qəhvəyi", "#6b3f22"], ["blonde", "Sarışın", "#d6a64c"], ["ginger", "Mis rəngi", "#b8552a"]];

export const WATCHES = [
  { id: "watch-red", name: "Qırmızı saat", band: "#e23b3b", face: "#ffffff", price: 20 },
  { id: "watch-blue", name: "Mavi saat", band: "#2f6fe0", face: "#fff6d6", price: 20 },
  { id: "watch-gold", name: "Qızıl saat", band: "#c9a227", face: "#ffffff", price: 35 },
  { id: "watch-pink", name: "Çəhrayı saat", band: "#ef6aa8", face: "#ffffff", price: 20 },
];

export const wearItems = [
  ...WEAR_PARTS.flatMap((w) =>
    (w.hair ? HAIR_COLORS : CLOTH_COLORS).map(([cid, cname, hex]) => ({
      id: `wear-${w.part}-${cid}`, slot: `wear-${w.part}`, part: w.part, wear: true, name: `${cname} ${w.label.toLowerCase()}`, short: cname, color: hex, css: hex, price: w.price, for: w.for,
    }))
  ),
  ...WATCHES.map((w) => ({ ...w, slot: "watch", wear: true, for: ["leo", "mia"], css: w.band })),
];

// Taxılmış geyimlərdən rəng xəritəsi və saat
export function outfitOf(equipped = {}, preview = null) {
  const eq = { ...equipped, ...(preview ? { [preview.slot]: preview.id } : {}) };
  const colors = {};
  for (const w of WEAR_PARTS) {
    const it = wearById[eq[`wear-${w.part}`]];
    if (it) colors[w.part] = it.color;
  }
  const watch = wearById[eq.watch] ?? null;
  return { colors, watch: watch ? { band: watch.band, face: watch.face } : null };
}

export const wearById = Object.fromEntries(wearItems.map((i) => [i.id, i]));
export const itemById = Object.fromEntries([...items, ...wearItems].map((i) => [i.id, i]));
