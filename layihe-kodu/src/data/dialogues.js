import { lesson1Lines } from "@/data/videoLesson1";
import { lesson2Lines } from "@/data/videoLesson2";
import { lesson3Lines } from "@/data/videoLesson3";

// Dərs dialoqları. type: "line" (personaj danışır) | "choice" (uşaq cavab seçir)
// line: text (danışılan dil), lang ("de" | "az"), tr (tərcümə), audio (səs faylı).
// {name} → uşağın adı ilə əvəz olunur.
const L = Object.fromEntries(lesson1Lines.map((l) => [l.id, { type: "line", ...l, seq: Number(l.id) }]));
const M = Object.fromEntries(lesson2Lines.map((l) => [l.id, { type: "line", ...l, seq: Number(l.id) }]));
const Z = Object.fromEntries(lesson3Lines.map((l) => [l.id, { type: "line", ...l, seq: Number(l.id) }]));

export const dialogues = {
  "a1-1": {
    id: "a1-1",
    title: "Leo və Mia tanış olur",
    steps: [
      L["01"], L["02"], L["03"], L["04"], L["05"], L["06"], L["07"], L["08"],
      {
        seq: 101,
        type: "choice",
        word: "Ich heiße …",
        prompt: "İndi Leo sənin adını soruşur. Almanca nə cavab verəcəksən?",
        options: [
          { de: "Ich heiße {name}.", az: "Mənim adım {name}.", correct: true },
          { de: "Freut mich!", az: "Tanış olduğuma şadam!", correct: false, hint: "Bunu tanış olandan sonra deyirlər 🙂" },
          { de: "Wie geht's dir?", az: "Necəsən?", correct: false, hint: "Bu, “Necəsən?” deməkdir 😉" },
        ],
      },
      L["09"], L["10"], L["11"], L["12"],
      {
        seq: 102,
        type: "choice",
        word: "Wie alt bist du?",
        prompt: "Leo “Wie alt bist du?” dedi. Bu nə deməkdir?",
        options: [
          { de: "Sənin adın nədir?", az: "", correct: false, hint: "Ad soruşanda “Wie heißt du?” deyirlər" },
          { de: "Sənin neçə yaşın var?", az: "", correct: true },
          { de: "Necəsən?", az: "", correct: false, hint: "“Necəsən?” almanca “Wie geht's dir?”-dir" },
        ],
      },
      L["13"], L["14"], L["15"], L["16"], L["17"], L["18"],
      {
        seq: 103,
        type: "choice",
        word: "Ja, wir sehen uns morgen!",
        prompt: "Sağollaşanda Leo nə dedi?",
        options: [
          { de: "Wie alt bist du?", az: "Sənin neçə yaşın var?", correct: false, hint: "Bu, yaş soruşmaq üçündür" },
          { de: "Hallo!", az: "Salam!", correct: false, hint: "Bunu görüşəndə deyirlər 👋" },
          { de: "Ja, wir sehen uns morgen!", az: "Bəli, sabah görüşərik!", correct: true },
        ],
      },
    ],
  },
  "a1-morgen": {
    id: "a1-morgen",
    title: "Guten Morgen, Kinder!",
    steps: [
      M["01"], M["02"], M["03"], M["04"], M["05"], M["06"],
      {
        seq: 201,
        type: "choice",
        word: "Das ist mein Zimmer!",
        prompt: "Leo öz otağını göstərir. Almanca necə deyir?",
        options: [
          { de: "Das ist mein Bett!", az: "Bu mənim çarpayımdır!", correct: false, hint: "“Bett” çarpayıdır 🛏️" },
          { de: "Das ist mein Zimmer!", az: "Bu mənim otağımdır!", correct: true },
          { de: "Das ist meine Mama!", az: "Bu mənim anamdır!", correct: false, hint: "“Mama” anadır 👩" },
        ],
      },
      M["07"], M["08"], M["09"], M["10"], M["11"], M["12"], M["13"], M["14"],
      {
        seq: 202,
        type: "choice",
        word: "Ich habe Hunger!",
        prompt: "Sən acmısan. Almanca nə deyəcəksən?",
        options: [
          { de: "Ich bin satt!", az: "Mən doydum!", correct: false, hint: "Bunu yeməkdən sonra deyirlər 😊" },
          { de: "Ich habe Hunger!", az: "Mən acmışam!", correct: true },
          { de: "Guten Morgen!", az: "Sabahın xeyir!", correct: false, hint: "Bu səhər salamıdır 🌅" },
        ],
      },
      M["15"], M["16"], M["17"], M["18"], M["19"], M["20"],
      {
        seq: 203,
        type: "choice",
        word: "Guten Appetit!",
        prompt: "Süfrə hazırdır. Ailənə almanca “Nuş olsun!” de:",
        options: [
          { de: "Guten Appetit!", az: "Nuş olsun!", correct: true },
          { de: "Ich trinke Milch!", az: "Mən süd içirəm!", correct: false, hint: "“Milch” süddür 🥛" },
          { de: "Bis bald!", az: "Görüşənədək!", correct: false, hint: "Bunu sağollaşanda deyirlər 👋" },
        ],
      },
      M["21"], M["22"],
    ],
  },
  "a1-3": {
    id: "a1-3",
    title: "Farben und Zahlen",
    steps: [
      Z["01"], Z["02"], Z["03"], Z["04"], Z["05"], Z["06"],
      {
        seq: 301,
        type: "choice",
        word: "drei",
        prompt: "Leo üç top tapdı. Almanca “üç” necədir?",
        options: [
          { de: "zwei", az: "iki", correct: false, hint: "“zwei” ikidir ✌️" },
          { de: "drei", az: "üç", correct: true },
          { de: "vier", az: "dörd", correct: false, hint: "“vier” dörddür" },
        ],
      },
      Z["07"], Z["08"], Z["09"], Z["10"], Z["11"], Z["12"],
      {
        seq: 302,
        type: "choice",
        word: "rot",
        prompt: "Çiyələklər hansı rəngdədir? Almanca seç:",
        options: [
          { de: "rot", az: "qırmızı", correct: true },
          { de: "blau", az: "mavi", correct: false, hint: "“blau” mavidir 🔵" },
          { de: "gelb", az: "sarı", correct: false, hint: "“gelb” sarıdır 🟡" },
        ],
      },
      Z["13"], Z["14"], Z["15"], Z["16"],
      {
        seq: 303,
        type: "choice",
        word: "zehn",
        prompt: "On rəngarəng konfet. Almanca “on” necədir?",
        options: [
          { de: "zehn", az: "on", correct: true },
          { de: "elf", az: "on bir", correct: false, hint: "“elf” on birdir" },
          { de: "zwanzig", az: "iyirmi", correct: false, hint: "“zwanzig” iyirmidir" },
        ],
      },
      Z["37"], Z["38"], Z["39"], Z["40"],
    ],
  },
};
