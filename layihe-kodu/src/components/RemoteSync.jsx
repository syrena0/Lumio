import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CloudContext, useOwnFeed } from "@/components/CloudSync";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/toast/ToastProvider";
import { MODES } from "@/lib/challenge";
import { rpc, getSession } from "@/lib/supa";

/*
  Vercel-dəki sayt üçün server sinxronizasiyası (Supabase).
  • Hesabın bütün vəziyyəti hər dəyişiklikdən sonra serverə yazılır → istənilən cihazdan daxil olmaq olur.
  • Dostlar, istəklər və dostların yenilikləri hər 15 saniyədən bir yenilənir.
  • Reytinq və yarış dəvətlərinin nəticələri də serverdən gəlir.
  CloudProvider ilə eyni məlumatları verir (useCloud), ona görə səhifələr dəyişmir.
*/

const SOCIAL_EVERY = 15000;
const BOARD_EVERY = 60000;
const cleanName = (n) => String(n || "LUMIO uşağı").slice(0, 20);
const toPerson = (c) => ({
  uid: c.id,
  name: cleanName(c.name),
  character: c.character === "mia" ? "mia" : "leo",
  equipped: c.equipped && typeof c.equipped === "object" ? c.equipped : {},
  arena: c.arena ?? {},
});

export function RemoteProvider({ children }) {
  const { user, users, email, adopt, logout, pushFeed, updateSocial, recordDuel, markSentDone } = useStore();
  const toast = useToast();
  const session = getSession(email);
  const token = session?.token ?? null;
  const me = session?.id ?? null;
  const [saveStatus, setSaveStatus] = useState("idle");
  const [social, setSocial] = useState(null); // serverdən gələn xam məlumat
  const [board, setBoard] = useState([]);
  const [tick, setTick] = useState(0); // əməliyyatdan sonra dərhal yenilə
  const [isAdmin, setIsAdmin] = useState(null); // admin paneli üçün

  const onError = useCallback(
    (err) => {
      if (err?.code === "auth") {
        toast.error?.("Sessiyanın vaxtı bitib. Yenidən daxil olun.");
        logout();
      }
    },
    [logout, toast]
  );

  // 1) Açılışda serverdəki daha yeni vəziyyəti yüklə (başqa cihazda oynayıbsa)
  useEffect(() => {
    if (!token || !email) return;
    rpc("lumio_load", { p_token: token })
      .then((r) => r?.state && adopt(email, r.state, Date.parse(r.state_at)))
      .catch(onError);
  }, [token, email, adopt, onError]);

  // Admin yoxlaması (server qərar verir; sayt yalnız menyunu göstərir)
  useEffect(() => {
    if (!token) return setIsAdmin(false);
    rpc("lumio_is_admin", { p_token: token }).then((r) => setIsAdmin(r === true)).catch(() => setIsAdmin(false));
  }, [token]);

  // 2) Hər dəyişiklikdən sonra serverə yaz (parol izi serverə getmir)
  const current = email ? users[email] : null;
  const latest = useRef(null);
  latest.current = current;
  const busy = useRef(false);
  const again = useRef(false);
  const flush = useCallback(async () => {
    if (!token || !latest.current) return;
    if (busy.current) return (again.current = true);
    busy.current = true;
    setSaveStatus("saving");
    try {
      const { passHash, ...state } = latest.current; // eslint-disable-line no-unused-vars
      await rpc("lumio_save", { p_token: token, p_state: state });
      setSaveStatus("saved");
    } catch (err) {
      setSaveStatus("error");
      onError(err);
    } finally {
      busy.current = false;
      if (again.current) {
        again.current = false;
        flush();
      }
    }
  }, [token, onError]);
  const stamp = current?.updatedAt;
  useEffect(() => {
    if (!token || !stamp) return;
    const t = setTimeout(flush, 800);
    return () => clearTimeout(t);
  }, [token, stamp, flush]);
  useEffect(() => {
    if (!token) return;
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
    };
  }, [token, flush]);

  // 3) Öz fəaliyyətim → serverə (dostlar görsün)
  useOwnFeed(user, pushFeed);
  const sentFeed = useRef(new Set());
  const feedKey = JSON.stringify((user?.feed ?? []).slice(0, 10));
  useEffect(() => {
    if (!token) return;
    const items = JSON.parse(feedKey).filter((f) => !sentFeed.current.has(f.id));
    if (!items.length) return;
    rpc("lumio_activity", { p_token: token, p_items: items.map((f) => ({ key: f.id, text: f.text })) })
      .then(() => items.forEach((f) => sentFeed.current.add(f.id)))
      .catch(onError);
  }, [token, feedKey, onError]);

  // 4) Dostlar və reytinq: müntəzəm yenilə (səhifə gizli olanda dayanır)
  useEffect(() => {
    if (!token) return;
    let alive = true;
    const pull = () => {
      if (document.hidden) return;
      rpc("lumio_social", { p_token: token })
        .then((r) => alive && setSocial((prev) => (JSON.stringify(prev) === JSON.stringify(r) ? prev : r)))
        .catch(onError);
    };
    pull();
    const id = setInterval(pull, SOCIAL_EVERY);
    const onVis = () => !document.hidden && pull();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [token, tick, onError]);
  useEffect(() => {
    if (!token) return;
    const pull = () => !document.hidden && rpc("lumio_leaderboard", { p_token: token }).then((r) => setBoard(Array.isArray(r) ? r : [])).catch(() => {});
    pull();
    const id = setInterval(pull, BOARD_EVERY);
    return () => clearInterval(id);
  }, [token]);

  // 5) Göndərdiyim yarış dəvətlərinin cavabları
  const sent = user?.sent;
  const pendingCodes = Object.entries(sent ?? {})
    .filter(([, v]) => !v.done)
    .map(([c]) => c)
    .slice(0, 50)
    .join(",");
  useEffect(() => {
    if (!token || !pendingCodes) return;
    const check = () =>
      rpc("lumio_results", { p_token: token, p_codes: pendingCodes.split(",") })
        .then((rows) => {
          for (const r of rows ?? []) {
            const mine = sent?.[r.code];
            if (!mine || mine.done) continue;
            const a = r.body ?? {};
            const friend = { pid: `s-${r.from}`.slice(0, 40), name: cleanName(a.name), character: a.character === "mia" ? "mia" : "leo", equipped: a.equipped ?? {} };
            const theirs = Math.max(0, Math.min(9999, Number(a.score) || 0));
            recordDuel(friend, mine.mode, mine.score, theirs);
            markSentDone(r.code, { theirs, name: friend.name });
            const won = mine.score > theirs;
            toast.achievement(`${friend.name} dəvətini qəbul etdi!`, {
              description: `${MODES[mine.mode]?.title}: sən ${mine.score} – ${theirs} ${friend.name}. ${won ? "Sən qalib gəldin! 🏆" : mine.score === theirs ? "Heç-heçə 🤝" : "Bu dəfə o qalib gəldi 💪"}`,
              icon: "📨",
            });
          }
        })
        .catch(() => {});
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [token, pendingCodes, sent, recordDuel, markSentDone, toast]);

  /* ── Dostlar səhifəsinin gözlədiyi forma ── */
  const seenAt = user?.social?.seenAt ?? 0;
  const friends = useMemo(
    () =>
      (social?.friends ?? []).map((f) => ({
        ...toPerson(f.card),
        feed: (f.feed ?? []).map((it) => ({ id: String(it.id), text: String(it.text).slice(0, 100), at: Number(it.at) || 0 })),
        mutual: true,
      })),
    [social]
  );
  const incoming = useMemo(() => (social?.incoming ?? []).map(toPerson), [social]);
  const people = useMemo(() => (social?.people ?? []).map(toPerson), [social]);
  const out = social?.outgoing ?? [];
  const activity = useMemo(
    () =>
      friends
        .flatMap((f) => f.feed.map((it) => ({ ...it, key: `${f.uid}:${it.id}`, who: f })))
        .sort((a, b) => b.at - a.at)
        .slice(0, 30),
    [friends]
  );
  const unread = activity.filter((a) => a.at > seenAt).length + incoming.length;

  // Yeni istək və dost yeniliyi gələndə kiçik bildiriş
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
    for (const d of incoming) {
      if (shownReq.current.has(d.uid)) continue;
      shownReq.current.add(d.uid);
      toast.achievement(`${d.name} dostluq istəyi göndərdi`, { description: "“Dostlar” bölməsində qəbul et", icon: "💌" });
    }
  }, [incoming, toast]);

  const act = useCallback(
    (other, action) =>
      rpc("lumio_friend", { p_token: token, p_other: other, p_action: action })
        .then(() => setTick((n) => n + 1))
        .catch((err) => {
          onError(err);
          toast.error?.("Alınmadı. Bir az sonra yenidən cəhd et.");
        }),
    [token, onError, toast]
  );

  const socialApi = useMemo(
    () => ({
      available: Boolean(token && me),
      me,
      friends,
      incoming,
      out,
      activity,
      unread,
      seenAt,
      people,
      markSeen: () => updateSocial((s) => ({ ...s, seenAt: Date.now() })),
      openInvite: () => {},
      request: (uid) => act(uid, "request"),
      accept: (d) => act(d.uid, d.fromLink ? "link" : "accept"),
      decline: (uid) => act(uid, "decline"),
      remove: (uid) => act(uid, "remove"),
    }),
    [token, me, friends, incoming, out, activity, unread, seenAt, people, updateSocial, act] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const cloud = useMemo(
    () =>
      token
        ? {
            backend: true,
            uid: me,
            postResult: (code, body) =>
              rpc("lumio_post_result", { p_token: token, p_code: code, p_body: body })
                .then(() => true)
                .catch(() => false),
          }
        : null,
    [token, me]
  );
  const globalPlayers = useMemo(() => board.map((p) => ({ ...p, name: cleanName(p.name) })), [board]);
  const save = { mode: "server", status: saveStatus, inArtifact: false, loaded: true };

  return <CloudContext.Provider value={{ cloud, globalPlayers, loaded: true, save, social: socialApi, isAdmin }}>{children}</CloudContext.Provider>;
}
