// Günün motivasiya cümləsi: yuxarıda almanca, aşağıda Azərbaycanca. Hər gün növbəti cümlə göstərilir.
export const MOTIVATION = [
  { de: "Jeden Tag ein bisschen besser!", az: "Hər gün bir az daha yaxşı!" },
  { de: "Du schaffst das!", az: "Sən bunu bacararsan!" },
  { de: "Fehler helfen beim Lernen.", az: "Səhvlər öyrənməyə kömək edir." },
  { de: "Übung macht den Meister.", az: "Məşq ustad edər." },
  { de: "Heute lerne ich etwas Neues.", az: "Bu gün yeni bir şey öyrənirəm." },
  { de: "Kleine Schritte, großer Erfolg!", az: "Kiçik addımlar, böyük uğur!" },
  { de: "Ich bin mutig und neugierig.", az: "Mən cəsur və maraqlıyam." },
  { de: "Lernen macht Spaß!", az: "Öyrənmək əyləncəlidir!" },
  { de: "Gib niemals auf!", az: "Heç vaxt təslim olma!" },
  { de: "Jedes Wort ist ein kleiner Stern.", az: "Hər söz kiçik bir ulduzdur." },
  { de: "Du bist ein Sprach-Held!", az: "Sən dil qəhrəmanısan!" },
  { de: "Langsam ist auch schnell genug.", az: "Yavaş da olsa, irəli gedirsən." },
  { de: "Heute ist ein guter Tag zum Lernen.", az: "Bu gün öyrənmək üçün gözəl gündür." },
  { de: "Ich glaube an dich!", az: "Mən sənə inanıram!" },
  { de: "Zusammen lernen wir mehr.", az: "Birlikdə daha çox öyrənirik." },
  { de: "Versuch es noch einmal!", az: "Bir daha cəhd et!" },
  { de: "Dein Gehirn wird jeden Tag stärker.", az: "Beynin hər gün daha da güclənir." },
  { de: "Neue Wörter, neue Welten!", az: "Yeni sözlər, yeni dünyalar!" },
  { de: "Sei stolz auf dich!", az: "Özünlə fəxr et!" },
  { de: "Ein Schritt nach dem anderen.", az: "Addım-addım irəli." },
  { de: "Du kannst mehr, als du denkst.", az: "Sən düşündüyündən də çoxunu bacarırsan." },
  { de: "Fragen ist klug!", az: "Sual vermək ağıllılıqdır!" },
  { de: "Heute bin ich ein Entdecker.", az: "Bu gün mən kəşfiyyatçıyam." },
  { de: "Jeder Anfang ist ein Abenteuer.", az: "Hər başlanğıc bir macəradır." },
  { de: "Wer übt, gewinnt!", az: "Məşq edən qalib gəlir!" },
  { de: "Lächle und lerne weiter!", az: "Gülümsə və öyrənməyə davam et!" },
  { de: "Deutsch ist dein neues Abenteuer.", az: "Alman dili sənin yeni macərandır." },
  { de: "Auch Sterne fangen klein an.", az: "Ulduzlar da kiçikdən başlayır." },
  { de: "Ich lerne gern!", az: "Mən öyrənməyi sevirəm!" },
  { de: "Gemeinsam sind wir stark.", az: "Birlikdə güclüyük." },
  { de: "Morgen kannst du noch mehr!", az: "Sabah daha çoxunu bacaracaqsan!" },
];

export function motivationOfDay(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor((d - start) / 86400000);
  return MOTIVATION[day % MOTIVATION.length];
}
