import { useRoute } from "@/lib/router";
import { savePending, hasPending, getIncomingCode, captureFriendCode, peekFriendCode } from "@/lib/challenge";
import { useEffect } from "react";
import Backdrop from "@/components/bg/Backdrop";
import Friends from "@/pages/Friends";
import Backgrounds from "@/pages/Backgrounds";
import Alphabet from "@/pages/Alphabet";
import Grammar from "@/pages/Grammar";
import About from "@/pages/About";
import PageVoice from "@/components/PageVoice";
import { setVoicePref } from "@/lib/speech";
import { DEFAULT_BG } from "@/data/backgrounds";
import { useStore, isOnboarded } from "@/lib/store";
import { useActivityTimer } from "@/lib/useActivityTimer";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { AchievementWatcher } from "@/components/Celebration";
import Home from "@/pages/Home";
import Auth from "@/pages/Auth";
import Onboarding from "@/pages/Onboarding";
import ChooseAvatar from "@/pages/ChooseAvatar";
import Dashboard from "@/pages/Dashboard";
import Lessons from "@/pages/Lessons";
import Vocabulary from "@/pages/Vocabulary";
import Games from "@/pages/Games";
import Arena from "@/pages/Arena";
import Wardrobe from "@/pages/Wardrobe";
import AskAI from "@/pages/AskAI";
import Admin from "@/pages/Admin";
import ComingSoon from "@/pages/ComingSoon";

const routes = {
  "/": () => <Home />,
  "/kabinet": () => <Dashboard />,
  "/dersler": () => <Lessons />,
  "/sozler": () => <Vocabulary />,
  "/oyunlar": () => <Games />,
  "/yaris": () => <Arena />,
  "/qarderob": () => <Wardrobe />,
  "/soru": () => <AskAI />,
  "/admin": () => <Admin />,
  "/dostlar": () => <Friends />,
  "/fon": () => <Backgrounds />,
  "/elifba": () => <Alphabet />,
  "/qrammatika": () => <Grammar />,
  "/haqqimizda": () => <About />,
};

export default function App() {
  const path = useRoute();
  const { user } = useStore();
  const ready = isOnboarded(user?.profile);
  useActivityTimer(Boolean(user && ready));
  const motion = user?.settings?.motion !== false;
  setVoicePref({ de: user?.settings?.voiceDe ?? null, az: user?.settings?.voiceAz ?? null });
  useEffect(() => {
    document.documentElement.classList.toggle("no-motion", !motion);
  }, [motion]);

  // Dostluq linki ilə gəlibsə: kodu yadda saxla, daxil olandan sonra "Dostlar" açılır
  captureFriendCode();
  // Dəvət linki ilə gəlibsə: dəvəti yadda saxla (qeydiyyatdan sonra yarış meydanı açılır)
  const code = getIncomingCode();
  if (code && !hasPending()) savePending(code);
  if (code && window.location.hash.startsWith("#c-")) window.history.replaceState(null, "", "#/yaris");

  // 1) Daxil olmayıb → Giriş / Qeydiyyat
  if (!user) return <Auth />;
  // 2) Qeydiyyat sehrbazı tamamlanmayıb → 5 addım
  if (!ready) return <Onboarding />;

  // Daxil olandan sonra gözləyən çağırış varsa, yarış meydanına keç
  if (path !== "/yaris" && hasPending()) window.location.hash = "/yaris";
  else if (!window.__lumioFriendRedirected && peekFriendCode()) {
    window.__lumioFriendRedirected = true;
    if (path !== "/dostlar") window.location.hash = "/dostlar";
  }

  // Personaj dəyişmə səhifəsi öz tam ekran dizaynı ilə açılır
  if (path === "/avatar") return <ChooseAvatar />;

  const backdrop = <Backdrop bgId={user.settings?.bg ?? DEFAULT_BG} motion={motion} />;

  // 3) Sayt
  const page = routes[path] ?? (() => <ComingSoon title="Səhifə tapılmadı" />);
  return (
    <div className="flex min-h-screen flex-col">
      {backdrop}
      <PageVoice path={path} enabled={user.settings?.pageVoice !== false} />
      <AchievementWatcher />
      <Navbar path={path} />
      {/* alt menyu məzmunu örtməsin */}
      <main className="flex-1 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0">{page()}</main>
      {path !== "/soru" && <Footer />}
      <BottomNav path={path} />
    </div>
  );
}
