import { useEffect, useRef, useState } from "react";
import { lesson1Lines } from "@/data/videoLesson1";
import { lesson2Lines } from "@/data/videoLesson2";
import { topics } from "@/data/topics";
import { lessons } from "@/data/lessons";
import { dialogues } from "@/data/dialogues";
import { useVocabulary } from "@/lib/vocab";
import { useStore, wordCategory } from "@/lib/store";
import { getQuery, navigate } from "@/lib/router";
import { speak } from "@/lib/speech";
import Dialogue from "@/components/Dialogue";
import { cn } from "@/lib/utils";

// Videodakı cümlələr: video oynadıqca danışılan cümlə işıqlanır, cümləyə basanda video ora keçir
function Transcript({ lines, time, onSeek }) {
  const box = useRef(null);
  const activeIdx = lines.findIndex((l) => time >= l.start && time < l.end);
  useEffect(() => {
    if (activeIdx < 0 || !box.current) return;
    const el = box.current.querySelector(`[data-i="${activeIdx}"]`);
    if (el) box.current.scrollTo({ top: el.offsetTop - box.current.clientHeight / 2 + el.clientHeight / 2, behavior: "smooth" });
  }, [activeIdx]);
  return (
    <ol ref={box} className="relative max-h-[22rem] space-y-2 overflow-y-auto rounded-[1.5rem] bg-white p-3 shadow-soft lg:max-h-none lg:h-full" aria-label="Videodakı cümlələr">
      {lines.map((l, i) => {
        const on = i === activeIdx;
        const leo = l.speaker === "leo";
        return (
          <li key={l.id} data-i={i}>
            <button
              onClick={() => onSeek(l.start)}
              aria-current={on ? "true" : undefined}
              className={cn(
                "flex w-full items-start gap-2.5 rounded-2xl px-3 py-2 text-left transition",
                on ? (leo ? "bg-sky-soft ring-2 ring-sky" : "bg-rose-soft ring-2 ring-rose") : "hover:bg-cream"
              )}
            >
              <img src={`characters/${l.speaker}.webp`} alt="" className={cn("mt-0.5 h-8 w-8 shrink-0 rounded-full", leo ? "bg-sky-soft" : "bg-rose-soft")} />
              <span className="min-w-0">
                <span className={cn("block font-display text-base font-extrabold leading-snug", leo ? "text-sky-deep" : "text-rose-deep")}>{l.text}</span>
                <span className="block text-xs font-semibold text-ink-soft">{l.tr}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function LessonVideo({ lesson }) {
  const video = useRef(null);
  const [time, setTime] = useState(0);
  const [missing, setMissing] = useState(!lesson?.video);
  const lines = { lesson1: lesson1Lines, lesson2: lesson2Lines }[lesson?.lines] ?? null;

  const seek = (t) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = t;
    v.play().catch(() => {});
  };

  if (missing) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-[2rem] bg-gradient-to-br from-lilac-soft to-sky-soft p-6 text-center">
        <p className="font-display text-xl font-extrabold text-lilac-deep">🎬 Video tezliklə burada olacaq</p>
        {lesson?.youtube && (
          <a href={`https://youtu.be/${lesson.youtube}`} target="_blank" rel="noreferrer" className="mt-3 font-bold text-lilac-deep underline">
            YouTube-da bax
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-4", lines && "lg:grid-cols-[1fr_19rem]")}>
      <div>
        <video
          ref={video}
          controls
          playsInline
          preload="metadata"
          poster={lesson.thumb}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onError={() => setMissing(true)}
          className="aspect-video w-full rounded-[2rem] bg-ink shadow-soft"
        >
          <source src={lesson.video} type="video/mp4" />
        </video>
        {lesson.youtube && (
          <a href={`https://youtu.be/${lesson.youtube}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-bold text-lilac-deep hover:underline">
            YouTube-da da bax ➜
          </a>
        )}
      </div>
      {lines && <Transcript lines={lines} time={time} onSeek={seek} />}
    </div>
  );
}

function LessonDetail({ topic }) {
  const { user } = useStore();
  const { words } = useVocabulary();
  const lesson = lessons.find((l) => l.topicId === topic.id) ?? lessons.find((l) => l.topic === topic.title);
  const dialogue = dialogues[topic.id];
  const topicWords = words.filter((w) => w.topic === topic.id);
  const learned = topicWords.filter((w) => wordCategory(user.words?.[w.label]) === "learned").length;

  return (
    <div>
      <button onClick={() => navigate("/dersler")} className="rounded-full px-4 py-2 font-bold text-ink-soft hover:bg-lilac-soft">← Bütün mövzular</button>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold tracking-wider text-lilac-deep">{topic.code}</p>
          <h1 className="text-3xl font-bold sm:text-4xl">{topic.emoji} {topic.title} <span className="text-sky-deep">· {topic.de}</span></h1>
        </div>
        <span className="rounded-full bg-mint-soft px-4 py-2 font-bold text-mint-deep">{learned} / {topicWords.length} söz öyrənilib</span>
      </div>

      <ol className="mt-6 grid gap-8">
        <li>
          <h2 className="mb-3 font-display text-xl font-semibold"><span className="mr-2 rounded-full bg-lilac-deep px-2.5 py-0.5 text-white">1</span>Cizgi filmə bax</h2>
          <LessonVideo key={lesson?.id} lesson={lesson} />
        </li>
        {dialogue && (
          <li>
            <h2 className="mb-3 font-display text-xl font-semibold"><span className="mr-2 rounded-full bg-lilac-deep px-2.5 py-0.5 text-white">2</span>Söhbətə qoşul</h2>
            <Dialogue dialogue={dialogue} />
          </li>
        )}
        <li>
          <h2 className="mb-3 font-display text-xl font-semibold"><span className="mr-2 rounded-full bg-lilac-deep px-2.5 py-0.5 text-white">{dialogue ? 3 : 2}</span>Yeni sözlər</h2>
          <div className="rounded-[2rem] bg-white p-5 shadow-soft">
            <ul className="grid gap-2 sm:grid-cols-2">
              {topicWords.map((w) => (
                <li key={w.id}>
                  <button onClick={() => speak(w.label)} className="flex w-full items-center gap-3 rounded-2xl bg-cream px-4 py-3 text-left hover:bg-sky-soft">
                    <span className="text-2xl">{w.emoji}</span>
                    <span className="flex-1">
                      <span className="block font-display text-lg font-semibold text-sky-deep">{w.label} 🔊</span>
                      <span className="text-sm text-ink-soft">{w.az}</span>
                    </span>
                    {wordCategory(user.words?.[w.label]) === "learned" && <span className="text-mint-deep">✓</span>}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={`#/sozler?t=${topic.id}`} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop">🃏 Söz kartları ilə öyrən</a>
              <a href="#/oyunlar" className="rounded-full bg-sun px-6 py-3 font-display font-semibold text-ink">🎮 Oyunla yoxla</a>
            </div>
          </div>
        </li>
      </ol>
    </div>
  );
}

export default function Lessons() {
  const { words } = useVocabulary();
  const { user } = useStore();
  const id = getQuery("t");
  const topic = topics.find((t) => t.id === id && t.ready);

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {topic ? (
        <LessonDetail topic={topic} />
      ) : (
        <>
          <h1 className="text-3xl font-bold text-lilac-deep sm:text-4xl">Dərslər</h1>
          <p className="mt-1 text-ink-soft">Mövzular bir-birinin ardınca açılır. Hər mövzuda cizgi film, dialoq, yeni sözlər və oyun var.</p>
          <ol className="mt-8 grid gap-4">
            {topics.map((t, i) => {
              const tw = words.filter((w) => w.topic === t.id);
              const learned = tw.filter((w) => wordCategory(user.words?.[w.label]) === "learned").length;
              return (
                <li key={t.id}>
                  <button
                    onClick={() => t.ready && navigate(`/dersler?t=${t.id}`)}
                    disabled={!t.ready}
                    className={cn(
                      "flex w-full items-center gap-4 rounded-[1.75rem] p-4 text-left shadow-soft ring-2 transition sm:p-5",
                      t.ready ? "bg-white ring-lilac/40 hover:-translate-y-0.5 hover:ring-lilac-deep" : "cursor-not-allowed bg-white/60 ring-transparent"
                    )}
                  >
                    <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl", t.ready ? "bg-lilac-soft" : "bg-cream grayscale")}>{t.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="text-xs font-extrabold tracking-wider text-lilac-deep">{t.code} · {i + 1}-ci mövzu</span>
                      <span className="block font-display text-xl font-semibold">{t.title} <span className="text-sky-deep">· {t.de}</span></span>
                      {tw.length > 0 && (
                        <span className="mt-1.5 flex items-center gap-2">
                          <span className="h-2 w-32 overflow-hidden rounded-full bg-cream"><span className="block h-full rounded-full bg-mint-deep" style={{ width: `${(learned / tw.length) * 100}%` }} /></span>
                          <span className="text-xs font-bold text-ink-soft">{learned}/{tw.length} söz</span>
                        </span>
                      )}
                    </span>
                    <span className={cn("shrink-0 rounded-full px-3 py-1 text-sm font-bold", t.ready ? "bg-mint-soft text-mint-deep" : "bg-cream text-ink-soft")}>
                      {t.ready ? "Başla ➜" : "🔒 Tezliklə"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}
