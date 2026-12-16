import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BLOCK1,
  BLOCK2,
  BLOCK3,
  TOTAL_SECONDS,
  currentExercise,
  exerciseForDay,
  levelForDay,
  wordsForDay,
} from "./content";
import { wordIndexFor } from "./logic";

const TOTAL_MS = TOTAL_SECONDS * 1000;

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
  const [, setAttempts] = useState(initialAttempts);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);

  const msRef = useRef(initialMs);
  const attemptsRef = useRef(initialAttempts);
  const runningSince = useRef<number | null>(null);
  const finished = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastAudio = useRef<string | null>(null);

  const cur = useMemo(() => currentExercise(ms), [ms]);
  const level = levelForDay(day);
  const ex = useMemo(() => exerciseForDay(cur.ex, day), [cur, day]);
  const words = useMemo(
    () => (cur.block === 3 ? wordsForDay(ex, day, level) : []),
    [cur.block, ex, day, level],
  );
  const wordIndex = cur.block === 3 ? wordIndexFor(ms, words.length) : 0;

  const commitNow = () => {
    if (runningSince.current !== null) {
      msRef.current += performance.now() - runningSince.current;
      runningSince.current = null;
    }
  };

  const markMissing = useCallback((clip: string) => {
    setMissing((m) => (m.includes(clip) ? m : [...m, clip]));
  }, []);

  const playClip = useCallback((clip: string) => {
    lastAudio.current = clip;
    audioRef.current?.pause();
    const a = new Audio(`${import.meta.env.BASE_URL}audio/${clip}.m4a`);
    audioRef.current = a;
    a.addEventListener("ended", () => setPlaying(false));
    // Kode 4 = kilden finnes ikke / kan ikke dekodes. Autoplay-blokkering skal
    // ikke skjule knappen, så vi sjekker feilkoden og ikke bare avslaget.
    a.addEventListener("error", () => {
      if (a.error?.code === 4) markMissing(clip);
    });
    void a.play().then(
      () => setPlaying(true),
      () => {
        setPlaying(false);
        if (a.error?.code === 4) markMissing(clip);
      },
    );
  }, [markMissing]);

  // Klokke: teller bare aktiv tid mens appen er synlig.
  useEffect(() => {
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
        commitNow();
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
      commitNow();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Modell-lyd når øvelsen skifter.
  useEffect(() => {
    const clip = ex.audio;
    if (!clip || clip === lastAudio.current) return;
    playClip(clip);
  }, [ex.audio, playClip]);

  const saveProgress = () => {
    commitNow();
    onProgress(msRef.current, attemptsRef.current);
  };

  const done =
    cur.block === 1
      ? cur.index + 1
      : cur.block === 2
        ? BLOCK1.length + cur.index + 1
        : BLOCK1.length + BLOCK2.length + cur.index + 1;
  const screens = BLOCK1.length + BLOCK2.length + BLOCK3.length;

  // Én stjerne per skjerm man har kommet til — ingen knapp å trykke på.
  useEffect(() => {
    if (done <= attemptsRef.current) return;
    attemptsRef.current = done;
    setAttempts(done);
    onProgress(msRef.current, done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  return (
    <div className="session">
      <div className="session-top">
        <button
          className="icon-btn"
          onClick={() => {
            saveProgress();
            onExit();
          }}
          aria-label="Tilbake"
        >
          ←
        </button>
        <div className="timer" aria-live="off">
          {fmt(ms)}
        </div>
        <div className="stars" aria-label={`${done} av ${screens} stjerner`}>
          <span key={done} className="star-pop" aria-hidden>
            ⭐
          </span>{" "}
          {done}
        </div>
      </div>

      <div className="bar" aria-hidden>
        {Array.from({ length: screens }).map((_, i) => (
          <span key={i} className={i < done ? "seg on" : "seg"} />
        ))}
      </div>

      <div className={`exercise block-${cur.block}`}>
        <div className="ex-emoji" aria-hidden>
          {ex.emoji}
        </div>
        <h2>{ex.title}</h2>
        <p className="instruction">{ex.instruction}</p>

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

        {ex.audio && !missing.includes(ex.audio) && (
          <button className="model-btn" onClick={() => playClip(ex.audio!)}>
            {playing ? "🔊 Hør igjen" : "🔊 Hør modellen"}
          </button>
        )}
        {ex.audio && missing.includes(ex.audio) && (
          <p className="muted">Modell-lyden er ikke lagt inn ennå.</p>
        )}
      </div>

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
