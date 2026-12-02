/*
  Arxa planlar: daxil olandan sonra uşaq profilindən seçir.
  Hər fonun öz hərəkəti (fx) və rəng palitrası var. Fon seçiləndə saytın əsas rəngi də dəyişir.
  deep → düymə və başlıq rəngi (ağ mətnlə oxunaqlı), mid → haşiyə/bəzək, soft → açıq fon.
*/

export const BG_GROUPS = [
  { id: "anim", title: "Animasiya" },
  { id: "nature", title: "Təbiət" },
  { id: "germany", title: "Almaniya" },
  { id: "pastel", title: "Pastel rənglər" },
];

const img = (id) => ({ src: `bg/${id}.webp`, thumb: `bg/thumbs/${id}.webp` });

export const BACKGROUNDS = [
  // Animasiya
  { id: "street", group: "anim", name: "Axşam küçəsi", fx: ["bokeh"], focus: "50% 60%", deep: "#2b7566", mid: "#97d9cb", soft: "#e9f7f4", ...img("street") },
  { id: "christmas", group: "anim", name: "Qış gecəsi", fx: ["snow"], focus: "50% 50%", deep: "#b01f2c", mid: "#e68992", soft: "#f9e7e8", ...img("christmas") },
  { id: "autumn", group: "anim", name: "Payız", fx: ["leaves"], focus: "50% 50%", deep: "#ad4e0d", mid: "#e6af89", soft: "#f9eee7", ...img("autumn") },
  { id: "watercolor", group: "anim", name: "Akvarel", fx: ["stars"], focus: "50% 40%", deep: "#6b5a9e", mid: "#aea4cb", soft: "#eeecf4", ...img("watercolor") },

  // Təbiət
  { id: "stars", group: "nature", name: "Ulduzlu dağ", fx: ["stars", "shooting"], focus: "50% 50%", deep: "#5b3fa3", mid: "#aa98d7", soft: "#ede9f6", ...img("stars") },
  { id: "village", group: "nature", name: "Dağ kəndi", fx: ["fireflies"], focus: "50% 55%", deep: "#3f6b2a", mid: "#add798", soft: "#edf6e9", ...img("village") },
  { id: "cherry", group: "nature", name: "Albalı çiçəyi", fx: ["petals"], focus: "50% 50%", deep: "#bd356c", mid: "#e08fb0", soft: "#f8e7ee", ...img("cherry") },
  { id: "eibsee", group: "nature", name: "Eybzee gölü", fx: ["shimmer", "birds"], focus: "50% 50%", deep: "#1b7379", mid: "#8adfe5", soft: "#e7f8f9", ...img("eibsee") },

  // Almaniya
  { id: "dresden", group: "germany", name: "Drezden", fx: ["clouds", "birds"], focus: "50% 50%", deep: "#94600f", mid: "#e6c289", soft: "#f9f2e7", ...img("dresden") },
  { id: "castle", group: "germany", name: "Noyşvanştayn qalası", fx: ["clouds", "birds"], focus: "50% 45%", deep: "#2d697c", mid: "#96c9d9", soft: "#e9f3f7", ...img("castle") },
  { id: "brandenburg", group: "germany", name: "Brandenburq qapısı", fx: ["sweep", "birds"], focus: "50% 50%", deep: "#0f6db0", mid: "#89bfe6", soft: "#e7f1f9", ...img("brandenburg") },
  { id: "hamburg", group: "germany", name: "Hamburq limanı", fx: ["lights", "shimmer"], focus: "50% 50%", deep: "#2a4f86", mid: "#92b0dd", soft: "#e8eef8", ...img("hamburg") },
  { id: "freiburg", group: "germany", name: "Frayburq", fx: ["mist"], focus: "50% 50%", deep: "#9c4b1a", mid: "#e6ac89", soft: "#f9ede7", ...img("freiburg") },
  { id: "collage", group: "germany", name: "Avropa memarlığı", fx: ["dust"], focus: "50% 50%", deep: "#8a6230", mid: "#dabb95", soft: "#f7f1e8", ...img("collage") },

  // Pastel rənglər (şəkilsiz, yumşaq qradiyent + baloncuqlar)
  { id: "p-lilac", group: "pastel", name: "Bənövşəyi", fx: ["bubbles"], deep: "#6d3fd1", mid: "#b995f4", soft: "#efe6fd", grad: "linear-gradient(160deg,#efe6fd 0%,#fde8f1 55%,#e4f2fd 100%)" },
  { id: "p-rose", group: "pastel", name: "Çəhrayı", fx: ["bubbles"], deep: "#c2386f", mid: "#f5a9c9", soft: "#fde8f1", grad: "linear-gradient(160deg,#fde8f1 0%,#fff1e6 60%,#fde8f1 100%)" },
  { id: "p-sky", group: "pastel", name: "Mavi", fx: ["bubbles"], deep: "#1f6fb8", mid: "#91c9f7", soft: "#e4f2fd", grad: "linear-gradient(160deg,#e4f2fd 0%,#eefbff 55%,#e6f6ec 100%)" },
  { id: "p-mint", group: "pastel", name: "Nanə", fx: ["bubbles"], deep: "#23804a", mid: "#a8ddbb", soft: "#e6f6ec", grad: "linear-gradient(160deg,#e6f6ec 0%,#f3fbe9 55%,#e4f2fd 100%)" },
  { id: "p-peach", group: "pastel", name: "Şaftalı", fx: ["bubbles"], deep: "#b34f1c", mid: "#f7bb93", soft: "#fdeee3", grad: "linear-gradient(160deg,#fdeee3 0%,#fff6d6 60%,#fde8f1 100%)" },
  { id: "p-lemon", group: "pastel", name: "Limon", fx: ["bubbles"], deep: "#8a6a00", mid: "#f3d670", soft: "#fff6d6", grad: "linear-gradient(160deg,#fff6d6 0%,#fffbe9 55%,#e6f6ec 100%)" },
];

export const DEFAULT_BG = "p-lilac";
export const bgById = (id) => BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS.find((b) => b.id === DEFAULT_BG);

// Hər fon üçün qısa hərəkət təsviri (seçicidə göstərilir)
export const FX_LABEL = {
  bokeh: "işıqlar", snow: "qar", leaves: "yarpaqlar", stars: "ulduzlar", shooting: "axan ulduz", fireflies: "atəşböcəkləri",
  petals: "ləçəklər", shimmer: "su parıltısı", birds: "quşlar", lights: "şəhər işıqları", clouds: "buludlar",
  sweep: "işıq zolağı", mist: "duman", dust: "toz zərrələri", bubbles: "baloncuqlar",
};
