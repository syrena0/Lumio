import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { speak } from "@/lib/speech";
import { listen } from "@/lib/listen";
import { useToast } from "@/components/toast/ToastProvider";
import { useCelebrate } from "@/components/Celebration";
import { CharacterAvatar } from "@/components/kit";
import Avatar from "@/components/Avatar";
import { cn } from "@/lib/utils";

const STARS_FOR_DIALOGUE = 3;
const speakers = {
  leo: { name: "Leo", bubble: "bg-sky-soft text-ink ring-sky", label: "text-sky-deep" },
  mia: { name: "Mia", bubble: "bg-rose-soft text-ink ring-rose", label: "text-rose-deep" },
};
const langName = { de: "Almanca", az: "Azərbaycanca" };
const langFlag = { de: "🇩🇪", az: "🇦🇿" };

// Köhnə formatı da qəbul et: { de, az } → { text, lang: "de", tr }
const asLine = (s) => (s.text ? s : { ...s, text: s.de, lang: "de", tr: s.az });

const norm = (s) =>
  s.toLowerCase().replace(/ß/g, "ss").replace(/[.,!?¿¡'’"…-]/g, " ").replace(/\s+/g, " ").trim();

// Sözlərin üst-üstə düşmə nisbəti (0..1)
function similarity(a, b) {
  const A = norm(a).split(" ").filter(Boolean);
  const B = norm(b).split(" ").filter(Boolean);
  if (!A.length || !B.length) return 0;
  const hits = A.filter((w) => B.includes(w)).length;
  return hits / Math.max(A.length, B.length);
}

function playLine(step) {
  speak(step.text, step.lang === "az" ? "az-AZ" : "de-DE");
}

function Bubble({ step, showTr, onToggleTr, onPractice, practice }) {
  const sp = speakers[step.speaker];
  const isLeo = step.speaker === "leo";
  return (
    <li className={cn("flex animate-pop-in items-end gap-3", !isLeo && "flex-row-reverse")}>
      <CharacterAvatar who={step.speaker} className="h-11 w-11 shrink-0 ring-4" />
      <div className={cn("max-w-[85%] rounded-3xl px-5 py-3 ring-2 sm:max-w-[75%]", sp.bubble, isLeo ? "rounded-bl-md" : "rounded-br-md")}>
        <p className={cn("text-xs font-extrabold uppercase tracking-wider", sp.label)}>
          {sp.name} <span className="font-bold opacity-60">· {langName[step.lang]}</span>
        </p>
        <p className="mt-0.5 font-display text-xl font-extrabold leading-snug">
          {step.emoji && <span className="mr-1.5" aria-hidden="true">{step.emoji}</span>}
          {step.text}
        </p>
        {showTr && step.tr && (
          <p className="mt-1 rounded-xl bg-white/70 px-3 py-1.5 text-sm font-semibold text-ink-soft">
            {langFlag[step.lang === "de" ? "az" : "de"]} {step.tr}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button onClick={() => playLine(step)} className="rounded-full bg-white px-3 py-1 text-xs font-bold hover:bg-cream" aria-label={`Dinlə: ${step.text}`}>
            🔊 Təkrar dinlə
          </button>
          <button onClick={onToggleTr} aria-expanded={showTr} className="rounded-full bg-white px-3 py-1 text-xs font-bold hover:bg-cream">
            {showTr ? "Tərcüməni bağla" : "Tərcümə"}
          </button>
          {step.lang === "de" && (
            <button onClick={onPractice} className="rounded-full bg-white px-3 py-1 text-xs font-bold hover:bg-cream" aria-label={`Tələffüz məşqi: ${step.text}`}>
              {practice?.state === "listening" ? "🎙️ Dinləyirəm…" : "🎤 Sən de"}
            </button>
          )}
        </div>
        {practice?.state === "result" && (
          <p className={cn("mt-2 rounded-xl px-3 py-1.5 text-sm font-bold", practice.ok ? "bg-mint-soft text-mint-deep" : "bg-sun-soft text-sun-deep")} role="status">
            {practice.ok ? "Əla tələffüz! 🌟" : `Bir də de. Mən belə eşitdim: “${practice.heard}”`}
          </p>
        )}
        {practice?.state === "recorded" && (
          <div className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-sm font-bold">
            Öz səsinə qulaq as:
            <audio src={practice.url} controls className="mt-1 h-9 w-full" />
          </div>
        )}
      </div>
    </li>
  );
}

export default function Dialogue({ dialogue }) {
  const { user, completeDialogue, addStars, recordAnswer } = useStore();
  const toast = useToast();
  const celebrate = useCelebrate();
  const name = user.profile.name;
  const fill = (s) => s.replaceAll("{name}", name);

  const steps = dialogue.steps.map((s) =>
    s.type === "line"
      ? (({ text, tr, ...rest }) => ({ ...rest, text: fill(text), tr: fill(tr ?? "") }))(asLine(s))
      : { ...s, options: s.options.map((o) => ({ ...o, de: fill(o.de), az: fill(o.az ?? "") })) }
  );

  const [pos, setPos] = useState(0); // növbəti göstəriləcək addım
  const [log, setLog] = useState([]); // göstərilmiş: { kind: "line", step } | { kind: "me", text, az }
  const [typing, setTyping] = useState(false);
  const [trOpen, setTrOpen] = useState({});
  const [allTr, setAllTr] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [typed, setTyped] = useState("");
  const [firstTry, setFirstTry] = useState({}); // seq → true/false
  const [practice, setPractice] = useState({});
  const [finished, setFinished] = useState(false);
  const end = useRef(null);
  const timer = useRef(null);

  const current = steps[pos];
  const doneBefore = user.dialogues?.[dialogue.id];

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [log, typing, feedback]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const finish = (ft) => {
    setFinished(true);
    const choices = steps.filter((s) => s.type === "choice").length;
    const correct = Object.values(ft).filter(Boolean).length;
    completeDialogue(dialogue.id, correct, choices);
    addStars(STARS_FOR_DIALOGUE);
    toast.achievement("Dialoq tamamlandı!", { description: `${correct}/${choices} cavab ilk cəhddə düzgün · +${STARS_FOR_DIALOGUE} ⭐`, icon: "💬" });
    celebrate();
  };

  const next = () => {
    if (typing || !current || current.type !== "line") return;
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setLog((l) => [...l, { kind: "line", step: current }]);
      playLine(current);
      const np = pos + 1;
      setPos(np);
      if (np >= steps.length) finish(firstTry);
    }, 650);
  };

  const answer = (opt) => {
    if (!current || current.type !== "choice") return;
    const seq = current.seq;
    const correctOpt = current.options.find((o) => o.correct);
    const ok = typeof opt === "string" ? similarity(opt, correctOpt.de) >= 0.6 : opt.correct;
    if (!(seq in firstTry)) setFirstTry((f) => ({ ...f, [seq]: ok }));
    if (current.word) recordAnswer(current.word, ok);

    if (ok) {
      const text = typeof opt === "string" ? opt : opt.de;
      setFeedback({ ok: true, text: "Düzdür! Sehr gut! 🎉" });
      setLog((l) => [...l, { kind: "me", text, az: correctOpt.az }]);
      speak(current.word && current.word !== "Ich heiße …" ? current.word : correctOpt.de);
      setTyped("");
      const ft = seq in firstTry ? firstTry : { ...firstTry, [seq]: ok };
      setTimeout(() => {
        setFeedback(null);
        const np = pos + 1;
        setPos(np);
        if (np >= steps.length) finish(ft);
      }, 900);
    } else {
      const hint = typeof opt === "string" ? "Az qala düz idi! Variantlara bir də bax 😉" : opt.hint;
      setFeedback({ ok: false, text: `Bir də yoxla! ${hint ?? ""}` });
    }
  };

  const doPractice = (step) => {
    setPractice((p) => ({ ...p, [step.seq]: { state: "listening" } }));
    listen({
      lang: "de-DE",
      onResult: ({ text, alternatives }) => {
        const alts = alternatives ?? [text];
        const best = alts.sort((x, y) => similarity(y, step.text) - similarity(x, step.text))[0];
        const ok = similarity(best, step.text) >= 0.6;
        setPractice((p) => ({ ...p, [step.seq]: { state: "result", ok, heard: best } }));
      },
      onRecording: ({ url }) => setPractice((p) => ({ ...p, [step.seq]: { state: "recorded", url } })),
      onError: (code) => {
        setPractice((p) => ({ ...p, [step.seq]: null }));
        if (code === "no_speech") toast.warning("Səsini eşidə bilmədim", { description: "Bir az ucadan de və yenidən cəhd et." });
        else if (code === "not_granted" || code === "not-allowed")
          toast.info("Mikrofona icazə yoxdur", { description: "Brauzerdə mikrofon icazəsini aç və yenidən cəhd et." });
        else toast.info("Bu brauzerdə tələffüz məşqi işləmir", { description: "Chrome və ya Edge brauzerində yoxla." });
      },
      onEnd: () => setPractice((p) => (p[step.seq]?.state === "listening" ? { ...p, [step.seq]: null } : p)),
    });
  };

  const replay = () => {
    clearTimeout(timer.current);
    setPos(0);
    setLog([]);
    setTyping(false);
    setFeedback(null);
    setFirstTry({});
    setPractice({});
    setFinished(false);
  };

  const nextSpeaker = current?.type === "line" ? current.speaker : null;
  const lines = steps.length;

  return (
    <div className="rounded-[2rem] bg-white p-5 shadow-soft sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-bold text-lilac-deep">💬 {dialogue.title}</h3>
          <p className="text-sm font-semibold text-ink-soft">
            Addım {Math.min(pos, steps.length)} / {lines}
            {doneBefore && <span className="ml-2 rounded-full bg-mint-soft px-2 py-0.5 text-xs font-extrabold text-mint-deep">✓ Tamamlanıb · {doneBefore.times} dəfə</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setAllTr((v) => !v)} aria-pressed={allTr} className={cn("rounded-full px-4 py-2 text-sm font-bold ring-2", allTr ? "bg-lilac-deep text-white ring-lilac-deep" : "bg-white ring-lilac/30")}>
            Bütün tərcümələr
          </button>
          <button onClick={replay} className="rounded-full bg-white px-4 py-2 text-sm font-bold ring-2 ring-lilac/30 hover:bg-lilac-soft">↺ Yenidən başla</button>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-cream">
        <div className="h-full rounded-full bg-gradient-to-r from-sky to-rose transition-all duration-500" style={{ width: `${(pos / steps.length) * 100}%` }} />
      </div>

      <ol className="mt-5 max-h-[28rem] space-y-4 overflow-y-auto px-1 py-2" aria-label="Dialoq">
        {log.length === 0 && !typing && (
          <li className="py-6 text-center font-semibold text-ink-soft">“Dialoqu başlat” düyməsinə bas və Leo ilə Mianın söhbətinə qulaq as 👇</li>
        )}
        {log.map((m, k) =>
          m.kind === "line" ? (
            <Bubble
              key={k}
              step={m.step}
              showTr={allTr || trOpen[m.step.seq]}
              onToggleTr={() => setTrOpen((t) => ({ ...t, [m.step.seq]: !t[m.step.seq] }))}
              onPractice={() => doPractice(m.step)}
              practice={practice[m.step.seq]}
            />
          ) : (
            <li key={k} className="flex animate-pop-in flex-row-reverse items-end gap-3">
              <Avatar size={44} />
              <div className="max-w-[75%] rounded-3xl rounded-br-md bg-lilac-deep px-5 py-3 text-white">
                <p className="text-xs font-extrabold uppercase tracking-wider text-white/70">{name} · Sən</p>
                <p className="font-display text-xl font-semibold">{m.text}</p>
                {allTr && m.az && <p className="mt-1 text-sm text-white/80">🇦🇿 {m.az}</p>}
              </div>
            </li>
          )
        )}
        {typing && nextSpeaker && (
          <li className={cn("flex items-end gap-3", nextSpeaker === "mia" && "flex-row-reverse")} aria-label={`${speakers[nextSpeaker].name} yazır`}>
            <CharacterAvatar who={nextSpeaker} className="h-11 w-11 ring-4" />
            <span className={cn("flex gap-1 rounded-3xl px-5 py-4 ring-2", speakers[nextSpeaker].bubble)}>
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-2.5 w-2.5 animate-bounce rounded-full bg-ink/40" style={{ animationDelay: `${d * 0.15}s` }} />
              ))}
            </span>
          </li>
        )}
        <li ref={end} aria-hidden="true" />
      </ol>

      {/* İdarəetmə */}
      <div className="mt-4 border-t border-lilac/15 pt-4">
        {finished ? (
          <div className="text-center">
            <p className="font-display text-2xl font-bold text-mint-deep">🎉 Dialoq tamamlandı! +{STARS_FOR_DIALOGUE} ⭐</p>
            <button onClick={replay} className="mt-3 rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop">↺ Dialoqu təkrarla</button>
          </div>
        ) : current?.type === "choice" ? (
          <div>
            <p className="font-display text-lg font-semibold">{current.prompt}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {current.options.map((o) => (
                <button key={o.de} onClick={() => answer(o)} className="rounded-2xl bg-lilac-soft px-4 py-3 text-left font-display text-lg font-semibold text-lilac-deep ring-2 ring-lilac/40 transition hover:-translate-y-0.5 hover:ring-lilac-deep">
                  {o.de}
                  {allTr && o.az && <span className="block text-sm font-semibold text-ink-soft">{o.az}</span>}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (typed.trim()) answer(typed.trim());
              }}
              className="mt-3 flex gap-2"
            >
              <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="…və ya cavabını özün almanca yaz" className="min-w-0 flex-1 rounded-full border-2 border-lilac/30 px-4 py-2.5 font-semibold outline-none focus:border-lilac-deep" aria-label="Cavabını yaz" />
              <button className="rounded-full bg-lilac-deep px-5 font-display font-semibold text-white">Göndər</button>
            </form>
            {feedback && (
              <p className={cn("mt-3 animate-pop-in rounded-2xl px-4 py-2.5 font-bold", feedback.ok ? "bg-mint-soft text-mint-deep" : "bg-rose-soft text-rose-deep")} role="status">
                {feedback.text}
              </p>
            )}
          </div>
        ) : (
          <div className="flex justify-center">
            <button onClick={next} disabled={typing} className="rounded-full bg-lilac-deep px-8 py-3.5 font-display text-lg font-semibold text-white shadow-pop transition hover:-translate-y-0.5 disabled:opacity-60">
              {pos === 0 ? "▶ Dialoqu başlat" : "Növbəti ➜"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
