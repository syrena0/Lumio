// LUMIO söz bazası (A1). Hər söz: alman dili, artikl (isimlər üçün), tərcümə, tələffüz, nümunə cümlə.
// topic: src/data/topics.js-dəki mövzu id-si.
// Tələffüz Azərbaycan hərfləri ilə yazılıb, böyük hərflər vurğulu hecanı göstərir.
// Yeni söz: bura əlavə edin və ya saytdakı "Müəllim paneli"ndən (#/admin) əlavə edin.

export const vocabulary = [
  // A1.1 Salamlaşma
  { de: "Hallo", az: "Salam", emoji: "👋", say: "HA-lo", topic: "a1-1", ex: { de: "Hallo, Mia!", az: "Salam, Mia!" } },
  { de: "Tschüss", az: "Hələlik", emoji: "🙋", say: "çüs", topic: "a1-1", ex: { de: "Tschüss, bis morgen!", az: "Hələlik, sabaha qədər!" } },
  { de: "Guten Morgen", az: "Sabahın xeyir", emoji: "🌅", say: "QU-ten MOR-qen", topic: "a1-1", ex: { de: "Guten Morgen, Mama!", az: "Sabahın xeyir, ana!" } },
  { de: "Guten Tag", az: "Günortanız xeyir", emoji: "☀️", say: "QU-ten taak", topic: "a1-1", ex: { de: "Guten Tag, Frau Weber!", az: "Günortanız xeyir, Veber xanım!" } },
  { de: "Guten Abend", az: "Axşamın xeyir", emoji: "🌇", say: "QU-ten A-bent", topic: "a1-1", ex: { de: "Guten Abend, Papa!", az: "Axşamın xeyir, ata!" } },
  { de: "Gute Nacht", az: "Gecən xeyrə qalsın", emoji: "🌙", say: "QU-te naxt", topic: "a1-1", ex: { de: "Gute Nacht, Leo!", az: "Gecən xeyrə qalsın, Leo!" } },
  { de: "Danke", az: "Təşəkkür edirəm", emoji: "🙏", say: "DAN-ke", topic: "a1-1", ex: { de: "Danke, Mia!", az: "Təşəkkür edirəm, Mia!" } },
  { de: "Bitte", az: "Zəhmət olmasa / Buyur", emoji: "😊", say: "Bİ-te", topic: "a1-1", ex: { de: "Einen Apfel, bitte.", az: "Bir alma, zəhmət olmasa." } },
  // 1-ci videodakı ifadələr (Leo ilə Mia-nın öz səsləri ilə)
  { de: "Wie geht's dir?", az: "Necəsən?", emoji: "🙂", say: "vi GEYTS dir", topic: "a1-1", ex: { de: "Hallo, Mia! Wie geht's dir?", az: "Salam, Mia! Necəsən?" } },
  { de: "Mir geht's auch gut!", az: "Mən də yaxşıyam!", emoji: "😊", say: "mir GEYTS aux qut", topic: "a1-1", ex: { de: "Danke, mir geht's auch gut!", az: "Təşəkkür edirəm, mən də yaxşıyam!" } },
  { de: "Wie alt bist du?", az: "Sənin neçə yaşın var?", emoji: "🎂", say: "vi ALT bist du", topic: "a1-1", ex: { de: "Ich bin 7. Wie alt bist du?", az: "Mənim 7 yaşım var. Bəs sənin?" } },
  { de: "Ich bin 8 Jahre alt.", az: "Mənim 8 yaşım var.", emoji: "8️⃣", say: "ix bin axt YA-re alt", topic: "a1-1", ex: { de: "Ich bin 8 Jahre alt.", az: "Mənim 8 yaşım var." } },
  { de: "Freut mich!", az: "Tanış olduğuma şadam!", emoji: "🤝", say: "FROYT mix", topic: "a1-1", ex: { de: "Ich heiße Leo. Freut mich!", az: "Mənim adım Leodur. Tanış olduğuma şadam!" } },
  { de: "Ja, wir sehen uns morgen!", az: "Bəli, sabah görüşərik!", emoji: "📅", say: "ya, vir ZE-en uns MOR-qen", topic: "a1-1", ex: { de: "Tschüss, Mia! Ja, wir sehen uns morgen!", az: "Hələlik, Mia! Bəli, sabah görüşərik!" } },
  { de: "Wie heißt du?", az: "Sənin adın nədir?", emoji: "❓", say: "vi HAYST du", topic: "a1-1", ex: { de: "Hallo! Wie heißt du?", az: "Salam! Sənin adın nədir?" } },
  { de: "Ich heiße …", az: "Mənim adım …", emoji: "🧒", say: "ix HAY-se", topic: "a1-1", ex: { de: "Ich heiße Leo.", az: "Mənim adım Leodur." } },

  // A1.2 Səhər və ailə (2-ci video: "Guten Morgen, Kinder!")
  { de: "Guten Morgen, Kinder!", az: "Sabahınız xeyir, uşaqlar!", emoji: "🌅", say: "QU-ten MOR-qen, KİN-der", topic: "a1-morgen", ex: { de: "Guten Morgen, Kinder! Wie geht's?", az: "Sabahınız xeyir, uşaqlar! Necəsiniz?" } },
  { de: "Das ist mein …", az: "Bu mənim …", emoji: "👉", say: "das ist mayn", topic: "a1-morgen", ex: { de: "Das ist mein Zimmer!", az: "Bu mənim otağımdır!" } },
  { de: "Ich mache mein Bett.", az: "Mən çarpayımı yığıram.", emoji: "🛌", say: "ix MA-xe mayn bet", topic: "a1-morgen", ex: { de: "Jeden Morgen mache ich mein Bett.", az: "Hər səhər çarpayımı yığıram." } },
  { de: "Mama", article: "die", az: "ana", emoji: "👩", say: "MA-ma", topic: "a1-morgen", ex: { de: "Das ist meine Mama!", az: "Bu mənim anamdır!" } },
  { de: "Papa", article: "der", az: "ata", emoji: "👨", say: "PA-pa", topic: "a1-morgen", ex: { de: "Das ist mein Papa!", az: "Bu mənim atamdır!" } },
  { de: "Ich habe Hunger!", az: "Mən acmışam!", emoji: "😋", say: "ix HA-be HUN-ger", topic: "a1-morgen", ex: { de: "Mama, ich habe Hunger!", az: "Ana, mən acmışam!" } },
  { de: "Ich trinke Milch.", az: "Mən süd içirəm.", emoji: "🥛", say: "ix TRİN-ke milx", topic: "a1-morgen", ex: { de: "Zum Frühstück trinke ich Milch.", az: "Səhər yeməyində süd içirəm." } },
  { de: "Guten Appetit!", az: "Nuş olsun!", emoji: "🍽️", say: "QU-ten a-pe-TİT", topic: "a1-morgen", ex: { de: "Guten Appetit, Papa!", az: "Nuş olsun, ata!" } },
  { de: "Ich bin satt.", az: "Mən doydum.", emoji: "😊", say: "ix bin zat", topic: "a1-morgen", ex: { de: "Danke, Mama! Ich bin satt.", az: "Sağ ol, ana! Mən doydum." } },
  { de: "Bis bald!", az: "Görüşənədək!", emoji: "👋", say: "bis BALT", topic: "a1-morgen", ex: { de: "Tschüss, Kinder! Bis bald!", az: "Sağ olun, uşaqlar! Görüşənədək!" } },

  // A1.3 Rəqəmlər və rənglər (3-cü dərs videosu: "Farben und Zahlen")
  { de: "eins", az: "bir", emoji: "1️⃣", say: "ayns", topic: "a1-3", ex: { de: "Eins, zwei, drei – los!", az: "Bir, iki, üç – başla!" } },
  { de: "zwei", az: "iki", emoji: "2️⃣", say: "tsvay", topic: "a1-3", ex: { de: "Zwei gelbe Bananen!", az: "İki sarı banan!" } },
  { de: "drei", az: "üç", emoji: "3️⃣", say: "dray", topic: "a1-3", ex: { de: "Drei blaue Bälle!", az: "Üç mavi top!" } },
  { de: "vier", az: "dörd", emoji: "4️⃣", say: "fir", topic: "a1-3", ex: { de: "Vier grüne Blumen!", az: "Dörd yaşıl çiçək!" } },
  { de: "fünf", az: "beş", emoji: "5️⃣", say: "fünf", topic: "a1-3", ex: { de: "Fünf orange Luftballons!", az: "Beş narıncı şar!" } },
  { de: "sechs", az: "altı", emoji: "6️⃣", say: "zeks", topic: "a1-3", ex: { de: "Sechs rote Erdbeeren!", az: "Altı qırmızı çiyələk!" } },
  { de: "sieben", az: "yeddi", emoji: "7️⃣", say: "Zİ-ben", topic: "a1-3", ex: { de: "Sieben gelbe Sterne!", az: "Yeddi sarı ulduz!" } },
  { de: "acht", az: "səkkiz", emoji: "8️⃣", say: "axt", topic: "a1-3", ex: { de: "Acht blaue Schmetterlinge!", az: "Səkkiz mavi kəpənək!" } },
  { de: "neun", az: "doqquz", emoji: "9️⃣", say: "noyn", topic: "a1-3", ex: { de: "Neun grüne Blätter!", az: "Doqquz yaşıl yarpaq!" } },
  { de: "zehn", az: "on", emoji: "🔟", say: "tseyn", topic: "a1-3", ex: { de: "Zehn bunte Bonbons!", az: "On rəngarəng konfet!" } },
  { de: "elf", az: "on bir", emoji: "1️⃣1️⃣", say: "elf", topic: "a1-3", ex: { de: "Elf rote Kirschen!", az: "On bir qırmızı gilas!" } },
  { de: "zwölf", az: "on iki", emoji: "1️⃣2️⃣", say: "tsvölf", topic: "a1-3", ex: { de: "Zwölf bunte Blumen!", az: "On iki rəngarəng çiçək!" } },
  { de: "dreizehn", az: "on üç", emoji: "1️⃣3️⃣", say: "DRAY-tseyn", topic: "a1-3", ex: { de: "Dreizehn Marienkäfer!", az: "On üç parabüzən!" } },
  { de: "vierzehn", az: "on dörd", emoji: "1️⃣4️⃣", say: "FİR-tseyn", topic: "a1-3", ex: { de: "Vierzehn violette Weintrauben!", az: "On dörd bənövşəyi üzüm!" } },
  { de: "fünfzehn", az: "on beş", emoji: "1️⃣5️⃣", say: "FÜNF-tseyn", topic: "a1-3", ex: { de: "Fünfzehn Muscheln!", az: "On beş balıqqulağı!" } },
  { de: "sechzehn", az: "on altı", emoji: "1️⃣6️⃣", say: "ZEX-tseyn", topic: "a1-3", ex: { de: "Sechzehn Orangen!", az: "On altı portağal!" } },
  { de: "siebzehn", az: "on yeddi", emoji: "1️⃣7️⃣", say: "ZİP-tseyn", topic: "a1-3", ex: { de: "Siebzehn Tulpen!", az: "On yeddi lalə!" } },
  { de: "achtzehn", az: "on səkkiz", emoji: "1️⃣8️⃣", say: "AXT-tseyn", topic: "a1-3", ex: { de: "Achtzehn bunte Fische!", az: "On səkkiz rəngarəng balıq!" } },
  { de: "neunzehn", az: "on doqquz", emoji: "1️⃣9️⃣", say: "NOYN-tseyn", topic: "a1-3", ex: { de: "Neunzehn rote Äpfel!", az: "On doqquz qırmızı alma!" } },
  { de: "zwanzig", az: "iyirmi", emoji: "2️⃣0️⃣", say: "TSVAN-tsix", topic: "a1-3", ex: { de: "Zwanzig bunte Luftballons!", az: "İyirmi rəngarəng şar!" } },
  { de: "rot", az: "qırmızı", emoji: "🔴", say: "rot", topic: "a1-3", ex: { de: "Der Apfel ist rot.", az: "Alma qırmızıdır." } },
  { de: "blau", az: "mavi", emoji: "🔵", say: "blau", topic: "a1-3", ex: { de: "Der Himmel ist blau.", az: "Səma mavidir." } },
  { de: "gelb", az: "sarı", emoji: "🟡", say: "qelp", topic: "a1-3", ex: { de: "Die Sonne ist gelb.", az: "Günəş sarıdır." } },
  { de: "grün", az: "yaşıl", emoji: "🟢", say: "qrün", topic: "a1-3", ex: { de: "Das Gras ist grün.", az: "Ot yaşıldır." } },
  { de: "orange", az: "narıncı", emoji: "🟠", say: "o-RANJ", topic: "a1-3", ex: { de: "Fünf orange Luftballons!", az: "Beş narıncı şar!" } },
  { de: "violett", az: "bənövşəyi", emoji: "🟣", say: "vi-o-LET", topic: "a1-3", ex: { de: "Die Trauben sind violett.", az: "Üzümlər bənövşəyidir." } },
  { de: "bunt", az: "rəngarəng", emoji: "🌈", say: "bunt", topic: "a1-3", ex: { de: "Zwanzig bunte Luftballons!", az: "İyirmi rəngarəng şar!" } },

  // A1.5 Ailəm
  { de: "Mutter", article: "die", az: "ana", emoji: "👩", say: "MU-ter", topic: "a1-4", ex: { de: "Das ist meine Mutter.", az: "Bu mənim anamdır." } },
  { de: "Vater", article: "der", az: "ata", emoji: "👨", say: "FA-ter", topic: "a1-4", ex: { de: "Mein Vater ist groß.", az: "Mənim atam hündürdür." } },
  { de: "Bruder", article: "der", az: "qardaş", emoji: "👦", say: "BRU-der", topic: "a1-4", ex: { de: "Mein Bruder spielt Fußball.", az: "Qardaşım futbol oynayır." } },
  { de: "Schwester", article: "die", az: "bacı", emoji: "👧", say: "ŞVES-ter", topic: "a1-4", ex: { de: "Meine Schwester heißt Lara.", az: "Bacımın adı Laradır." } },

  // A1.6 Heyvanlar
  { de: "Hund", article: "der", az: "it", emoji: "🐶", say: "hunt", topic: "a1-6", ex: { de: "Der Hund spielt.", az: "İt oynayır." } },
  { de: "Katze", article: "die", az: "pişik", emoji: "🐱", say: "KA-tse", topic: "a1-6", ex: { de: "Die Katze schläft.", az: "Pişik yatır." } },
  { de: "Vogel", article: "der", az: "quş", emoji: "🐦", say: "FO-qel", topic: "a1-6", ex: { de: "Der Vogel singt.", az: "Quş oxuyur." } },

  // A1.7 Məktəb
  { de: "Buch", article: "das", az: "kitab", emoji: "📘", say: "bux", topic: "a1-7", ex: { de: "Das Buch ist neu.", az: "Kitab yenidir." } },
  { de: "Stift", article: "der", az: "qələm", emoji: "✏️", say: "ştift", topic: "a1-7", ex: { de: "Hier ist mein Stift.", az: "Budur mənim qələmim." } },
  { de: "Schule", article: "die", az: "məktəb", emoji: "🏫", say: "ŞU-le", topic: "a1-7", ex: { de: "Ich gehe in die Schule.", az: "Mən məktəbə gedirəm." } },

  // A1.8 Yeməklər
  { de: "Apfel", article: "der", az: "alma", emoji: "🍎", say: "AP-fel", topic: "a1-8", ex: { de: "Ich esse einen Apfel.", az: "Mən alma yeyirəm." } },
  { de: "Brot", article: "das", az: "çörək", emoji: "🍞", say: "brot", topic: "a1-8", ex: { de: "Das Brot ist lecker.", az: "Çörək dadlıdır." } },
  { de: "Wasser", article: "das", az: "su", emoji: "💧", say: "VA-ser", topic: "a1-8", ex: { de: "Ich trinke Wasser.", az: "Mən su içirəm." } },
  { de: "Milch", article: "die", az: "süd", emoji: "🥛", say: "milx", topic: "a1-morgen", ex: { de: "Die Milch ist kalt.", az: "Süd soyuqdur." } },

  // A1.9 Evim
  { de: "Haus", article: "das", az: "ev", emoji: "🏠", say: "haus", topic: "a1-9", ex: { de: "Das ist mein Haus.", az: "Bu mənim evimdir." } },
  { de: "Küche", article: "die", az: "mətbəx", emoji: "🍳", say: "KÜ-xe", topic: "a1-9", ex: { de: "Mama ist in der Küche.", az: "Ana mətbəxdədir." } },
  { de: "Bett", article: "das", az: "çarpayı", emoji: "🛏️", say: "bet", topic: "a1-morgen", ex: { de: "Das Bett ist weich.", az: "Çarpayı yumşaqdır." } },
  { de: "Zimmer", article: "das", az: "otaq", emoji: "🚪", say: "TSİ-mer", topic: "a1-morgen", ex: { de: "Mein Zimmer ist klein.", az: "Mənim otağım kiçikdir." } },

  // A1.10 Gündəlik həyat
  { de: "spielen", az: "oynamaq", emoji: "⚽", say: "ŞPİ-len", topic: "a1-10", ex: { de: "Wir spielen zusammen.", az: "Biz birlikdə oynayırıq." } },
  { de: "lernen", az: "öyrənmək", emoji: "📚", say: "LER-nen", topic: "a1-10", ex: { de: "Ich lerne Deutsch.", az: "Mən alman dili öyrənirəm." } },
  { de: "essen", az: "yemək", emoji: "🍽️", say: "E-sen", topic: "a1-10", ex: { de: "Wir essen Brot.", az: "Biz çörək yeyirik." } },
];
