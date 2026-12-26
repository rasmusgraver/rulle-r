import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./styles.css";
import { ANIMALS, GIFT_ITEMS, type Animal, type Gift, type GiftItem } from "./content";
import { loadStateSafe, resetState, saveStateSafe, type AppState } from "./db";
import {
  completedCount,
  computeDays,
  isAnimalUnlocked,
  isProgramLocked,
  moneyFor,
  NOK_PER_DAY,
  outstandingDays,
  pickGiftItem,
  todayISO,
} from "./logic";
import { Road } from "./Road";
import { Session } from "./Session";
import { playFireworks } from "./sound";

type Screen = "home" | "animals" | "session" | "done" | "locked";

const FW_COLORS = ["#ff5d73", "#ffb347", "#ffe04d", "#7ddf64", "#4fd1c5", "#5b9cff", "#b47cff", "#ff8fc7"];

function Fireworks() {
  useEffect(() => {
    playFireworks();
  }, []);
  const bursts = [
    { x: "18%", y: "20%", d: "0s" },
    { x: "80%", y: "16%", d: "0.55s" },
    { x: "50%", y: "10%", d: "1.1s" },
    { x: "28%", y: "70%", d: "1.55s" },
    { x: "74%", y: "66%", d: "2s" },
  ];
  return (
    <div className="fireworks" aria-hidden>
      {bursts.map((b, bi) => (
        <span key={bi} className="fw-burst" style={{ left: b.x, top: b.y, animationDelay: b.d }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <i
              key={i}
              style={{
                background: FW_COLORS[(i + bi) % FW_COLORS.length],
                animationDelay: b.d,
                ["--a" as string]: `${i * 30}deg`,
                ["--ray" as string]: `${i % 2 === 0 ? 62 : 44}px`,
              }}
            />
          ))}
        </span>
      ))}
    </div>
  );
}

function AnimalPic({ a, size }: { a: Animal; size: number }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="animal-emoji" style={{ fontSize: size * 0.72 }} aria-hidden>
        {a.emoji}
      </span>
    );
  }
  return (
    <img
      className="animal-img"
      src={`${import.meta.env.BASE_URL}animals/${a.id}.webp`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
const isStandalone =
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as unknown as { standalone?: boolean }).standalone === true;

export default function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [doneDay, setDoneDay] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmStartOver, setConfirmStartOver] = useState(false);
  const stateRef = useRef<AppState | null>(null);
  const pressTimer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadStateSafe().then((s) => {
      if (cancelled) return;
      if (!s) {
        setLoadError(true);
        return;
      }
      const updated = { ...s, lastSeen: todayISO() };
      stateRef.current = updated;
      setState(updated);
      void saveStateSafe(updated);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((next: AppState) => {
    stateRef.current = next;
    setState(next);
    void saveStateSafe(next);
  }, []);

  const today = todayISO();
  const days = useMemo(
    () => (state ? computeDays(state.installDate, today, state.completed) : []),
    [state, today],
  );
  const locked = state ? isProgramLocked(days) : false;
  const money = state ? moneyFor(state.completed) : 0;
  const doneCount = state ? completedCount(state.completed) : 0;
  const animal = state ? ANIMALS.find((a) => a.id === state.selectedAnimal) ?? ANIMALS[1] : ANIMALS[1];
  const nextDay = outstandingDays(days)[0]?.day ?? null;

  const startDay = (day: number) => {
    const s = stateRef.current;
    if (!s) return;
    persist({
      ...s,
      session: s.session?.day === day ? s.session : { day, activeMs: 0, attempts: 0, startedAt: new Date().toISOString() },
    });
    setScreen("session");
  };

  const onProgress = (ms: number, attempts: number) => {
    const s = stateRef.current;
    if (!s?.session) return;
    const gained = Math.max(0, attempts - s.session.attempts);
    persist({
      ...s,
      stars: s.stars + gained,
      session: { ...s.session, activeMs: ms, attempts },
    });
  };

  const openGift = (gift: Gift): GiftItem | null => {
    const s = stateRef.current;
    if (!s) return null;
    if (s.openedGifts[gift.id] || s.stars < gift.cost) return null;
    const item = pickGiftItem(GIFT_ITEMS, Object.values(s.openedGifts), Math.random());
    persist({
      ...s,
      stars: s.stars - gift.cost,
      openedGifts: { ...s.openedGifts, [gift.id]: item.id },
    });
    return item;
  };

  const onComplete = () => {
    const s = stateRef.current;
    if (!s?.session) return;
    const day = s.session.day;
    if (s.completed[day]) return;
    const next: AppState = {
      ...s,
      completed: { ...s.completed, [day]: new Date().toISOString() },
      session: null,
    };
    persist(next);
    setDoneDay(day);
    setScreen("done");
  };

  const jumpToMe = () => {
    const el =
      document.querySelector<SVGGElement>(".day-marker.available") ??
      document.querySelector<SVGGElement>(".animal-here");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const startPress = () => {
    pressTimer.current = window.setTimeout(() => {
      if (window.confirm("Nullstille hele fremgangen? Dette kan ikke angres.")) {
        resetState().then((fresh) => {
          persist(fresh);
          setScreen("home");
          setToast("Nullstilt");
        });
      }
    }, 2500);
  };
  const endPress = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  const startOver = () => {
    resetState().then((fresh) => {
      setConfirmStartOver(false);
      persist(fresh);
      setScreen("home");
      setToast("Blankt ark — lykke til!");
    });
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (!state && loadError) {
    return (
      <div className="loading">
        <div className="install-card">
          <h1>Kunne ikke åpne lagringen</h1>
          <p className="muted">
            RulleR fant ikke fremgangen sin på denne enheten. Start appen på nytt og prøv igjen.
          </p>
          <button className="primary" onClick={() => window.location.reload()}>
            Prøv igjen
          </button>
        </div>
      </div>
    );
  }

  if (!state) return <div className="loading">Laster …</div>;

  if (isIOS && !isStandalone) {
    return (
      <div className="install">
        <div className="install-card">
          <img
            className="install-animal"
            src={`${import.meta.env.BASE_URL}animals/puddel.webp`}
            alt=""
            width={112}
            height={112}
          />
          <h1>Legg RulleR på Hjem‑skjermen</h1>
          <ol>
            <li>Trykk på <strong>Del</strong>-knappen nederst i Safari (firkanten med pil opp).</li>
            <li>Velg <strong>Legg til på Hjem‑skjermen</strong>.</li>
            <li>Åpne RulleR fra ikonet på Hjem‑skjermen.</li>
          </ol>
          <p className="muted">
            Safari og appen på Hjem‑skjermen lagrer fremgangen hver for seg. Trener du her først, mister du
            fremgangen når du installerer.
          </p>
        </div>
      </div>
    );
  }

  if (locked && screen !== "done") {
    const out = outstandingDays(days).length;
    return (
      <div className="locked">
        <div className="locked-card">
          <div className="ex-emoji" aria-hidden>
            🔒
          </div>
          <h1>Veien er stengt</h1>
          <p>
            Det har samlet seg {out} dager som ikke er trent. RulleR stopper når det blir mer enn tre.
          </p>
          <p className="muted">Fremgangen er lagret. Snakk med en voksen om hvordan dere vil fortsette.</p>
          {confirmStartOver ? (
            <div className="reset-confirm">
              <p>
                <strong>Er du sikker?</strong> All fremgang slettes, og du begynner helt på nytt med dag 1.
              </p>
              <div className="reset-actions">
                <button className="primary" onClick={startOver}>
                  Ja, start forfra
                </button>
                <button className="ghost" onClick={() => setConfirmStartOver(false)}>
                  Avbryt
                </button>
              </div>
            </div>
          ) : (
            <button className="primary" onClick={() => setConfirmStartOver(true)}>
              Start forfra
            </button>
          )}
        </div>
      </div>
    );
  }

  if (screen === "session" && state.session) {
    return (
      <Session
        day={state.session.day}
        initialMs={state.session.activeMs}
        initialAttempts={state.session.attempts}
        onProgress={onProgress}
        onComplete={onComplete}
        onExit={() => {
          setScreen("home");
          setToast("Økta er lagret — fortsett når du vil");
        }}
      />
    );
  }

  if (screen === "done" && doneDay !== null) {
    const milestone = doneDay % 10 === 0;
    return (
      <div className="done">
        {milestone && <Fireworks />}
        <div className="done-card">
          <div className="done-emoji" aria-hidden>
            {milestone ? "🎆" : "🎉"}
          </div>
          <h1>Flott jobba!</h1>
          <p className="big">Du har fullført dag {doneDay}!</p>
          {milestone && <p className="milestone">🎉 {doneDay} dager fullført — hurra! 🎆</p>}
          <div className="money-card">
            <div className="money-big">+{NOK_PER_DAY} kr</div>
            <div>Du har tjent {money} kr totalt</div>
            <div className="star-total">⭐ {state.stars} stjerner</div>
          </div>
          <div className="done-animal" aria-hidden>
            <AnimalPic a={animal} size={96} />
          </div>
          <button className="primary" onClick={() => setScreen("home")}>
            Videre →
          </button>
        </div>
      </div>
    );
  }

  if (screen === "animals") {
    return (
      <div className="animals">
        <header className="animals-head">
          <button className="icon-btn" onClick={() => setScreen("home")} aria-label="Tilbake">
            ←
          </button>
          <h1>Velg din følgevenn</h1>
        </header>

        <div className="animal-preview" aria-hidden>
          <AnimalPic a={animal} size={150} />
        </div>

        <h2 className="group-title">Vanlige dyr</h2>
        <div className="animal-grid">
          {ANIMALS.filter((a) => !a.special).map((a) => (
            <button
              key={a.id}
              className={a.id === state.selectedAnimal ? "animal on" : "animal"}
              onClick={() => persist({ ...state, selectedAnimal: a.id })}
            >
              <AnimalPic a={a} size={64} />
              <span className="animal-name">{a.name}</span>
            </button>
          ))}
        </div>

        <h2 className="group-title">Spesialdyr</h2>
        <div className="animal-grid">
          {ANIMALS.filter((a) => a.special).map((a) => {
            const unlocked = isAnimalUnlocked(a.special, doneCount);
            return (
              <button
                key={a.id}
                className={
                  unlocked
                    ? a.id === state.selectedAnimal
                      ? "animal on"
                      : "animal"
                    : "animal is-locked"
                }
                disabled={!unlocked}
                onClick={() => unlocked && persist({ ...state, selectedAnimal: a.id })}
              >
                {unlocked ? (
                  <AnimalPic a={a} size={64} />
                ) : (
                  <span className="animal-emoji" aria-hidden>
                    🔒
                  </span>
                )}
                <span className="animal-name">{unlocked ? a.name : `${a.special} dager`}</span>
              </button>
            );
          })}
        </div>
        <p className="muted center">Lås opp flere dyr ved å fullføre milepæler!</p>
        <p className="muted center credits">
          Modell-lyd: Wikimedia Commons (CC0 / CC BY-SA 3.0)
        </p>
      </div>
    );
  }

  return (
    <div className="home">
      <header className="home-head">
        <div
          className="brand"
          onPointerDown={startPress}
          onPointerUp={endPress}
          onPointerLeave={endPress}
        >
          <span className="brand-emoji" aria-hidden>
            <AnimalPic a={animal} size={40} />
          </span>
          <span className="brand-title">RulleR</span>
        </div>
        <div className="pills">
          <div className="star-pill" aria-label={`${state.stars} stjerner`}>
            <span aria-hidden>⭐</span> {state.stars}
          </div>
          <div className="money-pill" aria-label={`Tjent ${money} kroner`}>
            <span aria-hidden>🪙</span> {money} kr
          </div>
        </div>
      </header>

      <Road
        days={days}
        onPick={startDay}
        selectedAnimalId={animal.id}
        stars={state.stars}
        openedGifts={state.openedGifts}
        onOpenGift={openGift}
        onGiftDenied={(cost) => setToast(`Du trenger ${cost} stjerner — tren litt mer!`)}
      />

      <div className="fab-row">
        <button className="jump" onClick={jumpToMe}>
          Til meg
        </button>
        <button className="fab" onClick={() => setScreen("animals")} aria-label="Velg følgevenn">
          🐾
        </button>
      </div>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {nextDay !== null ? (
        <div className="hint">
          <button className="primary wide" onClick={() => startDay(nextDay)}>
            Start dag {nextDay} · 5 min
          </button>
        </div>
      ) : (
        <div className="hint">
          <div className="done-today">Ferdig for i dag! Kom tilbake i morgen 🌙</div>
        </div>
      )}
    </div>
  );
}
