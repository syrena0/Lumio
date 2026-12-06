import PageHeader from "@/components/PageHeader";
import { WELCOME_STARS } from "@/lib/store";

/* ── LUMIO haqqında: necə başlamaq, necə öyrənmək, ulduzlar, yarış, dostlar ── */

const START = [
  ["Qeydiyyatdan keç", "Valideyn e-poçtu və parolla hesab aç. Hesab serverdə saxlanılır, ona görə istənilən cihazdan daxil ola bilərsən."],
  ["Personajını seç", "Leo (oğlan) və ya Mia (qız). Seçdiyin personaj sənin avatarındır: qarderobda onu geyindirib bəzəyəcəksən."],
  ["Gündəlik hədəfini qur", "Gündə neçə dəqiqə məşq edəcəyini seç. LUMIO buna uyğun hər gün neçə yeni söz öyrənəcəyini müəyyən edir."],
  ["“Bu günkü addımın”a bas", "Ana ekranda parlayan ulduz sənə bu gün nə etməli olduğunu göstərir: dərs, söz kartları və ya oyun. Sadəcə onu izlə!"],
];

const LEARN = [
  ["🎬", "Cizgi film dərsləri", "Hər mövzu Leo və Mianın qısa cizgi filmi ilə başlayır. Leo almanca danışır, Mia Azərbaycanca izah edir. Videonun yanında hər cümlənin yazısı və tərcüməsi axır: istənilən cümləyə basıb yenidən dinləyə bilərsən. Filmdən sonra dialoqa qoşulub düzgün cavabı seçirsən."],
  ["🃏", "Söz kartları", "Kartı çevir, sözü dinlə, şəklə bax. “Bilirəm” bassan söz öyrənilmişlərə düşür, “Yenidən məşq” bassan təkrar siyahısına. Səhv etdiyin sözlər Kabinetdə ayrıca toplanır ki, onları təkrar edəsən."],
  ["🔤", "Əlifba", "Alman əlifbasının bütün hərfləri, Ä Ö Ü ß və “sch”, “ei”, “ie” kimi xüsusi səslər. Hər hərfə basıb tələffüzünü eşidirsən, sonra “Hərfi tap” oyunu ilə özünü yoxlayırsan."],
  ["📘", "Qrammatika", "Artikllar (der, die, das), şəxs əvəzlikləri, “sein” feli, cəm, sual sözləri və s. Hər mövzu sadə izahla, nümunələrlə və kiçik testlə bitir."],
  ["🦁", "Leo AI", "Alman dili ilə bağlı istənilən sualı ver: sözün mənası, cümlənin tərcüməsi, qrammatika qaydası. Uzun mətni də yapışdırıb izah istəyə bilərsən."],
];

const EARN = [
  ["🎁", "Xoş gəldin hədiyyəsi", `+${WELCOME_STARS}`, "Qeydiyyatdan keçən kimi."],
  ["🎮", "Oyunlar", "10-a qədər", "Düzgün cavabların oyunun sonunda ulduza çevrilir."],
  ["💬", "Dərs dialoqu", "+3", "Cizgi filmdən sonrakı söhbəti tamamlayanda."],
  ["📘", "Qrammatika testi", "+5", "Mövzunun testini səhvsiz bitirəndə (hər mövzuya bir dəfə)."],
  ["🔤", "“Hərfi tap”", "+1 hər biri", "Əlifba oyununda hər düzgün tapılan hərf üçün."],
  ["🏆", "Yarış", "+1 hər 20 xala", "Hər yarışın sonunda xalına görə (ən azı 1)."],
  ["⚔️", "Dostu qabaqla", "+5", "Dostunun çağırışında ondan çox xal toplasan."],
];

const ARENA = [
  ["⚡", "Sürətli sözlər", "60 saniyəyə neçə söz tapa bilərsən?"],
  ["🃏", "Yaddaş kartları", "Alman sözlərini tərcüməsi ilə ən tez cütləşdir."],
  ["🔗", "Söz cütləri", "5 sözü 5 tərcüməsi ilə ən tez birləşdir."],
  ["🎤", "Düz de!", "8 sözü almanca özün de: düz tələffüz etdikcə xal qazanırsan."],
];

const PRIVACY = [
  "Qeydiyyat valideynin e-poçtu ilə aparılır. Parol şifrələnmiş şəkildə saxlanılır, onu heç kim oxuya bilmir.",
  "Uşaqdan soyad, ünvan, telefon, məktəb və ya şəkil istənilmir. Profildə yalnız uşağın seçdiyi ad və personaj olur.",
  "Saxlanılan məlumat: öyrənilən sözlər, ulduzlar, oyun nəticələri, seçilmiş geyim və fon. Bunlar hesabı başqa cihazda açmaq üçündür.",
  "Dostlar bir-birinin yalnız adını, avatarını və öyrənmə uğurlarını görür (məs. “5 söz öyrəndi”). E-poçt heç kimə göstərilmir.",
  "Leo AI-a yazılan suallar yalnız cavab almaq üçün göndərilir və saytda saxlanılmır.",
];

const PARENTS = [
  "Gündə 10–15 dəqiqə kifayətdir: hər gün az-az məşq etmək bir gündə çox oturmaqdan daha faydalıdır.",
  "Cizgi filmə uşaqla birlikdə baxın və sözləri birlikdə təkrar edin: uşaq səs çıxararaq daha tez yadda saxlayır.",
  "Kabinetdəki “təkrarlamalı” siyahısına həftədə bir dəfə baxın: çətin sözlər orada toplanır.",
  "“Düz de!” rejimi üçün mikrofona icazə verin: uşaq öz tələffüzünü yoxlaya bilir.",
];

function Card({ title, de, children, className = "" }) {
  return (
    <div className={`mt-6 rounded-[2rem] bg-white/95 p-6 shadow-soft sm:p-8 ${className}`}>
      {de && (
        <p lang="de" className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-soft">
          {de}
        </p>
      )}
      <h2 className="text-2xl font-bold text-lilac-deep">{title}</h2>
      {children}
    </div>
  );
}

const Dot = ({ tone = "bg-mint-deep" }) => <span className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${tone}`} />;

export default function About() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <PageHeader
        de="Über uns"
        title="LUMIO haqqında"
        sub="LUMIO 5–12 yaşlı Azərbaycan dilli uşaqlar üçün alman dilini (A1 səviyyəsi) oyunla öyrədən platformadır."
      />

      {/* Nədir */}
      <Card title="LUMIO nədir?" de="Was ist LUMIO?">
        <div className="mt-4 space-y-3 text-ink">
          <p>
            LUMIO-da uşaq alman dilini dərslik kimi yox, oyun kimi öyrənir. Hər şey iki dostun ətrafında qurulub:{" "}
            <b className="text-sky-deep">Leo</b> almanca danışır, <b className="text-rose-deep">Mia</b> isə hər şeyi Azərbaycan dilində izah edir.
            Uşaq onların cizgi filmlərinə baxır, sözləri dinləyib təkrar edir, oyunlarda öyrəndiklərini yoxlayır və hər uğuruna görə ulduz qazanır.
          </p>
          <p>
            Ad “Learn. Play. Explore.” sözlərindən gəlir: <b>öyrən, oyna, kəşf et</b>. Məqsəd uşağın hər gün qısa müddət, amma həvəslə məşq etməsidir.
          </p>
        </div>
      </Card>

      {/* Başlamaq */}
      <Card title="Necə başlamalı?" de="So fängst du an">
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {START.map(([t, d], i) => (
            <li key={t} className="flex gap-4 rounded-3xl bg-cream p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lilac-deep font-display text-lg font-bold text-white">{i + 1}</span>
              <span>
                <span className="block font-display text-lg font-bold">{t}</span>
                <span className="mt-1 block text-ink-soft">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </Card>

      {/* Öyrənmə */}
      <Card title="Necə öyrənirsən?" de="So lernst du">
        <p className="mt-2 text-ink-soft">Ən yaxşı yol: əvvəlcə cizgi filmə bax, sonra sözləri kartlarla öyrən, sonda oyunda yoxla.</p>
        <div className="mt-5 grid gap-3">
          {LEARN.map(([icon, t, d]) => (
            <div key={t} className="flex gap-4 rounded-3xl bg-cream p-5">
              <span className="text-3xl leading-none">{icon}</span>
              <span>
                <span className="block font-display text-lg font-bold">{t}</span>
                <span className="mt-1 block text-ink-soft">{d}</span>
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Ulduz qazanmaq */}
      <Card title="Ulduzları necə qazanırsan?" de="Sterne sammeln">
        <p className="mt-2 text-ink-soft">Ulduzların sayı həmişə yuxarıdakı sarı düymədə görünür. Oyunu bitirəndə “Təbriklər!” yazısı ilə neçə ulduz qazandığını görürsən.</p>
        <div className="mt-5 overflow-hidden rounded-3xl ring-1 ring-sun/40">
          {EARN.map(([icon, t, n, d], i) => (
            <div key={t} className={`flex items-center gap-3 px-4 py-3 sm:px-5 ${i % 2 ? "bg-white" : "bg-sun-soft/50"}`}>
              <span className="text-2xl">{icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{t}</span>
                <span className="block text-sm text-ink-soft">{d}</span>
              </span>
              <span className="shrink-0 rounded-full bg-sun px-3 py-1 text-sm font-extrabold text-ink">⭐ {n}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Ulduz nəyə yarayır */}
      <Card title="Ulduzlar nəyə yarayır?" de="Wofür sind die Sterne?">
        <ul className="mt-4 space-y-3 text-ink">
          <li className="flex gap-3"><Dot tone="bg-sun-deep" /><span><b>Qarderob:</b> ulduzlarla avatarın üçün papaq, eynək, saat, boyunbağı, ev heyvanı dostu, fon və çərçivə alırsan. Leonun öz oğlan aksesuarları, Mianın öz qız aksesuarları var. Kofta, köynək, don, şalvar və saçın rəngini də ulduzla dəyişə bilərsən. Qiymətlər 8 ulduzdan 70 ulduza qədərdir.</span></li>
          <li className="flex gap-3"><Dot tone="bg-sun-deep" /><span><b>Bir dəfə alırsan, həmişəlik səninkidir:</b> alınmış əşyanı istədiyin vaxt taxıb çıxara bilərsən.</span></li>
          <li className="flex gap-3"><Dot tone="bg-sun-deep" /><span><b>Dostların görür:</b> geyindirdiyin avatar dostlar siyahısında və liderlər cədvəlində görünür.</span></li>
          <li className="flex gap-3"><Dot tone="bg-sun-deep" /><span><b>Motivasiya:</b> nə qədər çox məşq etsən, bir o qədər çox ulduz yığırsan. Ulduz heç vaxt yanmır və itmir.</span></li>
        </ul>
      </Card>

      {/* Yarış */}
      <Card title="Yarış necə işləyir?" de="Die Arena">
        <p className="mt-2 text-ink">Yarışda vaxta qarşı oynayırsan. Dörd rejim var:</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {ARENA.map(([icon, t, d]) => (
            <div key={t} className="rounded-3xl bg-lilac-soft/60 p-4">
              <p className="font-display text-lg font-bold text-lilac-deep">{icon} {t}</p>
              <p className="mt-1 text-sm text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
        <ol className="mt-5 space-y-3 text-ink">
          <li className="flex gap-3"><b className="text-lilac-deep">1.</b><span><b>Tək oyna:</b> rejimi seç və öz rekordunu qır. Hər rejimdə ən yaxşı xalın yadda qalır.</span></li>
          <li className="flex gap-3"><b className="text-lilac-deep">2.</b><span><b>Dostunu çağır:</b> oyundan sonra “Dostunu yarışa çağır” bölməsindən linki göndər. Dostun eyni sözlərlə oynayır, kimin xalı çox olsa o qalib gəlir.</span></li>
          <li className="flex gap-3"><b className="text-lilac-deep">3.</b><span><b>Qalib gəl:</b> dostunu qabaqlasan +5 bonus ulduz qazanırsan, qələbələrin dostun kartında sayılır.</span></li>
          <li className="flex gap-3"><b className="text-lilac-deep">4.</b><span><b>Liderlər cədvəli:</b> hər rejim üzrə ən yaxşı oyunçular burada görünür. Ən azı iki oyunçu olanda podium açılır.</span></li>
        </ol>
      </Card>

      {/* Dostlar və hədəf */}
      <div className="grid gap-0 sm:grid-cols-2 sm:gap-6">
        <Card title="Dostlar" de="Freunde">
          <ul className="mt-4 space-y-3 text-ink">
            <li className="flex gap-3"><Dot /><span>“Dostlar” səhifəsində öz <b>dostluq linkin</b> var. Onu dostuna göndər: o “Qəbul et” basan kimi dost olursunuz.</span></li>
            <li className="flex gap-3"><Dot /><span>Saytdakı uşaqlara <b>dostluq istəyi</b> də göndərə bilərsən.</span></li>
            <li className="flex gap-3"><Dot /><span>Dostlarının uğurlarını görürsən: “5 söz öyrəndi”, “yarışda qalib gəldi” və s.</span></li>
          </ul>
        </Card>
        <Card title="Hədəf və seriya" de="Tagesziel">
          <ul className="mt-4 space-y-3 text-ink">
            <li className="flex gap-3"><Dot tone="bg-rose-deep" /><span><b>Kabinetdə</b> bugünkü hədəfin, öyrəndiyin sözlər və həftəlik təqvim görünür.</span></li>
            <li className="flex gap-3"><Dot tone="bg-rose-deep" /><span>🔥 hər gün məşq etsən <b>seriya</b> böyüyür; hədəfə çatdığın günlər ✓ ilə işarələnir.</span></li>
            <li className="flex gap-3"><Dot tone="bg-rose-deep" /><span><b>Nişanlar:</b> 10, 25, 50 söz və 3, 7, 14, 30 gün ardıcıl məşq üçün xüsusi təbrik alırsan.</span></li>
          </ul>
        </Card>
      </div>

      {/* Valideynlər */}
      <Card title="Valideynlər üçün məsləhət" de="Für Eltern">
        <ul className="mt-4 space-y-3">
          {PARENTS.map((p) => (
            <li key={p} className="flex gap-3"><Dot tone="bg-sky-deep" /><span className="text-ink">{p}</span></li>
          ))}
        </ul>
      </Card>

      <Card title="Valideynlər üçün: məxfilik" de="Datenschutz">
        <ul className="mt-4 space-y-3">
          {PRIVACY.map((p) => (
            <li key={p} className="flex gap-3"><Dot /><span className="text-ink">{p}</span></li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
