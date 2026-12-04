import { useCallback, useEffect, useMemo, useRef, useState, createContext, useContext } from "react";
import { getCloud, makeWriter, inArtifact } from "@/lib/cloud";
import { useStore, todayKey, streakOf } from "@/lib/store";
import { useToast } from "@/components/toast/ToastProvider";
import { MODES } from "@/lib/challenge";

/*
  claude.ai səhifəsində hesabları, yarış nəticələrini və dostluğu bulud bazası ilə sinxronlaşdırır.
  Adi saytda getCloud() null qaytarır: hər şey bu cihazın yaddaşında qalır.

  Bazadakı yollar:
    data/users/<uid>/lumio  → bu baxanın LUMIO hesabları (gizli)
    players/<uid>           → ümumi reytinq
    results/<uid>           → yarış dəvətlərinə cavablar
    social/<uid>            → dostluq: ad, avatar, göndərilən istəklər, dostlar, fəaliyyət lenti
*/

export const CloudContext = createContext({ cloud: null, globalPlayers: [], loaded: true, save: { mode: "local" }, social: null });
export const useCloud = () => useContext(CloudContext);

// Brauzer yaddaşı həqiqətən işləyirmi (yoxsa yalnız müvəqqəti yaddaşdır)?
const localWorks = () => !window.__lumioMemoryStorage;

const asList = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === "string").slice(0, 300) : []);
const cleanName = (n) => String(n || "LUMIO uşağı").slice(0, 20);

export function CloudProvider({ children }) {
  const { user, users, email, hydrate, recordDuel, markSentDone, updateSocial, pushFeed } = useStore();
  const toast = useToast();
  const [cloud, setCloud] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [globalPlayers, setGlobalPlayers] = useState([]);
  const [results, setResults] = useState([]);
  const [socialDocs, setSocialDocs] = useState([]);
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error
  const stateWriter = useRef(null);
  const playerWriter = useRef(null);
  const socialWriter = useRef(null);
  const latest = useRef({ users, email });
  latest.current = { users, email };

  // 1) Buluda qoşul və yadda saxlanmış hesabları yüklə (yerli hesablarla birləşdirilir)
  useEffect(() => {
    let alive = true;
    getCloud().then(async (c) => {
      if (!alive) return;
      if (!c) return setLoaded(true);
      setCloud(c);
      const ref = c.db.doc(`data/users/${c.uid}/lumio`);
      stateWriter.current = makeWriter(ref, setSaveStatus);
      playerWriter.current = makeWriter(c.db.doc(`players/${c.uid}`));
      socialWriter.current = makeWriter(c.db.doc(`social/${c.uid}`));
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const snap = await ref.get();
          const body = snap.exists ? snap.data() : null;
          if (body?.users) hydrate(body.users, body.session);
          break;
        } catch {
          await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        }
      }
      if (alive) setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [hydrate]);

  // 2) Hər dəyişiklikdən sonra buluda yaz
  const flush = useCallback(() => {
    const { users: u, email: e } = latest.current;
    if (!Object.keys(u).length) return; // boş vəziyyət heç vaxt buluddakını silmir
    stateWriter.current?.({ users: u, session: e, savedAt: Date.now() });
  }, []);
  useEffect(() => {
    if (!cloud || !loaded) return;
    const t = setTimeout(flush, 700);
    return () => clearTimeout(t);
  }, [cloud, loaded, users, email, flush]);
  // Səhifə bağlananda / gizlənəndə dərhal yaz
  useEffect(() => {
    if (!cloud || !loaded) return;
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
    };
  }, [cloud, loaded, flush]);

  // 3) Ümumi liderlik cədvəli üçün öz sətrini yaz (yalnız dəyişəndə)
  const pName = user?.profile?.name;
  const pChar = user?.profile?.character;
  const pEq = JSON.stringify(user?.equipped ?? {});
  const pArena = JSON.stringify(user?.arena ?? {});
  useEffect(() => {
    if (!cloud || !loaded || !pName) return;
    const a = JSON.parse(pArena);
    playerWriter.current?.({
      name: pName.slice(0, 20), character: pChar, equipped: JSON.parse(pEq),
      sprint: a.sprint ?? 0, memory: a.memory ?? 0, pairs: a.pairs ?? 0, speak: a.speak ?? 0,
    });
  }, [cloud, loaded, pName, pChar, pEq, pArena]);

  // 4) Abunəliklər: oyunçular, dəvət nəticələri, dostluq sənədləri
  useEffect(() => {
    if (!cloud) return;
    const unsubs = [];
    const sub = (q, map, set) => {
      try {
        unsubs.push(
          q.onSnapshot(
            (snap) => {
              const next = map(snap.docs);
              set((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
            },
            () => {}
          )
        );
      } catch {
        /* abunə olmaq olmadı */
      }
    };
    sub(cloud.db.collection("players").orderBy("sprint", "desc").limit(100), (d) => d.filter((x) => x.id !== cloud.uid).map((x) => ({ id: x.id, ...x.data() })), setGlobalPlayers);
    sub(cloud.db.collection("results"), (d) => d.map((x) => ({ id: x.id, answers: x.data()?.answers ?? {} })), setResults);
    // Hər claude.ai istifadəçisinin sənədində bir neçə LUMIO hesabı ola bilər (məs. iki uşaq eyni cihazda):
    // social/<uid> = { accounts: { <pid>: {name, character, equipped, out, friends, feed} } }. Uşağın ID-si: "<uid>~<pid>".
    sub(
      cloud.db.collection("social").limit(300),
      (d) =>
        d.flatMap((x) => {
          const accounts = x.data()?.accounts;
          if (!accounts || typeof accounts !== "object") return [];
          return Object.entries(accounts).slice(0, 10).map(([pid, v]) => ({
            uid: `${x.id}~${pid}`.slice(0, 120),
            name: cleanName(v?.name),
            character: v?.character === "mia" ? "mia" : "leo",
            equipped: v?.equipped && typeof v.equipped === "object" ? v.equipped : {},
            out: asList(v?.out),
            friends: asList(v?.friends),
            feed: Array.isArray(v?.feed) ? v.feed.slice(0, 20).map((f) => ({ id: String(f?.id ?? ""), text: String(f?.text ?? "").slice(0, 80), at: Number(f?.at) || 0 })) : [],
          }));
        }),
      setSocialDocs
    );
    return () => unsubs.forEach((u) => u());
  }, [cloud]);

  // 5) Göndərdiyim yarış dəvətlərinə gələn cavablar
  const sent = user?.sent;
  useEffect(() => {
    if (!sent || !results.length) return;
    for (const r of results) {
      for (const [code, a] of Object.entries(r.answers)) {
        const mine = sent[code];
        if (!mine || mine.done || r.id === cloud?.uid) continue;
        const friend = { pid: `c-${r.id}`.slice(0, 40), name: cleanName(a.name), character: a.character === "mia" ? "mia" : "leo", equipped: a.equipped ?? {} };
        const theirs = Math.max(0, Math.min(9999, Number(a.score) || 0));
        recordDuel(friend, mine.mode, mine.score, theirs);
        markSentDone(code, { theirs, name: friend.name });
        const won = mine.score > theirs;
        toast.achievement(`${friend.name} dəvətini qəbul etdi!`, {
          description: `${MODES[mine.mode]?.title}: sən ${mine.score} – ${theirs} ${friend.name}. ${won ? "Sən qalib gəldin! 🏆" : mine.score === theirs ? "Heç-heçə 🤝" : "Bu dəfə o qalib gəldi 💪"}`,
          icon: "📨",
        });
      }
    }
  }, [results, sent, cloud, recordDuel, markSentDone, toast]);

  /* ───────── Dostluq ───────── */
  const social = user?.social ?? { friends: {}, out: [], declined: [] };
  const myFriends = social.friends ?? {};
  const out = social.out ?? [];
  const declined = social.declined ?? [];

  useOwnFeed(user, pushFeed);

  // Öz dostluq sənədimi yaz: bu cihazdakı bütün LUMIO hesabları bir sənəddə
  const socialBody = useMemo(() => {
    const accounts = {};
    for (const u of Object.values(users)) {
      if (!u?.pid || !u.profile?.name) continue;
      const so = u.social ?? {};
      accounts[u.pid] = {
        name: u.profile.name.slice(0, 20), character: u.profile.character, equipped: u.equipped ?? {},
        out: so.out ?? [], friends: Object.keys(so.friends ?? {}), feed: (u.feed ?? []).slice(0, 15),
      };
    }
    return JSON.stringify({ accounts });
  }, [users]);
  useEffect(() => {
    if (!cloud || !loaded || socialBody === '{"accounts":{}}') return;
    socialWriter.current?.(JSON.parse(socialBody));
  }, [cloud, loaded, socialBody]);
  const outKey = out.join(",");

  const me = cloud && user?.pid ? `${cloud.uid}~${user.pid}` : null;
  const declinedKey = declined.join(",");
  // Mənə gələn istəklər: məni "out"-da və ya "friends"-də saxlayan, amma hələ dostum olmayanlar
  const incoming = useMemo(
    () => (me ? socialDocs.filter((d) => (d.out.includes(me) || d.friends.includes(me)) && !myFriends[d.uid] && !declinedKey.split(",").includes(d.uid)) : []),
    [socialDocs, me, myFriends, declinedKey]
  );
  const autoOk = useCallback((d) => d.friends.includes(me) && (outKey.split(",").includes(d.uid) || social.inviteOpen), [me, outKey, social.inviteOpen]);

  // Avtomatik qəbul: mənim istəyimi (və ya dəvət linkimi) qəbul edənlər dərhal dost olur
  useEffect(() => {
    const accepted = incoming.filter(autoOk);
    if (!accepted.length) return;
    updateSocial((s) => {
      const friends = { ...s.friends };
      for (const d of accepted) friends[d.uid] = { name: d.name, character: d.character, since: Date.now() };
      return { ...s, friends, out: s.out.filter((u) => !friends[u]) };
    });
    for (const d of accepted) toast.achievement(`${d.name} artıq dostundur!`, { description: "Dostluq istəyin qəbul olundu 🤝", icon: "🤝" });
  }, [incoming, autoOk, updateSocial, toast]);
  const pendingIncoming = useMemo(() => incoming.filter((d) => !autoOk(d)), [incoming, autoOk]);

  // Dostlarımın canlı məlumatı
  const friends = useMemo(
    () =>
      Object.entries(myFriends).map(([uid, f]) => {
        const live = socialDocs.find((d) => d.uid === uid);
        const pl = globalPlayers.find((p) => p.id === uid.split("~")[0]);
        return { uid, name: live?.name ?? f.name, character: live?.character ?? f.character, equipped: live?.equipped ?? f.equipped ?? {}, feed: live?.feed ?? [], arena: pl ?? {}, mutual: live ? live.friends.includes(me) : null };
      }),
    [myFriends, socialDocs, globalPlayers, me]
  );

  // Bildirişlər: dostların fəaliyyəti + istəklər
  const seenAt = social.seenAt ?? 0;
  const activity = useMemo(
    () =>
      friends
        .flatMap((f) => f.feed.map((it) => ({ ...it, key: `${f.uid}:${it.id}`, who: f })))
        .sort((a, b) => b.at - a.at)
        .slice(0, 30),
    [friends]
  );
  const unread = activity.filter((a) => a.at > seenAt).length + pendingIncoming.length;

  // Yeni fəaliyyət gələndə kiçik bildiriş (səhifə açıldıqdan sonrakılar)
  const shown = useRef(new Set());
  const openedAt = useRef(Date.now());
  useEffect(() => {
    for (const a of activity) {
      if (a.at < openedAt.current || shown.current.has(a.key)) continue;
      shown.current.add(a.key);
      toast.achievement(`${a.who.name} ${a.text}`, { description: "Dostunun yeniliyi", icon: "🔔" });
    }
  }, [activity, toast]);
  const shownReq = useRef(new Set());
  useEffect(() => {
    for (const d of pendingIncoming) {
      if (shownReq.current.has(d.uid)) continue;
      shownReq.current.add(d.uid);
      toast.achievement(`${d.name} dostluq istəyi göndərdi`, { description: "“Dostlar” bölməsində qəbul et", icon: "💌" });
    }
  }, [pendingIncoming, toast]);

  const socialApi = useMemo(
    () => ({
      available: Boolean(cloud && me),
      me,
      friends,
      incoming: pendingIncoming,
      out,
      activity,
      unread,
      seenAt,
      people: socialDocs.filter((d) => d.uid !== me),
      markSeen: () => updateSocial((s) => ({ ...s, seenAt: Date.now() })),
      openInvite: () => updateSocial((s) => (s.inviteOpen ? s : { ...s, inviteOpen: true })),
      request: (uid) => updateSocial((s) => (s.out.includes(uid) || s.friends[uid] ? s : { ...s, out: [...s.out, uid], declined: s.declined.filter((x) => x !== uid) })),
      accept: (d) =>
        updateSocial((s) => ({
          ...s,
          friends: { ...s.friends, [d.uid]: { name: d.name, character: d.character, since: Date.now() } },
          declined: s.declined.filter((x) => x !== d.uid),
        })),
      decline: (uid) => updateSocial((s) => ({ ...s, declined: [...new Set([...s.declined, uid])], out: s.out.filter((x) => x !== uid) })),
      remove: (uid) =>
        updateSocial((s) => {
          const f = { ...s.friends };
          delete f[uid];
          return { ...s, friends: f, out: s.out.filter((x) => x !== uid), declined: [...new Set([...s.declined, uid])] };
        }),
    }),
    [cloud, me, friends, pendingIncoming, outKey, activity, unread, seenAt, socialDocs, updateSocial] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Yaddaş vəziyyəti (profildə göstərilir)
  const save = { mode: cloud ? "cloud" : localWorks() ? "local" : "memory", status: saveStatus, inArtifact: inArtifact(), loaded };

  return <CloudContext.Provider value={{ cloud, globalPlayers, loaded, save, social: socialApi }}>{children}</CloudContext.Provider>;
}


// Öz fəaliyyətimi yarat: 5, 10, 15… söz; yarış rekordu; ardıcıl günlər; dərs (dostlar görür)
export function useOwnFeed(user, pushFeed) {
  const pArena = JSON.stringify(user?.arena ?? {});
  const learnedToday = user?.days?.[todayKey()]?.learned?.length ?? 0;
  const streak = user ? streakOf(user.days) : 0;
  const hasProfile = Boolean(user?.profile);
  useEffect(() => {
    if (!hasProfile) return;
    const m = Math.floor(learnedToday / 5) * 5;
    if (m > 0) pushFeed(`w-${todayKey()}-${m}`, `bu gün ${m} söz öyrəndi`);
  }, [learnedToday, hasProfile, pushFeed]);
  useEffect(() => {
    if (hasProfile && streak >= 2) pushFeed(`s-${todayKey()}-${streak}`, `${streak} gündür ardıcıl öyrənir 🔥`);
  }, [streak, hasProfile, pushFeed]);
  useEffect(() => {
    if (!hasProfile) return;
    const a = JSON.parse(pArena);
    for (const [mode, score] of Object.entries(a)) if (score > 0 && MODES[mode]) pushFeed(`a-${mode}-${score}`, `“${MODES[mode].title}” yarışında ${score} xal rekordu qırdı`);
  }, [pArena, hasProfile, pushFeed]);
  const doneDialogues = Object.keys(user?.dialogues ?? {}).join(",");
  useEffect(() => {
    for (const id of doneDialogues.split(",").filter(Boolean)) pushFeed(`d-${id}`, "dərsdəki dialoqu tamamladı");
  }, [doneDialogues, pushFeed]);

}

// Dəvəti qəbul edən: nəticəni göndərənin görə biləcəyi yerə yaz
export async function postResult(cloud, code, body) {
  if (!cloud || !code) return false;
  if (cloud.backend) return cloud.postResult(code, body);
  try {
    const ref = cloud.db.doc(`results/${cloud.uid}`);
    const snap = await ref.get();
    const answers = { ...(snap.exists ? snap.data()?.answers : {}), [code]: { ...body, at: Date.now() } };
    const trimmed = Object.fromEntries(Object.entries(answers).sort((a, b) => (b[1].at ?? 0) - (a[1].at ?? 0)).slice(0, 50));
    await ref.set({ answers: trimmed });
    return true;
  } catch {
    return false;
  }
}
