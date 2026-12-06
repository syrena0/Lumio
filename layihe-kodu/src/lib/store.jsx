import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { REMOTE, rpc, getSession, setSession } from "@/lib/supa";
import { randomId, starsFor, WIN_BONUS } from "@/lib/challenge";

/*
  LUMIO hesab sistemi (demo versiya).
  Məlumatlar brauzerin yaddaşında (localStorage) saxlanılır. Parol açıq saxlanmır, SHA-256 heşi saxlanılır.
  Növbəti mərhələdə bu fayl Supabase Auth ilə əvəz olunacaq. Səhifələr yalnız useStore() istifadə etdiyi
  üçün, başqa fayllara toxunmaq lazım olmayacaq.
*/

const USERS_KEY = "lumio_users";
const SESSION_KEY = "lumio_session";
export const WELCOME_STARS = 20;

const read = (k, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* yaddaş əlçatan deyil */
  }
};

async function hash(text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const newUser = (passHash) => ({
  passHash,
  profile: null, // { name, character: "leo" | "mia" }
  stars: WELCOME_STARS,
  owned: ["bg-sky", "frame-lilac"],
  equipped: { bg: "bg-sky", frame: "frame-lilac" },
  progress: { games: 0, bestScore: 0 },
  pid: randomId(), // dost çağırışlarında istifadə olunan açıq ID (e-poçt deyil)
  arena: { sprint: 0, memory: 0 },
  friends: {},
  createdAt: Date.now(),
  words: {}, // { "Hallo": { c: düzgün, w: səhv, lastC, lastW } }
  days: {}, // { "2026-11-30": { min, correct, wrong, learned: [...] } }
});

// Gündəlik hədəf variantları
export const GOALS = [
  { minutes: 15, words: 5, label: "15 dəqiqə", sub: "Rahat", emoji: "🐢" },
  { minutes: 25, words: 8, label: "25 dəqiqə", sub: "Orta", emoji: "🐇" },
  { minutes: 30, words: 12, label: "30+ dəqiqə", sub: "Sürətli", emoji: "🚀" },
];

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const emptyDay = () => ({ min: 0, correct: 0, wrong: 0, learned: [] });

// Ardıcıl aktiv günlərin sayı (bu gün hələ aktiv deyilsə, dünəndən sayılır)
export function streakOf(days = {}) {
  const active = (k) => days[k] && (days[k].min > 0 || days[k].correct > 0);
  const d = new Date();
  if (!active(todayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(todayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// Sözün kateqoriyası: "new" (yeni) | "learned" (öyrənilib) | "review" (təkrar lazımdır)
// Ən son hadisə qərar verir: düzgün cavab / "Bilirəm" → öyrənilib, səhv / "Yenidən məşq" → təkrar
export function wordCategory(s) {
  if (!s) return "new";
  const events = [
    [s.lastC, "learned"],
    [s.lastW, "review"],
    [s.statusAt, s.status],
  ].filter(([t, v]) => t && v);
  if (!events.length) return "new";
  return events.sort((a, b) => b[0] - a[0])[0][1];
}

// İndiyədək öyrənilmiş bütün sözlər (bugünkülər də daxil). Sonradan səhv edilib təkrara düşən söz də sayılır.
export function learnedTotal(user) {
  const set = new Set(Object.values(user?.days ?? {}).flatMap((d) => d?.learned ?? []));
  for (const [de, s] of Object.entries(user?.words ?? {})) {
    if (s && (s.c > 0 || s.status === "learned" || wordCategory(s) === "learned")) set.add(de);
  }
  return set.size;
}

// Təkrar edilməli sözlər
export function reviewWords(words = {}) {
  return Object.entries(words)
    .filter(([, s]) => wordCategory(s) === "review")
    .sort((a, b) => (b[1].w ?? 0) - (a[1].w ?? 0))
    .map(([de, s]) => ({ de, w: 0, c: 0, ...s }));
}

export const isOnboarded = (profile) => Boolean(profile && (profile.onboarded ?? profile.goal));

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [users, setUsers] = useState(() => read(USERS_KEY, {}));
  const [email, setEmail] = useState(() => read(SESSION_KEY, null));

  // İlk yükləmədə "saxlanma vaxtı" yazılmır: əks halda boş yerli yaddaş buluddakı hesabı "köhnə" sayıb üstündən yazırdı
  const first = useRef(true);
  useEffect(() => {
    write(USERS_KEY, users);
    if (first.current) {
      first.current = false;
      return;
    }
    write("lumio_saved_at", Date.now());
  }, [users]);
  useEffect(() => {
    write(SESSION_KEY, email);
  }, [email]);

  const user = email && users[email] ? { email, arena: {}, friends: {}, words: {}, days: {}, awards: [], dialogues: {}, ...users[email] } : null;

  // Köhnə hesablarda yarış sahələri yoxdursa, əlavə et
  useEffect(() => {
    if (email && users[email] && !users[email].pid) {
      setUsers((all) => ({ ...all, [email]: { arena: { sprint: 0, memory: 0 }, friends: {}, ...all[email], pid: randomId() } }));
    }
  }, [email, users]);

  const update = useCallback(
    (fn) =>
      setUsers((all) => {
        if (!email || !all[email]) return all;
        const next = fn(all[email]);
        return next === all[email] ? all : { ...all, [email]: { ...next, updatedAt: Date.now() } };
      }),
    [email]
  );

  const register = async (rawEmail, password) => {
    const e = rawEmail.trim().toLowerCase();
    if (REMOTE) {
      // Serverdə hesab yarat; bu cihazda köhnə (yalnız yerli) hesab varsa, onun ulduzları köçürülür
      const r = await rpc("lumio_register", { p_email: e, p_pass: password });
      setSession(e, { token: r.token, id: r.id });
      const h = await hash(e + "::" + password);
      setUsers((all) => ({ ...all, [e]: { ...(all[e] ?? newUser(h)), passHash: h, updatedAt: Date.now() } }));
      setEmail(e);
      return;
    }
    if (users[e]) throw new Error("Bu e-poçtla artıq hesab var. “Daxil ol” bölməsindən girin.");
    const h = await hash(e + "::" + password);
    setUsers((all) => ({ ...all, [e]: { ...newUser(h), updatedAt: Date.now() } }));
    setEmail(e);
  };

  const login = async (rawEmail, password) => {
    const e = rawEmail.trim().toLowerCase();
    const h = await hash(e + "::" + password);
    if (REMOTE) {
      let r;
      try {
        r = await rpc("lumio_login", { p_email: e, p_pass: password });
      } catch (err) {
        // Hesab serverdə yoxdur, amma bu cihazda köhnə hesab var: serverə köçür
        if (err.code === "not_found" && users[e] && users[e].passHash === h) return register(e, password);
        throw err;
      }
      setSession(e, { token: r.token, id: r.id });
      const serverAt = r.state_at ? Date.parse(r.state_at) : 0;
      setUsers((all) => {
        const local = all[e];
        const pick = r.state && (!local || (local.updatedAt ?? 0) <= serverAt) ? r.state : local ?? newUser(h);
        return { ...all, [e]: { ...pick, passHash: h } };
      });
      setEmail(e);
      return;
    }
    const u = users[e];
    if (!u) throw new Error("Bu e-poçtla hesab tapılmadı. Əvvəlcə qeydiyyatdan keçin.");
    if (h !== u.passHash) throw new Error("Parol düzgün deyil. Yenidən yoxlayın.");
    setEmail(e);
  };

  const logout = () => {
    if (REMOTE && email) {
      const s = getSession(email);
      if (s) rpc("lumio_logout", { p_token: s.token }).catch(() => {});
      setSession(email, null);
    }
    setEmail(null);
  };

  // Serverdəki daha yeni vəziyyəti qəbul et (başqa cihazda oynayıbsa)
  const adopt = useCallback((e, state, at) => {
    setUsers((all) => {
      const local = all[e];
      if (!state || (local && (local.updatedAt ?? 0) >= at)) return all;
      return { ...all, [e]: { ...state, passHash: local?.passHash ?? state.passHash, updatedAt: at } };
    });
  }, []);

  // Serverə keçid: sessiya açarı olmayan köhnə girişdən çıx (yenidən daxil olanda hesab köçürülür)
  useEffect(() => {
    if (REMOTE && email && !getSession(email)) setEmail(null);
  }, [email]);

  const setProfile = (profile) => update((u) => ({ ...u, profile: { ...u.profile, ...profile } }));
  // Dostlar: { friends: {uid: {name, character, since}}, out: [uid], declined: [uid], inviteOpen, seenAt }
  const updateSocial = useCallback(
    (fn) => update((u) => ({ ...u, social: fn({ friends: {}, out: [], declined: [], ...(u.social ?? {}) }) })),
    [update]
  );
  // Öz fəaliyyət lentim (dostlar görür). id təkrarlanırsa əlavə olunmur.
  const pushFeed = useCallback(
    (id, text) =>
      update((u) => (u.feed?.some((f) => f.id === id) ? u : { ...u, feed: [{ id, text, at: Date.now() }, ...(u.feed ?? [])].slice(0, 20) })),
    [update]
  );

  // Fon, hərəkət və s. parametrlər
  const setSettings = (patch) => update((u) => ({ ...u, settings: { ...u.settings, ...patch } }));
  const addStars = (n) => update((u) => ({ ...u, stars: u.stars + n }));

  const buy = (item) =>
    update((u) => {
      if (u.owned.includes(item.id) || u.stars < item.price) return u;
      return { ...u, stars: u.stars - item.price, owned: [...u.owned, item.id], equipped: { ...u.equipped, [item.slot]: item.id } };
    });

  const toggleEquip = (item) =>
    update((u) => {
      if (!u.owned.includes(item.id)) return u;
      const on = u.equipped[item.slot] === item.id;
      // fon və çərçivə həmişə seçili qalır, aksesuarı isə çıxarmaq olar
      if (on && (item.slot === "bg" || item.slot === "frame")) return u;
      return { ...u, equipped: { ...u.equipped, [item.slot]: on ? null : item.id } };
    });

  const recordGame = (score) =>
    update((u) => ({
      ...u,
      stars: u.stars + score,
      progress: { ...u.progress, games: (u.progress?.games ?? 0) + 1, bestScore: Math.max(u.progress?.bestScore ?? 0, score) },
    }));

  // Yarış nəticəsi: ən yaxşı xal + ulduz. Qazanılan ulduz sayını qaytarır.
  const recordArena = (mode, score) => {
    const earned = starsFor(score);
    update((u) => ({
      ...u,
      stars: u.stars + earned,
      arena: { ...u.arena, [mode]: Math.max(u.arena?.[mode] ?? 0, score) },
    }));
    return earned;
  };

  // Dostla yarışın nəticəsini yadda saxla
  const recordDuel = (friend, mode, mine, theirs) => {
    const won = mine > theirs;
    update((u) => {
      const f = u.friends?.[friend.pid] ?? { wins: 0, losses: 0, ties: 0, best: {} };
      return {
        ...u,
        stars: u.stars + (won ? WIN_BONUS : 0),
        friends: {
          ...u.friends,
          [friend.pid]: {
            ...f,
            name: friend.name,
            character: friend.character,
            equipped: friend.equipped,
            wins: f.wins + (won ? 1 : 0),
            losses: f.losses + (mine < theirs ? 1 : 0),
            ties: f.ties + (mine === theirs ? 1 : 0),
            best: { ...f.best, [mode]: Math.max(f.best?.[mode] ?? 0, theirs) },
            last: { mode, mine, theirs, at: Date.now() },
          },
        },
      };
    });
  };

  // Hər cavab: söz statistikası + bugünkü göstəricilər
  const recordAnswer = useCallback(
    (de, ok) =>
      update((u) => {
        const k = todayKey();
        const now = Date.now();
        const ws = u.words?.[de] ?? { c: 0, w: 0 };
        const day = { ...emptyDay(), ...(u.days?.[k] ?? {}) };
        return {
          ...u,
          words: { ...u.words, [de]: ok ? { ...ws, c: ws.c + 1, lastC: now } : { ...ws, w: ws.w + 1, lastW: now } },
          days: {
            ...u.days,
            [k]: {
              ...day,
              correct: day.correct + (ok ? 1 : 0),
              wrong: day.wrong + (ok ? 0 : 1),
              learned: ok && !day.learned.includes(de) ? [...day.learned, de] : day.learned,
            },
          },
        };
      }),
    [update]
  );

  // Söz kartları: "Bilirəm" → learned, "Yenidən məşq" → review
  const setWordStatus = useCallback(
    (de, status) =>
      update((u) => {
        const k = todayKey();
        const ws = u.words?.[de] ?? { c: 0, w: 0 };
        const day = { ...emptyDay(), ...(u.days?.[k] ?? {}) };
        const learned = status === "learned" && !day.learned.includes(de) ? [...day.learned, de] : day.learned;
        return {
          ...u,
          words: { ...u.words, [de]: { ...ws, status, statusAt: Date.now() } },
          days: { ...u.days, [k]: { ...day, learned } },
        };
      }),
    [update]
  );

  // Nailiyyətlər: hər biri yalnız bir dəfə verilir. Yeni verilibsə true qaytarır.
  const award = useCallback(
    (id) => {
      const already = users[email]?.awards?.includes(id);
      if (already) return false;
      update((u) => (u.awards?.includes(id) ? u : { ...u, awards: [...(u.awards ?? []), id] }));
      return true;
    },
    [update, users, email]
  );

  const completeDialogue = useCallback(
    (id, correct, total) =>
      update((u) => ({
        ...u,
        dialogues: { ...u.dialogues, [id]: { done: true, correct, total, at: Date.now(), times: (u.dialogues?.[id]?.times ?? 0) + 1 } },
      })),
    [update]
  );

  // Saytda keçirilən hər aktiv dəqiqə
  const addMinute = useCallback(
    () =>
      update((u) => {
        const k = todayKey();
        const day = { ...emptyDay(), ...(u.days?.[k] ?? {}) };
        return { ...u, days: { ...u.days, [k]: { ...day, min: day.min + 1 } } };
      }),
    [update]
  );

  // Buluddan gələn vəziyyəti yerləşdir (CloudSync istifadə edir)
  // Hər hesab üçün daha yeni olan versiya qalır; yerli sessiya yoxdursa buluddakı sessiya bərpa olunur
  const hydrate = useCallback((cloudUsers, cloudSession) => {
    setUsers((local) => {
      const merged = { ...local };
      for (const [e, cu] of Object.entries(cloudUsers ?? {})) {
        const lu = local[e];
        if (!lu || (cu.updatedAt ?? cu.createdAt ?? 0) > (lu.updatedAt ?? lu.createdAt ?? 0)) merged[e] = cu;
      }
      return merged;
    });
    setEmail((cur) => cur ?? cloudSession ?? null);
  }, []);

  // Göndərilən dəvətlər: kod → { mode, score, seed, at, done }
  const recordSent = useCallback(
    (code, info) =>
      update((u) => (u.sent?.[code] ? u : { ...u, sent: { ...u.sent, [code]: { ...info, at: Date.now() } } })),
    [update]
  );
  const markSentDone = useCallback(
    (code, result) => update((u) => ({ ...u, sent: { ...u.sent, [code]: { ...u.sent?.[code], done: true, result } } })),
    [update]
  );

  // Eyni cihazdakı bütün uşaqlar (liderlər cədvəli üçün)
  const players = Object.entries(users)
    .filter(([, u]) => u.profile)
    .map(([e, u]) => ({ key: e, me: e === email, name: u.profile.name, character: u.profile.character, equipped: u.equipped, arena: u.arena ?? {} }));

  // Dostun nəticəsini öz siyahısında qeyd et (çağırış linki açılanda)
  const rememberFriend = (friend, mode, theirs) =>
    update((u) => {
      const f = u.friends?.[friend.pid] ?? { wins: 0, losses: 0, ties: 0, best: {} };
      return {
        ...u,
        friends: {
          ...u.friends,
          [friend.pid]: { ...f, name: friend.name, character: friend.character, equipped: friend.equipped, best: { ...f.best, [mode]: Math.max(f.best?.[mode] ?? 0, theirs) } },
        },
      };
    });

  return (
    <StoreContext.Provider
      value={{ user, users, email, hydrate, adopt, setSettings, updateSocial, pushFeed, recordSent, markSentDone, players, recordAnswer, setWordStatus, award, completeDialogue, addMinute, register, login, logout, setProfile, addStars, buy, toggleEquip, recordGame, recordArena, recordDuel, rememberFriend }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
