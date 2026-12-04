import { Logo } from "@/components/Navbar";
import { Wave } from "@/components/Decor";

// Yalnız işləyən səhifələr. Müəllim paneli uşaqlara göstərilmir (ünvanı: #/admin).
const cols = [
  { title: "Öyrən", links: [["Dərslər", "/dersler"], ["Qrammatika", "/qrammatika"], ["Əlifba", "/elifba"], ["Söz kartları", "/sozler"], ["Oyunlar", "/oyunlar"]] },
  { title: "Birlikdə", links: [["Yarış", "/yaris"], ["Dostlar", "/dostlar"], ["Leodan soruş", "/soru"]] },
  { title: "Hesabım", links: [["Mənim səhifəm", "/kabinet"], ["Qarderob", "/qarderob"], ["Arxa plan və səs", "/fon"], ["Haqqımızda", "/haqqimizda"]] },
];

export default function Footer() {
  return (
    <footer className="mt-10">
      <Wave className="text-lilac-deep" />
      <div className="bg-lilac-deep text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 pb-10 pt-6 sm:px-6 md:grid-cols-5">
          <div className="col-span-2">
            <Logo light />
            <p className="mt-4 max-w-xs text-white/80">
              Azərbaycan dilli uşaqlar üçün interaktiv alman dili öyrənmə platforması.
            </p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="font-display text-lg font-semibold text-sun">{c.title}</h4>
              <ul className="mt-3 space-y-2.5">
                {c.links.map(([label, to]) => (
                  <li key={label}>
                    <a href={`#${to}`} className="text-white/85 transition hover:text-white hover:underline">{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/15 px-4 py-5 pb-28 text-center text-sm text-white/70 lg:pb-5">
          © {new Date().getFullYear()} LUMIO · Learn. Play. Explore.
        </div>
      </div>
    </footer>
  );
}
