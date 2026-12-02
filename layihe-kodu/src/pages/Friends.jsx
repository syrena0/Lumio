import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useCloud } from "@/components/CloudSync";
import { makeFriendLink, peekFriendCode, readFriendCode, clearFriendCode, MODES } from "@/lib/challenge";
import Avatar from "@/components/Avatar";
import { cn } from "@/lib/utils";

const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "indicə";
  if (m < 60) return `${m} dəq əvvəl`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} saat əvvəl`;
  return `${Math.round(h / 24)} gün əvvəl`;
};

function Card({ title, children, className }) {
  return (
    <section className={cn("rounded-[2rem] bg-white/95 p-5 shadow-soft sm:p-6", className)}>
      {title && <h2 className="mb-4 text-2xl font-bold">{title}</h2>}
      {children}
    </section>
  );
}

function InviteBox() {
  const { user } = useStore();
  const { social } = useCloud();
  const [copied, setCopied] = useState(false);
  const link = makeFriendLink({ uid: social.me, user });
  const text = `${user.profile.name} səni LUMIO-da dost olmağa çağırır! Gəl birlikdə almanca öyrənək 🤝`;

  const share = async () => {
    social.openInvite();
    if (navigator.share) {
      try {
        await navigator.share({ title: "LUMIO dostluq dəvəti", text, url: link });
        return;
      } catch {
        /* bağlandı */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${link}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* link aşağıda görünür */
    }
  };

  return (
    <div className="rounded-3xl bg-lilac-soft p-5">
      <p className="font-display text-lg font-semibold text-lilac-deep">💌 Dostluq linkin</p>
      <p className="mt-1 text-sm text-ink-soft">Linki dostuna göndər. O, linki açıb “Qəbul et” basan kimi dost olacaqsınız.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input readOnly value={link} onFocus={(e) => (e.target.select(), social.openInvite())} className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink-soft outline-none" />
        <button onClick={share} className="rounded-full bg-lilac-deep px-5 py-2.5 font-display font-semibold text-white shadow-pop">
          {copied ? "✓ Kopyalandı" : "Paylaş / Kopyala"}
        </button>
      </div>
      <p className="mt-2 text-xs text-ink-soft">🔒 Linkdə yalnız adın və avatarın var.</p>
    </div>
  );
}

export default function Friends() {
  const { user } = useStore();
  const { social, loaded } = useCloud();
  const [code, setCode] = useState(() => peekFriendCode());
  const offer = code ? readFriendCode(code) : null;

  // Bildirişləri oxunmuş say
  const unread = social?.unread ?? 0;
  useEffect(() => {
    if (social?.available && unread) {
      const t = setTimeout(() => social.markSeen(), 1500);
      return () => clearTimeout(t);
    }
  }, [social, unread]);

  const closeOffer = () => {
    clearFriendCode();
    setCode(null);
  };

  if (!social?.available) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Card title="Dostlar">
          {!loaded ? (
            <p className="font-semibold text-ink-soft">Yüklənir…</p>
          ) : (
            <>
              <p className="text-ink-soft">
                Dostlar bölməsi LUMIO-nu <b>claude.ai</b> səhifəsində öz hesabınla açanda işləyir: orada dostluq istəkləri, dostların yenilikləri və bildirişlər ötürülür.
              </p>
              <p className="mt-3 rounded-2xl bg-sun-soft p-4 text-sm font-bold text-sun-deep">
                Bu səhifəni claude.ai-da aç və hesabına daxil ol. Sonra dostluq linkin burada görünəcək.
              </p>
            </>
          )}
        </Card>
      </section>
    );
  }

  const ownOffer = offer && offer.uid === social.me;
  const alreadyFriend = offer && social.friends.some((f) => f.uid === offer.uid);
  const others = social.people.filter((p) => !social.friends.some((f) => f.uid === p.uid) && !social.incoming.some((d) => d.uid === p.uid)).slice(0, 12);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-gradient-to-r from-lilac-deep to-lilac p-6 text-white sm:flex-row sm:p-8">
        <Avatar size={88} />
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-3xl font-bold sm:text-4xl">Dostlar</h1>
          <p className="mt-1 text-white/85">Dostlarını əlavə et, onların uğurlarını izlə və birlikdə yarış!</p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl bg-white/15 px-4 py-2 text-center">
            <p className="text-xs font-bold text-white/80">Dostlar</p>
            <p className="font-display text-2xl font-bold">{social.friends.length}</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-2 text-center">
            <p className="text-xs font-bold text-white/80">İstəklər</p>
            <p className="font-display text-2xl font-bold">{social.incoming.length}</p>
          </div>
        </div>
      </div>

      {/* Linklə gələn təklif */}
      {offer && (
        <div className="mt-6 flex animate-pop-in flex-col items-center gap-4 rounded-[2rem] bg-sun-soft p-6 ring-4 ring-sun sm:flex-row">
          <Avatar size={76} character={offer.character} equipped={{}} />
          <div className="flex-1 text-center sm:text-left">
            <p className="font-display text-2xl font-bold text-sun-deep">
              {ownOffer ? "Bu sənin öz dostluq linkindir 🙂" : alreadyFriend ? `${offer.name} artıq dostundur!` : `${offer.name} səninlə dost olmaq istəyir!`}
            </p>
            {!ownOffer && !alreadyFriend && <p className="font-semibold text-ink">Qəbul etsən, bir-birinizin uğurlarını görəcək və yarışa çağıra biləcəksiniz.</p>}
          </div>
          <div className="flex gap-2">
            {!ownOffer && !alreadyFriend && (
              <button onClick={() => (social.accept(offer), closeOffer())} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop">
                Qəbul et 🤝
              </button>
            )}
            <button onClick={closeOffer} className="rounded-full px-4 py-3 font-bold text-ink-soft hover:bg-white">
              {ownOffer || alreadyFriend ? "Bağla" : "Rədd et"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 space-y-6">
          {social.incoming.length > 0 && (
            <Card title={`💌 Dostluq istəkləri (${social.incoming.length})`}>
              <ul className="space-y-3">
                {social.incoming.map((d) => (
                  <li key={d.uid} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream p-3">
                    <Avatar size={52} character={d.character} equipped={d.equipped} />
                    <p className="min-w-0 flex-1 font-bold">{d.name} <span className="font-semibold text-ink-soft">dost olmaq istəyir</span></p>
                    <button onClick={() => social.accept(d)} className="rounded-full bg-mint-deep px-4 py-2 font-bold text-white">Qəbul et</button>
                    <button onClick={() => social.decline(d.uid)} className="rounded-full bg-white px-4 py-2 font-bold text-ink-soft">Rədd et</button>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="Dostlarım">
            {social.friends.length === 0 ? (
              <p className="text-ink-soft">Hələ dostun yoxdur. Aşağıdakı linki göndər və ya tanış olduğun uşaqlara istək at!</p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {social.friends.map((f) => {
                  const last = f.feed[0];
                  const best = Math.max(0, ...Object.keys(MODES).map((m) => Number(f.arena?.[m]) || 0));
                  return (
                    <li key={f.uid} className="rounded-3xl bg-cream p-4">
                      <div className="flex items-center gap-3">
                        <Avatar size={56} character={f.character} equipped={f.equipped} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-lg font-bold">{f.name}</p>
                          <p className="text-xs font-bold text-ink-soft">{f.mutual === false ? "Qəbul etməsini gözləyirik…" : `Ən yaxşı yarış xalı: ${best}`}</p>
                        </div>
                      </div>
                      {last && <p className="mt-3 rounded-2xl bg-white px-3 py-2 text-sm font-semibold">🔔 {f.name} {last.text} <span className="text-ink-soft">· {ago(last.at)}</span></p>}
                      <div className="mt-3 flex gap-2">
                        <a href="#/yaris" className="flex-1 rounded-full bg-lilac-deep py-2 text-center text-sm font-bold text-white">⚔️ Yarışa çağır</a>
                        <button onClick={() => window.confirm(`${f.name} dostlar siyahısından çıxarılsın?`) && social.remove(f.uid)} className="rounded-full bg-white px-3 py-2 text-sm font-bold text-ink-soft">Çıxar</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title="Dost əlavə et">
            <InviteBox />
            {others.length > 0 && (
              <>
                <p className="mt-6 font-display text-lg font-bold">LUMIO-da başqa uşaqlar</p>
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {others.map((p) => {
                    const sent = social.out.includes(p.uid);
                    return (
                      <li key={p.uid} className="flex flex-col items-center rounded-3xl bg-cream p-3 text-center">
                        <Avatar size={56} character={p.character} equipped={p.equipped} />
                        <p className="mt-1 w-full truncate font-bold">{p.name}</p>
                        <button disabled={sent} onClick={() => social.request(p.uid)} className={cn("mt-2 w-full rounded-full py-1.5 text-sm font-bold", sent ? "bg-white text-ink-soft" : "bg-lilac-deep text-white")}>
                          {sent ? "Göndərildi ✓" : "İstək göndər"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </Card>
        </div>

        <Card title="🔔 Bildirişlər" className="h-fit">
          {social.activity.length === 0 ? (
            <p className="text-sm text-ink-soft">Dostların söz öyrənəndə, rekord qıranda və dərs bitirəndə burada görəcəksən. Məsələn: “Murad bu gün 5 söz öyrəndi”.</p>
          ) : (
            <ul className="space-y-2">
              {social.activity.map((a) => (
                <li key={a.key} className={cn("flex items-center gap-3 rounded-2xl p-2.5", a.at > social.seenAt ? "bg-sun-soft" : "bg-cream")}>
                  <Avatar size={38} character={a.who.character} equipped={a.who.equipped} />
                  <p className="min-w-0 flex-1 text-sm">
                    <b>{a.who.name}</b> {a.text}
                    <span className="block text-xs font-semibold text-ink-soft">{ago(a.at)}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs font-semibold text-ink-soft">Sənin yeniliklərin də dostlarına belə görünür, {user.profile.name}.</p>
        </Card>
      </div>
    </section>
  );
}
