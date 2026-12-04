import { useEffect, useRef, useState } from "react";
import { lesson1Lines } from "@/data/videoLesson1";
import { lesson2Lines } from "@/data/videoLesson2";
import { lesson3Lines } from "@/data/videoLesson3";
import { topics } from "@/data/topics";
import { lessons } from "@/data/lessons";
import { dialogues } from "@/data/dialogues";
import { useVocabulary } from "@/lib/vocab";
import { useStore, wordCategory } from "@/lib/store";
import { getQuery, navigate } from "@/lib/router";
import { speak } from "@/lib/speech";
import Dialogue from "@/components/Dialogue";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";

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
    <ol ref={box} className="max-h-[22rem] space-y-2 overflow-y-auto rounded-[1.5rem] bg-white p-3 shadow-soft lg:absolute lg:inset-0 lg:max-h-none" aria-label="Videodakı cümlələr">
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
  const lines = { lesson1: lesson1Lines, lesson2: lesson2Lines, lesson3: lesson3Lines }[lesson?.lines] ?? null;

  const seek = (t) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = t;
    v.play().catch(() => {});
  };

  if (missing) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-[2rem] bg-gradient-to-br from-lilac-soft to-sky-soft p-6 text-center">
        <p className="font-display text-xl font-extrabold text-lilac-deep">Video tezliklə burada olacaq</p>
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
          <a href={`https://youtu.be/${lesson.youtube}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-lilac-deep shadow-soft hover:bg-lilac-soft">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#e23b3b" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8zM9.7 15.1V8.9L15.5 12z" /></svg>
            YouTube-da bax
          </a>
        )}
      </div>
      {/* siyahı videonun hündürlüyündə qalır, artığı öz içində sürüşür */}
      {lines && (
        <div className="relative lg:min-h-0">
          <Transcript lines={lines} time={time} onSeek={seek} />
        </div>
      )}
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
      <button onClick={() => navigate("/dersler")} className="rounded-full bg-white/90 px-4 py-2 font-bold text-lilac-deep shadow-soft hover:bg-white">← Bütün mövzular</button>
      <PageHeader className="mt-4" de={`${topic.code} · ${topic.de}`} title={topic.title}>
        <span className="rounded-full bg-mint-soft px-4 py-2 font-bold text-mint-deep">{learned} / {topicWords.length} söz öyrənilib</span>
      </PageHeader>

      <ol className="mt-6 grid gap-8">
        <li>
          <h2 className="mb-3 inline-flex items-center rounded-full bg-white/90 py-1 pl-1 pr-4 font-display text-xl font-semibold shadow-soft"><span className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-lilac-deep text-white">1</span>Cizgi filmə bax</h2>
          <LessonVideo key={lesson?.id} lesson={lesson} />
        </li>
        {dialogue && (
          <li>
            <h2 className="mb-3 inline-flex items-center rounded-full bg-white/90 py-1 pl-1 pr-4 font-display text-xl font-semibold shadow-soft"><span className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-lilac-deep text-white">2</span>Söhbətə qoşul</h2>
            <Dialogue dialogue={dialogue} />
          </li>
        )}
        <li>
          <h2 className="mb-3 inline-flex items-center rounded-full bg-white/90 py-1 pl-1 pr-4 font-display text-xl font-semibold shadow-soft"><span className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-lilac-deep text-white">{dialogue ? 3 : 2}</span>Yeni sözlər</h2>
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
              <a href={`#/sozler?t=${topic.id}`} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white shadow-pop">Söz kartları ilə öyrən</a>
              <a href="#/oyunlar" className="rounded-full bg-sun px-6 py-3 font-display font-semibold text-ink">Oyunla yoxla</a>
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
          <PageHeader de="Die Lektionen" title="Dərslər" sub="Hər mövzuda cizgi film, dialoq, yeni sözlər və oyun var. Mövzular bir-birinin ardınca açılır." />
          <h2 className="mt-8 inline-block rounded-full bg-white/90 px-4 py-1.5 text-xl font-bold shadow-soft">Açıq mövzular</h2>
          <ol className="mt-4 grid gap-4 md:grid-cols-2">
            {topics.filter((t) => t.ready).map((t) => {
              const tw = words.filter((w) => w.topic === t.id);
              const learned = tw.filter((w) => wordCategory(user.words?.[w.label]) === "learned").length;
              const lesson = lessons.find((l) => l.topicId === t.id);
              return (
                <li key={t.id}>
                  <button onClick={() => navigate(`/dersler?t=${t.id}`)} className="group flex h-full w-full flex-col overflow-hidden rounded-[2rem] bg-white text-left shadow-soft ring-2 ring-lilac/30 transition hover:-translate-y-1 hover:ring-lilac-deep">
                    {lesson?.thumb && <img src={lesson.thumb} alt="" className="aspect-[16/7] w-full object-cover transition duration-500 group-hover:scale-105" />}
                    <span className="flex flex-1 flex-col p-5">
                      <span className="text-sm font-extrabold tracking-wider text-lilac-deep">{t.code} · {t.de}</span>
                      <span className="block font-display text-2xl font-semibold">{t.title}</span>
                      {tw.length > 0 && (
                        <span className="mt-3 flex items-center gap-3">
                          <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-cream"><span className="block h-full rounded-full bg-mint-deep" style={{ width: `${(learned / tw.length) * 100}%` }} /></span>
                          <span className="text-sm font-bold text-ink-soft">{learned}/{tw.length} söz</span>
                        </span>
                      )}
                      <span className="mt-4 w-fit rounded-full bg-lilac-deep px-5 py-2 font-bold text-white">Başla →</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <h2 className="mt-10 inline-block rounded-full bg-white/90 px-4 py-1.5 text-xl font-bold shadow-soft">Tezliklə</h2>
          <ol className="mt-4 flex flex-wrap gap-2.5">
            {topics.filter((t) => !t.ready).map((t) => (
              <li key={t.id} className="flex items-center gap-2 rounded-full bg-white/90 py-1.5 pl-1.5 pr-4 shadow-soft">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-xl" aria-hidden="true">{t.emoji}</span>
                <span className="font-display font-semibold">{t.title}</span>
                <span className="text-sm font-bold text-sky-deep">{t.de}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
