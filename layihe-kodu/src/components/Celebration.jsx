import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Confetti from "@/components/ui/motion-confetti";
import { useStore, todayKey, streakOf, wordCategory } from "@/lib/store";
import { useToast } from "@/components/toast/ToastProvider";
import { navigate } from "@/lib/router";

/* Bütün saytda konfetti: const celebrate = useCelebrate(); celebrate(); */
const CelebrationContext = createContext(() => {});

export function CelebrationProvider({ children }) {
  const [key, setKey] = useState(0);
  const celebrate = useCallback(() => setKey((k) => k + 1), []);
  return (
    <CelebrationContext.Provider value={celebrate}>
      {children}
      <div className="pointer-events-none fixed bottom-24 left-1/2 z-[90] lg:bottom-10" aria-hidden="true">
        <Confetti fireKey={key} showButton={false} particleCount={140} startVelocity={48} spread={140} duration={3} size={1.2} />
      </div>
    </CelebrationContext.Provider>
  );
}

export const useCelebrate = () => useContext(CelebrationContext);

/* Real hadisələrə əsaslanan nailiyyətlər və xatırlatmalar */
const WORD_MILESTONES = [10, 25, 50];
const STREAK_MILESTONES = [3, 7, 14, 30];

export function AchievementWatcher() {
  const { user, award } = useStore();
  const toast = useToast();
  const celebrate = useCelebrate();
  const warned = useRef(false);

  const goal = user?.profile?.goal;
  const today = user?.days?.[todayKey()];
  const learnedToday = today?.learned?.length ?? 0;
  const totalLearned = Object.values(user?.words ?? {}).filter((s) => wordCategory(s) === "learned").length;
  const streak = streakOf(user?.days);
  const wins = Object.values(user?.friends ?? {}).reduce((n, f) => n + (f.wins ?? 0), 0);

  useEffect(() => {
    if (!goal) return;
    const give = (id, title, description, icon) => {
      if (award(id)) {
        toast.achievement(title, { description, icon });
        celebrate();
      }
    };
    if (learnedToday >= goal.words) give(`goal-${todayKey()}`, "Bugünkü hədəfə çatdın!", `${goal.words} yeni söz öyrəndin. Sehr gut! 🎉`, "🎯");
    for (const m of WORD_MILESTONES) if (totalLearned >= m) give(`words-${m}`, `Artıq ${m} söz bilirsən!`, "Söz ehtiyatın getdikcə böyüyür 📚", "📚");
    for (const m of STREAK_MILESTONES) if (streak >= m) give(`streak-${m}`, `${m} gün ardıcıl!`, "Bir gün də buraxmadın, əla! 🔥", "🔥");
    if (wins >= 1) give("first-win", "İlk qələbən!", "Dostunu yarışda qabaqladın 🏆", "🏆");
  }, [goal, learnedToday, totalLearned, streak, wins, award, toast, celebrate]);

  // Sessiya başında bir dəfə: bugünkü hədəf tamamlanmayıbsa xatırlat
  useEffect(() => {
    if (!goal || warned.current) return;
    warned.current = true;
    const left = goal.words - learnedToday;
    if (left > 0 && !sessionStorage.getItem("lumio_goal_warned")) {
      sessionStorage.setItem("lumio_goal_warned", "1");
      toast.warning(`Bugünkü hədəfə ${left} söz qalıb`, {
        description: "Söz kartları ilə bir az məşq edək?",
        action: { label: "Başla ➜", onClick: () => navigate("/sozler") },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal]);

  return null;
}
