import { useEffect, useMemo, useRef, useState } from "react";
import {
  BLOCK1,
  BLOCK2,
  BLOCK3,
  TOTAL_SECONDS,
  levelForDay,
  wordsForDay,
  type Exercise,
} from "./content";

const B1_END = 120_000;
const B2_END = 180_000;
const TOTAL_MS = TOTAL_SECONDS * 1000;

type Current = { ex: Exercise; index: number; block: 1 | 2 | 3; total: number };

function currentExercise(ms: number): Current {
  if (ms < B1_END) {
    const i = Math.min(BLOCK1.length - 1, Math.floor(ms / 15_000));
    return { ex: BLOCK1[i], index: i, block: 1, total: BLOCK1.length };
  }
  if (ms < B2_END) {
    const i = Math.min(BLOCK2.length - 1, Math.floor((ms - B1_END) / 15_000));
    return { ex: BLOCK2[i], index: i, block: 2, total: BLOCK2.length };
  }
  const i = Math.min(BLOCK3.length - 1, Math.floor((ms - B2_END) / 10_000));
  return { ex: BLOCK3[i], index: i, block: 3, total: BLOCK3.length };
}

function fmt(ms: number): string {
  const left = Math.max(0, Math.ceil((TOTAL_MS - ms) / 1000));
  const m = Math.floor(left / 60);
  const s = left % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function Session({
  day,
  initialMs,
  initialAttempts,
  onProgress,
  onComplete,
  onExit,
}: {
  day: number;
  initialMs: number;
  initialAttempts: number;
  onProgress: (ms: number, attempts: number) => void;
  onComplete: () => void;
  onExit: () => void;
}) {
  const [ms, setMs] = useState(initialMs);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  const msRef = useRef(initialMs);
  const attemptsRef = useRef(initialAttempts);
  const runningSince = useRef<number | null>(null);
  const finished = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastAudio = useRef<string | null>(null);

  const cur = useMemo(() => currentExercise(ms), [ms]);
  const level = levelForDay(day);
  const words = useMemo(
    () => (cur.block === 3 ? wordsForDay(cur.ex, day, level) : []),
    [cur, day, level],
  );
  const wordIndex = cur.block === 3 ? Math.floor(ms / 3000) % Math.max(1, words.length) : 0;

  // Klokke: teller bare aktiv tid mens appen er synlig.
  useEffect(() => {
    const commit = () => {
      if (runningSince.current !== null) {
        msRef.current += performance.now() - runningSince.current;
        runningSince.current = null;
      }
    };
    const resume = () => {
      if (runningSince.current === null && !finished.current) {
        runningSince.current = performance.now();
      }
    };

    if (document.visibilityState === "visible") resume();

    const onVis = () => {
      if (document.visibilityState === "visible") {
        setPaused(false);
        resume();
      } else {
        commit();
        setPaused(true);
        setMs(msRef.current);
        onProgress(msRef.current, attemptsRef.current);
      }
    };

    const id = window.setInterval(() => {
      if (runningSince.current === null) return;
      const now = performance.now();
      const total = msRef.current + (now - runningSince.current);
      if (total >= TOTAL_MS) {
        msRef.current = TOTAL_MS;
        runningSince.current = null;
        setMs(TOTAL_MS);
        if (!finished.current) {
          finished.current = true;
          onComplete();
        }
        return;
      }
      setMs(total);
    }, 200);

    const persist = window.setInterval(() => {
      onProgress(msRef.current, attemptsRef.current);
    }, 3000);

    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(id);
      window.clearInterval(persist);
      commit();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Modell-lyd når øvelsen skifter.
  useEffect(() => {
    const clip = cur.ex.audio;
    if (!clip || clip === lastAudio.current) return;
    lastAudio.current = clip;
    const src = `${import.meta.env.BASE_URL}audio/${clip}.m4a`;
    if (!audioRef.current) audioRef.current = new Audio();
    const a = audioRef.current;
    a.src = src;
    a.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  }, [cur.ex.audio]);

  const addAttempt = () => {
    const next = attemptsRef.current + 1;
    attemptsRef.current = next;
    setAttempts(next);
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const done = Math.min(24, (cur.block - 1) * 8 + cur.index + 1);

  return (
    <div className="session">
      <div className="session-top">
        <button className="icon-btn" onClick={onExit} aria-label="Tilbake">
          ←
        </button>
        <div className="timer" aria-live="off">
          {fmt(ms)}
        </div>
        <div className="stars">
          <span aria-hidden>⭐</span> {attempts}
        </div>
      </div>

      <div className="bar" aria-hidden>
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className={i < done ? "seg on" : "seg"} />
        ))}
      </div>

      <div className={`exercise block-${cur.block}`}>
        <div className="ex-emoji" aria-hidden>
          {cur.ex.emoji}
        </div>
        <h2>{cur.ex.title}</h2>
        <p className="instruction">{cur.ex.instruction}</p>

        {cur.block === 3 && words.length > 0 && (
          <div className="words">
            <div className="word-now">{words[wordIndex]}</div>
            <div className="word-list">
              {words.map((w) => (
                <span key={w} className={w === words[wordIndex] ? "w on" : "w"}>
                  {w}
                </span>
              ))}
            </div>
          </div>
        )}

        {cur.ex.audio && (
          <button
            className="model-btn"
            onClick={() => {
              lastAudio.current = null;
              const clip = cur.ex.audio!;
              const a = audioRef.current ?? new Audio();
              audioRef.current = a;
              a.src = `${import.meta.env.BASE_URL}audio/${clip}.m4a`;
              a.play().then(
                () => setPlaying(true),
                () => setPlaying(false),
              );
            }}
          >
            {playing ? "🔊 Hør igjen" : "🔊 Hør modellen"}
          </button>
        )}
      </div>

      <button className="star-btn" onClick={addAttempt}>
        <span aria-hidden>⭐</span>
        <span>Si det!</span>
      </button>

      {paused && (
        <div className="pause-overlay">
          <div className="pause-card">
            <div className="ex-emoji" aria-hidden>
              ⏸️
            </div>
            <h2>På pause</h2>
            <p>Tiden står stille. Fortsett når du er klar.</p>
            <button
              className="primary"
              onClick={() => {
                setPaused(false);
                runningSince.current = performance.now();
              }}
            >
              Fortsett
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
