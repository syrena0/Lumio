import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { categories, items, wearItems, WEAR_PARTS, outfitOf } from "@/data/shop";
import OutfitFigure from "@/components/OutfitFigure";
import Avatar from "@/components/Avatar";
import { Star } from "@/components/Decor";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/toast/ToastProvider";
import { useCelebrate } from "@/components/Celebration";
import { navigate } from "@/lib/router";

// Alış təsdiqi: əvvəlcə avatarda sına, sonra qərar ver
function BuySheet({ item, stars, onBuy, onClose }) {
  const { user } = useStore();
  const look = outfitOf(user.equipped, item);
  const afford = stars >= item.price;
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-3 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="buy-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm animate-pop-in rounded-[2rem] bg-white p-6 text-center shadow-soft"
      >
        <p className="text-sm font-bold text-ink-soft">Avatarında belə görünəcək:</p>
        <div className="mt-6 flex justify-center">
          {item.wear ? <OutfitFigure who={user.profile.character} colors={look.colors} watch={look.watch} height={230} /> : <Avatar size={150} preview={item} />}
        </div>
        <h2 id="buy-title" className="mt-6 text-2xl font-extrabold">{item.name}</h2>
        <p className="mx-auto mt-2 flex w-fit items-center gap-1.5 rounded-full bg-sun-soft px-4 py-1.5 font-display text-lg font-extrabold text-sun-deep">
          <Star className="w-5" /> {item.price}
        </p>
        {afford ? (
          <p className="mt-3 text-ink-soft">
            Alsan, <b>{stars - item.price}</b> ulduzun qalacaq.
          </p>
        ) : (
          <p className="mt-3 font-bold text-rose-deep">Bunun üçün daha {item.price - stars} ulduz lazımdır.</p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onClose} className="rounded-full bg-cream py-3.5 font-display font-extrabold text-ink-soft hover:bg-lilac-soft">
            İstəmirəm
          </button>
          {afford ? (
            <button onClick={onBuy} autoFocus className="rounded-full bg-lilac-deep py-3.5 font-display font-extrabold text-white shadow-pop">
              ✓ Al
            </button>
          ) : (
            <button onClick={() => navigate("/oyunlar")} className="rounded-full bg-sun py-3.5 font-display font-extrabold text-ink">
              🎮 Ulduz topla
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Wardrobe() {
  const { user, buy, toggleEquip } = useStore();
  const toast = useToast();
  const celebrate = useCelebrate();
  const who = user.profile.character;
  const parts = WEAR_PARTS.filter((w) => w.for.includes(who));
  const [section, setSection] = useState("wear"); // wear = Geyimlər, acc = Aksesuarlar
  const [cat, setCat] = useState("head");
  const [part, setPart] = useState(parts[0].part);
  const look = outfitOf(user.equipped);
  const [trying, setTrying] = useState(null); // sınanan (alınmamış) əşya

  const list =
    section === "wear"
      ? part === "watch"
        ? wearItems.filter((i) => i.slot === "watch")
        : wearItems.filter((i) => i.part === part && i.for.includes(who))
      : items.filter((i) => i.slot === cat && (!i.for || i.for.includes(who)));
  const tabs =
    section === "wear"
      ? [...parts.map((w) => ({ id: w.part, label: w.label })), { id: "watch", label: "Saat" }]
      : categories.map((c) => ({ id: c.id, label: `${c.emoji} ${c.label}` }));
  const curTab = section === "wear" ? part : cat;
  const setTab = section === "wear" ? setPart : setCat;

  const pick = (item) => {
    if (user.owned.includes(item.id)) return toggleEquip(item);
    setTrying(item);
  };

  const confirmBuy = () => {
    const item = trying;
    buy(item);
    setTrying(null);
    toast.success(`${item.name} artıq sənindir!`, { description: `−${item.price} ⭐ · avatarına taxıldı`, icon: item.emoji ?? "🎉" });
    if (item.price >= 40) celebrate();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[22rem_1fr]">
        {/* Avatar önizləmə */}
        <aside className="h-fit rounded-[2rem] bg-white p-6 text-center shadow-soft lg:sticky lg:top-24">
          <a href="#/kabinet" className="mb-3 inline-block text-sm font-bold text-ink-soft hover:text-lilac-deep">← Mənim səhifəm</a>
          <h1 className="text-3xl font-extrabold text-lilac-deep">Qarderob</h1>
          <div className="relative mt-6 flex justify-center rounded-[1.75rem] bg-gradient-to-b from-lilac-soft to-white pb-4 pt-6">
            <OutfitFigure who={who} colors={look.colors} watch={look.watch} height={320} />
            <div className="absolute bottom-3 right-3">
              <Avatar size={70} />
            </div>
          </div>
          <p className="mt-6 font-display text-2xl font-extrabold">{user.profile.name}</p>
          <p className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-full bg-sun-soft px-5 py-2 font-display text-xl font-extrabold text-sun-deep">
            <Star className="w-6" /> {user.stars} ulduz
          </p>
          <p className="mt-3 text-sm text-ink-soft">Əşyaya bas: əvvəlcə avatarında sına, sonra almaq istəyib-istəmədiyini seç.</p>
          <a href="#/oyunlar" className="mt-3 inline-block font-bold text-lilac-deep hover:underline">Daha çox ulduz topla →</a>
          <a href="#/avatar" className="mt-2 block text-sm font-bold text-ink-soft hover:underline">Personajı dəyiş (Leo / Mia)</a>
        </aside>

        {/* Mağaza */}
        <div className="min-w-0">
          <div className="mb-4 grid grid-cols-2 rounded-full bg-white p-1.5 shadow-soft">
            {[["wear", "👗 Geyimlər"], ["acc", "🎩 Aksesuarlar"]].map(([id, l]) => (
              <button key={id} onClick={() => setSection(id)} className={cn("rounded-full py-2.5 font-display text-lg font-bold transition", section === id ? "bg-lilac-deep text-white" : "text-ink-soft hover:text-ink")}>
                {l}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            {tabs.map((c) => (
              <button
                key={c.id}
                onClick={() => setTab(c.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 font-bold transition",
                  curTab === c.id ? "bg-lilac-deep text-white shadow-pop" : "bg-white text-ink hover:bg-lilac-soft"
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          {section === "wear" && (
            <p className="mt-2 rounded-2xl bg-white/80 px-4 py-2 text-sm font-semibold text-ink-soft">
              {who === "leo" ? "Leonun kofta, köynək, şalvar, saç və ayaqqabı rəngini dəyiş, saat tax." : "Mianın kofta, don, yubka, saç, bant və ayaqqabı rəngini dəyiş, saat tax."} Taxılmış rəngə yenidən bassan, orijinal rəng qayıdır.
            </p>
          )}

          {list.length === 0 ? (
            <div className="mt-6 rounded-[2rem] bg-white p-10 text-center shadow-soft">
              <div className="text-6xl">👕</div>
              <p className="mt-3 font-display text-2xl font-extrabold">Yeni paltarlar yolda!</p>
              <p className="mt-1 text-ink-soft">Leo ilə Mia üçün yeni geyimlər hazırlayırıq.</p>
            </div>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
              {list.map((item) => {
                const owned = user.owned.includes(item.id);
                const on = user.equipped[item.slot] === item.id;
                const afford = user.stars >= item.price;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => pick(item)}
                      className={cn(
                        "relative flex w-full flex-col items-center rounded-3xl bg-white p-5 shadow-soft ring-4 transition hover:-translate-y-1",
                        on ? "ring-mint-deep" : "ring-transparent"
                      )}
                      aria-label={owned ? `${item.name}: ${on ? "çıxart" : "tax"}` : `${item.name}: sına, ${item.price} ulduz`}
                    >
                      {on && <span className="absolute right-3 top-3 rounded-full bg-mint px-2 py-0.5 text-xs font-extrabold text-mint-deep">TAXILIB</span>}
                      {owned && !on && <span className="absolute right-3 top-3 rounded-full bg-lilac-soft px-2 py-0.5 text-xs font-extrabold text-lilac-deep">SƏNİNDİR</span>}
                      {item.slot === "watch" ? (
                        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cream">
                          <svg viewBox="-12 -12 24 24" className="h-14 w-14"><rect x="-3.6" y="-11" width="7.2" height="22" rx="3" fill={item.band} /><circle r="6.5" fill="#c9a227" /><circle r="5.2" fill={item.face} /><path d="M0 0V-3.4M0 0H2.6" stroke="#2d2640" strokeWidth="1" strokeLinecap="round" /></svg>
                        </span>
                      ) : (
                        <span
                          className={cn("flex h-20 w-20 items-center justify-center rounded-full text-5xl", item.wear && "ring-4 ring-white shadow-inner")}
                          style={item.css ? { background: item.css } : { background: "#fff9f1" }}
                        >
                          {item.emoji ?? ""}
                        </span>
                      )}
                      <span className="mt-3 text-center font-display text-lg font-extrabold leading-tight">{item.short ?? item.name}</span>
                      <span
                        className={cn(
                          "mt-2 flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold",
                          owned ? (on ? "bg-cream text-ink-soft" : "bg-mint-soft text-mint-deep") : afford ? "bg-sun text-ink" : "bg-cream text-ink-soft"
                        )}
                      >
                        {owned ? (
                          on ? (item.slot === "bg" || item.slot === "frame" ? "Seçilib" : "Çıxart") : "Tax"
                        ) : (
                          <>
                            <Star className="w-4 text-sun-deep" /> {item.price}
                          </>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {trying && <BuySheet item={trying} stars={user.stars} onBuy={confirmBuy} onClose={() => setTrying(null)} />}
    </section>
  );
}
