import PageHeader from "@/components/PageHeader";

const STEPS = [
  ["Cizgi filmə bax", "Hər mövzu Leo və Mianın qısa cizgi filmi ilə başlayır. Leo almanca danışır, Mia Azərbaycanca izah edir."],
  ["Söhbətə qoşul", "Filmdəki dialoqu təkrarla, düzgün cavabı seç və sözləri öz səsinlə de."],
  ["Sözləri öyrən", "Söz kartlarını çevir, dinlə və yadda saxla. Səhv etdiyin sözlər təkrar üçün ayrıca toplanır."],
  ["Oyna və yarış", "Oyunlarda ulduz qazan, qarderobda avatarını bəzə, dostlarınla vaxta qarşı yarış."],
];

const PRIVACY = [
  "Qeydiyyat valideynin e-poçtu ilə aparılır. Parol şifrələnmiş şəkildə saxlanılır, onu heç kim oxuya bilmir.",
  "Uşaqdan soyad, ünvan, telefon, məktəb və ya şəkil istənilmir. Profildə yalnız uşağın seçdiyi ad və personaj olur.",
  "Saxlanılan məlumat: öyrənilən sözlər, ulduzlar, oyun nəticələri, seçilmiş geyim və fon. Bunlar hesabı başqa cihazda açmaq üçündür.",
  "Dostlar bir-birinin yalnız adını, avatarını və öyrənmə uğurlarını görür (məs. “5 söz öyrəndi”). E-poçt heç kimə göstərilmir.",
  "Leo AI-a yazılan suallar yalnız cavab almaq üçün göndərilir və saytda saxlanılmır.",
];

export default function About() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <PageHeader de="Über uns" title="LUMIO haqqında" sub="LUMIO 5–12 yaşlı Azərbaycan dilli uşaqlar üçün alman dilini (A1) oyunla öyrədən platformadır." />

      <div className="mt-6 rounded-[2rem] bg-white/95 p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl font-bold text-lilac-deep">Necə işləyir?</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="flex gap-4 rounded-3xl bg-cream p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lilac-deep font-display text-lg font-bold text-white">{i + 1}</span>
              <span>
                <span className="block font-display text-lg font-bold">{t}</span>
                <span className="mt-1 block text-ink-soft">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 rounded-[2rem] bg-white/95 p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl font-bold text-lilac-deep">Valideynlər üçün: məxfilik</h2>
        <ul className="mt-4 space-y-3">
          {PRIVACY.map((p) => (
            <li key={p} className="flex gap-3">
              <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-mint-deep" />
              <span className="text-ink">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
