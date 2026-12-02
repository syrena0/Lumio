import { useEffect, useMemo, useRef, useState } from "react";
import { words } from "@/data/words";
import { rng, shuffleWith } from "@/lib/challenge";
import Countdown from "@/components/arena/Countdown";
import MatchBoard from "@/components/games/MatchBoard";

export const PAIRS_BOARDS = 3;
const PER_BOARD = 5;

// Xal: tez bitir və az səhv et
export const pairsScore = (seconds, misses) => Math.max(50, 600 - Math.floor(seconds) * 6 - misses * 15);

// Eyni toxum → eyni sözlər və eyni sıra (dostlar eyni lövhələrlə yarışır)
function buildBoards(seed) {
  const rand = rng(seed);
  const pool = shuffleWith(words, rand);
  return [...Array(PAIRS_BOARDS)].map((_, b) => {
    const chosen = pool.slice(b * PER_BOARD, (b + 1) * PER_BOARD);
    const pairs = chosen.map((w) => ({ key: w.de, left: { label: w.de }, right: { label: w.az }, word: w.de }));
    return { pairs, rightOrder: shuffleWith(pairs.map((p) => p.key), rand) };
  });
}

export default function Pairs({ seed, onFinish }) {
  const boards = useMemo(() => buildBoards(seed), [seed]);
  const [started, setStarted] = useState(false);
  const [board, setBoard] = useState(0);
  const [misses, setMisses] = useState(0);
  const [sec, setSec] = useState(0);
  const t0 = useRef(0);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    if (!started) return;
    t0.current = Date.now();
    const t = setInterval(() => setSec((Date.now() - t0.current) / 1000), 100);
    return () => clearInterval(t);
  }, [started]);

  const boardDone = ({ misses: m }) => {
    const total = misses + m;
    setMisses(total);
    if (board + 1 < boards.length) setBoard(board + 1);
    else {
      const s = (Date.now() - t0.current) / 1000;
      finishRef.current({ score: pairsScore(s, total), seconds: Math.round(s), misses: total });
    }
  };

  if (!started) return <Countdown onDone={() => setStarted(true)} />;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <span className="font-display text-4xl font-extrabold tabular-nums text-lilac-deep">⏱ {sec.toFixed(1)}</span>
        <span className="flex gap-2 text-sm font-bold">
          <span className="rounded-full bg-lilac-soft px-3 py-1.5 text-lilac-deep">Lövhə {board + 1}/{boards.length}</span>
          <span className="rounded-full bg-rose-soft px-3 py-1.5 text-rose-deep">✗ {misses}</span>
        </span>
      </div>
      <p className="mt-1 text-sm font-semibold text-ink-soft">Soldakı alman sözünü sağdakı Azərbaycanca tərcüməsi ilə birləşdir.</p>
      <div key={board} className="mt-5 animate-pop-in">
        <MatchBoard pairs={boards[board].pairs} rightOrder={boards[board].rightOrder} onDone={boardDone} leftTitle="Almanca" rightTitle="Azərbaycanca" />
      </div>
    </div>
  );
}
