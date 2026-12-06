import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { MODES, makeChallengeLink, newSeed, readChallenge, takePending, getIncomingCode, randomId, WIN_BONUS } from "@/lib/challenge";
import { useCloud, postResult } from "@/components/CloudSync";
import Avatar from "@/components/Avatar";
import Sprint from "@/components/arena/Sprint";
import Memory from "@/components/arena/Memory";
import Pairs from "@/components/arena/Pairs";
import Speak from "@/components/arena/Speak";
import { Star } from "@/components/Decor";
import { cn } from "@/lib/utils";
import { useCelebrate } from "@/components/Celebration";
import { LeaderboardCard } from "@/components/ui/leaderboard-card";

const modeTone = { sprint: "from-sun-soft to-sun", memory: "from-rose-soft to-rose", pairs: "from-sky-soft to-sky", speak: "from-mint-soft to-mint" };

/* ── Paylaşma ── */
function ShareBox({ mode, seed, score, reply }) {
  const { user, recordSent } = useStore();
  const { cloud } = useCloud();
  const [copied, setCopied] = useState(false);
  const [code] = useState(randomId);
  const link = makeChallengeLink({ mode, seed, score, user, code, uid: cloud?.uid });
  // Göndərilən dəvəti yadda saxla ki, dostun cavabı gələndə tanıyaq
  useEffect(() => {
    recordSent(code, { mode, score, seed });
  }, [code, mode, score, seed, recordSent]);
  const text = reply
    ? `${user.profile.name} çağırışına cavab verdi: ${score} xal! ${MODES[mode].emoji} Bir də yarışaq?`
    : `${user.profile.name} səni LUMIO-da “${MODES[mode].title}” yarışına çağırır! Mənim xalım: ${score} ${MODES[mode].emoji} Gəl, görək kim qalib gələcək!`;

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "LUMIO yarışı", text, url: link });
        return;
      } catch {
        /* istifadəçi bağladı */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${link}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* kopyalamaq olmadı, link aşağıda görünür */
    }
  };

  return (
    <div className="mt-6 rounded-3xl bg-lilac-soft p-5 text-left">
      <p className="font-display text-lg font-semibold text-lilac-deep">{reply ? "📨 Dostuna nəticəni göndər" : "🤝 Dostunu yarışa çağır"}</p>
      <p className="mt-1 text-sm text-ink-soft">Linki dostuna göndər. O da eyni kartlarla oynayacaq, sonra görəcəksiniz kim qalib gəlib.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input readOnly value={link} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink-soft outline-none" />
        <button onClick={share} className="rounded-full bg-lilac-deep px-5 py-2.5 font-display font-semibold text-white shadow-pop">
          {copied ? "✓ Kopyalandı" : "Paylaş / Kopyala"}
        </button>
      </div>
      <p className="mt-2 text-xs text-ink-soft">🔒 Linkdə yalnız adın, avatarın və xalın var.</p>
      {cloud && <p className="mt-1 text-xs font-bold text-mint-deep">📨 Dostun oynayan kimi nəticəsi sənə avtomatik gələcək.</p>}
    </div>
  );
}

/* ── Nəticə ekranı ── */
function Result({ r, onAgain, onHub }) {
  const { user } = useStore();
  const celebrate = useCelebrate();
  const ch = r.challenge;
  const won = ch && r.score > ch.score;
  const tie = ch && r.score === ch.score;
  useEffect(() => {
    if (r.earned > 0 && (!ch || won || tie)) celebrate();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mx-auto max-w-2xl animate-pop-in rounded-[2rem] bg-white p-7 text-center shadow-soft sm:p-10">
      {ch ? (
        <>
          <p className="text-5xl">{won ? "🏆" : tie ? "🤝" : "💪"}</p>
          <h2 className="mt-2 text-3xl font-bold">{won ? "Sən qalib gəldin!" : tie ? "Heç-heçə!" : `Bu dəfə ${ch.friend.name} qalib gəldi`}</h2>
          <div className="mt-6 flex items-center justify-center gap-4 sm:gap-10">
            {[
              { name: user.profile.name, score: r.score, av: <Avatar size={90} />, win: won },
              { name: ch.friend.name, score: ch.score, av: <Avatar size={90} character={ch.friend.character} equipped={ch.friend.equipped} />, win: !won && !tie },
            ].map((p, k) => (
              <div key={k} className={cn("flex flex-col items-center rounded-3xl p-4", p.win && "bg-sun-soft")}>
                {p.win && <span className="-mb-2 text-2xl">👑</span>}
                {p.av}
                <span className="mt-2 font-bold">{p.name}</span>
                <span className="font-display text-3xl font-bold text-lilac-deep">{p.score}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 className="text-4xl font-extrabold text-lilac-deep sm:text-5xl">Təbriklər!</h2>
          <p className="mt-3 font-display text-2xl font-bold">Sən {r.earned} ulduz qazandın!</p>
          <p className="mt-4 font-display text-5xl font-bold text-lilac-deep">{r.score}</p>
          <p className="font-bold text-ink-soft">xal · {MODES[r.mode].title}</p>
        </>
      )}
      {r.detail && <p className="mt-3 text-sm font-semibold text-ink-soft">{r.detail}</p>}
      {r.newBest && <p className="mx-auto mt-3 w-fit rounded-full bg-mint-soft px-4 py-1 text-sm font-extrabold text-mint-deep">Yeni rekord!</p>}
      <p className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-sun-soft px-5 py-2 font-display text-xl font-semibold text-sun-deep">
        +{r.earned} <Star className="w-6" /> {won && <span className="text-sm">(qələbə bonusu ilə)</span>}
      </p>

      <ShareBox mode={r.mode} seed={r.seed} score={r.score} reply={Boolean(ch)} />

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={onAgain} className="rounded-full bg-sun px-6 py-3 font-display font-semibold text-ink">Yenidən oyna</button>
        <button onClick={onHub} className="rounded-full px-6 py-3 font-bold text-ink-soft hover:bg-lilac-soft">Yarış meydanına qayıt</button>
      </div>
    </div>
  );
}

/* ── Liderlər cədvəli (21st.dev LeaderboardCard) ── */
function ArenaLeaderboard({ initialMode = "sprint", className }) {
  const { user, players } = useStore();
  const { globalPlayers } = useCloud();
  const [mode, setMode] = useState(initialMode);

  // Sən + çağırışlardan gələn dostlar + eyni cihazdakı digər uşaqlar
  const entries = [
    { id: "me", name: `${user.profile.name} (sən)`, character: user.profile.character, equipped: user.equipped, score: user.arena?.[mode] ?? 0, byline: "Sən" },
    ...Object.entries(user.friends ?? {}).map(([pid, f]) => ({
      id: `f-${pid}`, name: f.name, character: f.character, equipped: f.equipped, score: f.best?.[mode] ?? 0,
      byline: `Dost · sən ${f.wins} dəfə qalib gəldin, ${f.losses} dəfə uduzdun`,
    })),
    ...players.filter((p) => !p.me).map((p) => ({
      id: `d-${p.key}`, name: p.name, character: p.character, equipped: p.equipped, score: p.arena?.[mode] ?? 0, byline: "Bu cihazda",
    })),
    ...globalPlayers.filter((p) => !user.friends?.[`c-${p.id}`.slice(0, 40)]).map((p) => ({
      id: `g-${p.id}`, name: String(p.name || "LUMIO uşağı").slice(0, 20), character: p.character === "mia" ? "mia" : "leo",
      equipped: p.equipped && typeof p.equipped === "object" ? p.equipped : {}, score: Math.max(0, Number(p[mode]) || 0), byline: "LUMIO",
    })),
  ]
    .filter((e) => e.id === "me" || e.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((e, i) => ({ ...e, rank: i + 1 }));

  const av = (e, size) => <Avatar size={size} character={e.character} equipped={e.equipped} />;
  // Kürsü yalnız ən azı 2 nəfər olanda göstərilir (tək sütun boş görünürdü)
  const scored = entries.filter((e) => e.score > 0);
  const podium = (scored.length >= 2 ? scored : []).slice(0, 3).map((e) => ({ userId: e.id, userName: e.name, rank: e.rank, value: e.score, avatar: av(e, 64) }));
  const rankings = entries.map((e) => ({ userId: e.id, rank: e.rank, userName: e.name, byline: e.byline, value: e.score, displayed: true, avatar: av(e, 40) }));

  return (
    <div className={className}>
      <LeaderboardCard
        title="Liderlik cədvəli"
        fromDate={new Date(user.createdAt ?? Date.now())}
        toDate={new Date()}
        currentUserId="me"
        runOptions={Object.values(MODES).map((m) => ({ id: m.id, label: m.title }))}
        selectedRunId={mode}
        onRunChange={setMode}
        podiumRankings={podium}
        rankings={rankings}
        className="rounded-[2rem] border-0 shadow-soft [&_h3]:font-display [&_h3]:text-2xl [&_h3]:text-lilac-deep [&_select]:rounded-full [&_select]:font-bold [&>div:first-child]:flex-wrap sm:[&_p]:whitespace-nowrap"
      />
      {entries.length === 1 && (
        <p className="mt-3 rounded-2xl bg-sky-soft p-4 text-sm font-semibold text-sky-deep">
          Hələ burada təksən. Bir oyun oyna və dostunu çağır: o da oynayanda burada görünəcək!
        </p>
      )}
    </div>
  );
}

/* ── Yarış meydanı ── */
export default function Arena() {
  const { user, recordArena, recordDuel } = useStore();
  const { cloud } = useCloud();
  const [view, setView] = useState({ type: "hub" });
  const [incoming, setIncoming] = useState(null);
  const [ownLink, setOwnLink] = useState(false);

  // Gələn çağırış linki
  useEffect(() => {
    const fromUrl = getIncomingCode();
    const code = fromUrl ?? takePending();
    takePending();
    if (!code) return;
    if (fromUrl) window.history.replaceState(null, "", "#/yaris");
    const ch = readChallenge(code);
    if (!ch) return;
    if (ch.friend.pid && ch.friend.pid === user.pid) setOwnLink(true);
    else setIncoming(ch);
  }, [user.pid]);

  const play = (mode, challenge = null) => {
    window.scrollTo({ top: 0 });
    setView({ type: "play", mode, seed: challenge ? challenge.seed : newSeed(), challenge });
  };

  const viewRef = useRef(view);
  viewRef.current = view;

  const finish = (res) => {
    const v = viewRef.current;
    if (v.type !== "play") return;
    const prevBest = user.arena?.[v.mode] ?? 0;
    let earned = recordArena(v.mode, res.score);
    if (v.challenge) {
      recordDuel(v.challenge.friend, v.mode, res.score, v.challenge.score);
      // Nəticəni dəvət edənə göndər (claude.ai səhifəsində)
      postResult(cloud, v.challenge.code, { score: res.score, mode: v.mode, name: user.profile.name, character: user.profile.character, equipped: user.equipped });
      if (res.score > v.challenge.score) earned += WIN_BONUS;
    }
    const detail = v.mode === "sprint" ? `${res.correct} düzgün cavab` : v.mode === "speak" ? `${res.correct} söz düz deyildi · ${res.seconds} saniyə` : `${res.seconds} saniyə · ${res.misses} səhv`;
    const next = { type: "result", mode: v.mode, seed: v.seed, score: res.score, challenge: v.challenge, earned, detail, newBest: res.score > prevBest };
    viewRef.current = next;
    setView(next);
    setIncoming(null);
  };

  if (view.type === "play") {
    const Game = { sprint: Sprint, pairs: Pairs, memory: Memory, speak: Speak }[view.mode] ?? Sprint;
    return (
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {view.challenge && (
          <div className="mx-auto mb-5 flex max-w-2xl items-center gap-3 rounded-2xl bg-sun-soft px-4 py-2">
            <Avatar size={36} character={view.challenge.friend.character} equipped={view.challenge.friend.equipped} />
            <span className="font-bold text-sun-deep">{view.challenge.friend.name} · {view.challenge.score} xal. Onu keçə bilərsən?</span>
          </div>
        )}
        <Game seed={view.seed} onFinish={finish} />
      </section>
    );
  }

  if (view.type === "result") {
    return (
      <section className="px-4 py-10 sm:px-6">
        <Result r={view} onAgain={() => play(view.mode)} onHub={() => setView({ type: "hub" })} />
        <ArenaLeaderboard initialMode={view.mode} className="mx-auto mt-8 max-w-2xl" />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col items-center gap-5 rounded-[2rem] bg-gradient-to-r from-lilac-deep to-lilac p-6 text-white sm:flex-row sm:p-8">
        <Avatar size={96} />
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-3xl font-bold sm:text-4xl">Yarış meydanı</h1>
          <p className="mt-1 text-white/85">Vaxta qarşı oyna, rekord qır, dostlarını yarışa çağır!</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
          {Object.values(MODES).map((m) => (
            <div key={m.id} className="rounded-2xl bg-white/15 px-4 py-2 text-center">
              <p className="whitespace-nowrap text-xs font-bold text-white/85">{m.title}</p>
              <p className="font-display text-2xl font-bold">{user.arena?.[m.id] ?? 0}</p>
            </div>
          ))}
        </div>
      </div>

      {ownLink && (
        <p className="mt-6 rounded-2xl bg-sky-soft p-4 font-bold text-sky-deep">Bu, sənin öz linkindir 🙂 Onu dostuna göndər ki, səninlə yarışsın!</p>
      )}

      {incoming && (
        <div className="mt-6 flex animate-pop-in flex-col items-center gap-4 rounded-[2rem] bg-sun-soft p-6 ring-4 ring-sun sm:flex-row">
          <Avatar size={80} character={incoming.friend.character} equipped={incoming.friend.equipped} />
          <div className="flex-1 text-center sm:text-left">
            <p className="font-display text-2xl font-bold text-sun-deep">{incoming.friend.name} səni yarışa çağırır!</p>
            <p className="font-semibold text-ink">
              {MODES[incoming.mode].emoji} {MODES[incoming.mode].title} · xalı: <b>{incoming.score}</b>
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => play(incoming.mode, incoming)} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop">
              Qəbul et ⚔️
            </button>
            <button onClick={() => setIncoming(null)} className="rounded-full px-4 py-3 font-bold text-ink-soft hover:bg-white">Sonra</button>
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_30rem]">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {Object.values(MODES).map((m) => (
            <article key={m.id} className="overflow-hidden rounded-[2rem] bg-white shadow-soft">
              <div className={cn("flex h-36 items-center justify-center bg-gradient-to-br text-7xl", modeTone[m.id])}>{m.emoji}</div>
              <div className="p-6">
                <h3 className="text-2xl font-bold">{m.title}</h3>
                <p className="mt-1 text-ink-soft">{m.text}</p>
                <p className="mt-2 text-sm font-bold text-lilac-deep">Rekordun: {user.arena?.[m.id] ?? 0}</p>
                <button onClick={() => play(m.id)} className="mt-4 w-full rounded-full bg-lilac-deep py-3 font-display text-lg font-semibold text-white shadow-pop transition hover:-translate-y-0.5">
                  ▶ Başla
                </button>
                <p className="mt-2 text-center text-sm font-semibold text-ink-soft">Sonra dostunu da çağır!</p>
              </div>
            </article>
          ))}
        </div>
        <ArenaLeaderboard />
      </div>
    </section>
  );
}
