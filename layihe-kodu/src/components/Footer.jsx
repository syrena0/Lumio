import { Logo } from "@/components/Navbar";
import { Wave, Star } from "@/components/Decor";

const cols = [
  { title: "Platforma", links: [["Dərslər", "/dersler"], ["Oyunlar", "/oyunlar"], ["Leodan soruş", "/soru"], ["Yarış", "/yaris"], ["Dostlar", "/dostlar"]] },
  { title: "Hesabım", links: [["Qarderob", "/qarderob"], ["Arxa plan", "/fon"], ["Personajı dəyiş", "/avatar"], ["Necə işləyir?", "/haqqimizda"]] },
  { title: "Müəllimlər", links: [["Müəllim paneli", "/admin"], ["Söz kartları", "/sozler"]] },
  { title: "Dəstək", links: [["Haqqımızda", "/haqqimizda"], ["Əlaqə", "/haqqimizda"], ["Məxfilik siyasəti", "/haqqimizda"]] },
];

export default function Footer() {
  return (
    <footer className="mt-10">
      <Wave className="text-lilac-deep" />
      <div className="bg-lilac-deep text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 pt-6 sm:px-6 md:grid-cols-6">
          <div className="md:col-span-2">
            <Logo light />
            <p className="mt-4 max-w-xs text-white/80">
              Azərbaycan dilli uşaqlar üçün interaktiv alman dili öyrənmə platforması.
            </p>
            <div className="mt-5 flex gap-1">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="w-5 animate-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />)}
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="font-display text-lg font-semibold text-sun">{c.title}</h4>
              <ul className="mt-3 space-y-2">
                {c.links.map(([label, to]) => (
                  <li key={label}>
                    <a href={`#${to}`} className="text-white/85 transition hover:text-white hover:underline">{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/15 py-5 text-center text-sm text-white/70">
          © {new Date().getFullYear()} LUMIO · Learn. Play. Explore.
        </div>
      </div>
    </footer>
  );
}
