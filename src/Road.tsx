import { useEffect, useMemo, useRef, useState } from "react";
import { GIFTS, GIFT_ITEMS, type Gift, type GiftItem } from "./content";
import type { DayInfo } from "./logic";
import { playGiftOpen } from "./sound";

const W = 390;
const ZONES = 10;
const ZONE_H = 320;
const H = ZONES * ZONE_H;
const TOP_Y = 228;
const GOAL_W = 186;
const GOAL_H = 201;

// Én farge per 10-dagerssone, nedenfra og opp.
const ZONE_COLORS = [
  { main: "#e05252", soft: "#eb8f8f", edge: "#b53a3a", ink: "#7a1f1f" }, // 0–10 rød
  { main: "#f08a3c", soft: "#f5b380", edge: "#c2651c", ink: "#5b2c00" }, // 10–20 oransje
  { main: "#f2cc3a", soft: "#f7de7f", edge: "#c9a015", ink: "#6b4a00" }, // 20–30 gul
  { main: "#a8dc6e", soft: "#c6e8a1", edge: "#7cb544", ink: "#2f4a12" }, // 30–40 lysegrønn
  { main: "#4fb857", soft: "#8dd192", edge: "#2f8d37", ink: "#0e3a14" }, // 40–50 grønn
  { main: "#3ec9c2", soft: "#82dcd7", edge: "#1d9d97", ink: "#084743" }, // 50–60 turkis
  { main: "#4a93e8", soft: "#89b9f0", edge: "#2b6fc0", ink: "#163a66" }, // 60–70 blå
  { main: "#a56fd6", soft: "#c4a1e4", edge: "#7b48ab", ink: "#3a1a5c" }, // 70–80 lilla
  { main: "#7a5cf0", soft: "#a995f5", edge: "#573bc4", ink: "#2a1a66" }, // 80–90 fiolett
  { main: "#f58fb2", soft: "#f8b6cd", edge: "#d1638a", ink: "#6a1f39" }, // 90–100 rosa
];

type Pt = { x: number; y: number };

function buildPoints(): Pt[] {
  const pts: Pt[] = [];
  const N = 300;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const y = H - 34 - t * (H - 34 - TOP_Y);
    const x = W / 2 + Math.sin(t * Math.PI * 2 * 5.5) * (W * 0.21);
    pts.push({ x, y });
  }
  return pts;
}

function cumulative(pts: Pt[]): number[] {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    acc.push(acc[i - 1] + Math.hypot(dx, dy));
  }
  return acc;
}

function pointAt(pts: Pt[], acc: number[], len: number): Pt {
  let lo = 0;
  let hi = acc.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (acc[mid] < len) lo = mid + 1;
    else hi = mid;
  }
  const i = Math.max(1, lo);
  const span = acc[i] - acc[i - 1] || 1;
  const f = (len - acc[i - 1]) / span;
  return {
    x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f,
    y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f,
  };
}

// Enkel deterministisk "tilfeldighet" for trær og steiner.
function rnd(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function Road({
  days,
  onPick,
  selectedAnimalId,
  stars,
  openedGifts,
  onOpenGift,
  onGiftDenied,
}: {
  days: DayInfo[];
  onPick: (day: number) => void;
  selectedAnimalId: string;
  stars: number;
  openedGifts: Record<string, string>;
  onOpenGift: (gift: Gift) => GiftItem | null;
  onGiftDenied: (cost: number) => void;
}) {
  const { pathD, zonePaths, markers, decor, gifts } = useMemo(() => {
    const pts = buildPoints();
    const acc = cumulative(pts);
    const total = acc[acc.length - 1];
    const pathD = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    // Del veien i 10 fargesoner (30 punkter per sone).
    const zonePaths = ZONE_COLORS.map((c, z) => {
      const slice = pts.slice(z * 30, z * 30 + 31);
      return {
        ...c,
        d: slice
          .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(" "),
      };
    });

    const markers = days.map((d) => {
      const p = pointAt(pts, acc, (total * (d.day - 1)) / 99);
      return { ...d, ...p };
    });

    const decor: { x: number; y: number; kind: number; s: number }[] = [];
    for (let i = 0; i < 90; i++) {
      const y = 20 + rnd(i * 7.7) * (H - 40);
      // Hold toppen fri slik at premien på dag 100 ikke drukner i skog.
      if (y < TOP_Y + 40) continue;
      decor.push({
        x: 20 + rnd(i * 3.1) * (W - 40),
        y,
        kind: Math.floor(rnd(i * 5.3) * 3),
        s: 0.7 + rnd(i * 9.1) * 0.7,
      });
    }

    // Gaver mellom dagmarkørene, vekselvis på hver side av veien.
    const giftMarkers = GIFTS.map((g, i) => {
      const len = (total * (g.day - 1.5)) / 99;
      const p = pointAt(pts, acc, len);
      const q = pointAt(pts, acc, Math.min(total, len + 10));
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const side = i % 2 === 0 ? 1 : -1;
      const off = 84 * side;
      const x = p.x + (-dy / d) * off;
      const y = p.y + (dx / d) * off;
      return { ...g, x: Math.min(W - 34, Math.max(34, x)), y: Math.min(H - 34, Math.max(34, y)) };
    });

    // Hold trær og steiner unna gaver og ting så de ikke kolliderer visuelt.
    const clearDecor = decor.filter((d) =>
      giftMarkers.every((g) => Math.hypot(d.x - g.x, d.y - g.y) > 58),
    );

    return { pathD, zonePaths, markers, decor: clearDecor, gifts: giftMarkers };
  }, [days]);

  const [burst, setBurst] = useState<{ giftId: string; x: number; y: number } | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const burstTimer = useRef<number | null>(null);
  const shakeTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    };
  }, []);

  const openGift = (g: Gift & { x: number; y: number }) => {
    if (openedGifts[g.id] || burst?.giftId === g.id) return;
    const item = onOpenGift({ id: g.id, day: g.day, cost: g.cost });
    if (!item) {
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
      setShakeId(g.id);
      shakeTimer.current = window.setTimeout(() => setShakeId(null), 450);
      onGiftDenied(g.cost);
      return;
    }
    playGiftOpen();
    if (burstTimer.current) window.clearTimeout(burstTimer.current);
    setBurst({ giftId: g.id, x: g.x, y: g.y });
    burstTimer.current = window.setTimeout(() => setBurst(null), 700);
  };

  // Dyrets plass: dagens dag hvis den er åpen, ellers sist fullførte dag.
  // Uten dette forsvant følgevennen så snart dagens økt var fullført.
  const here =
    markers.find((m) => m.status === "available") ??
    [...markers].reverse().find((m) => m.status === "completed") ??
    markers[0];
  const goal = markers[markers.length - 1];
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Start visningen der hun er: aktiv dag midt på skjermen.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const target =
      markers.find((m) => m.status === "available") ??
      [...markers].reverse().find((m) => m.status === "completed") ??
      markers[0];
    if (!target) return;
    wrap.scrollTop = Math.max(0, target.y - wrap.clientHeight / 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="road-wrap" ref={wrapRef}>
      <svg
        className="road"
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        role="img"
        aria-label="Veien gjennom 100 treningsdager"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cdeafd" />
            <stop offset="100%" stopColor="#eaf7e3" />
          </linearGradient>
          <clipPath id="animalClip">
            <circle cx="0" cy="0" r="27" />
          </clipPath>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f7c948" />
            <stop offset="40%" stopColor="#fff2a8" />
            <stop offset="60%" stopColor="#ffd700" />
            <stop offset="100%" stopColor="#c99700" />
          </linearGradient>
          <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill="url(#sky)" />

        {Array.from({ length: ZONES }).map((_, z) => (
          <rect
            key={z}
            x="0"
            y={z * ZONE_H}
            width={W}
            height={ZONE_H}
            fill={z % 2 === 0 ? "#dff2d2" : "#d3ecc3"}
            opacity="0.55"
          />
        ))}

        {decor.map((d, i) => {
          const y = d.y;
          if (d.kind === 0) {
            return (
              <g key={i} transform={`translate(${d.x} ${y}) scale(${d.s})`} opacity="0.85">
                <rect x="-2" y="0" width="4" height="10" fill="#8a6a4a" />
                <circle cx="0" cy="-4" r="9" fill="#5aa64a" />
                <circle cx="-6" cy="0" r="6" fill="#6cb85a" />
                <circle cx="6" cy="0" r="6" fill="#6cb85a" />
              </g>
            );
          }
          if (d.kind === 1) {
            return (
              <g key={i} transform={`translate(${d.x} ${y}) scale(${d.s})`} opacity="0.8">
                <ellipse cx="0" cy="2" rx="5" ry="3" fill="#a9a29b" />
              </g>
            );
          }
          return (
            <g key={i} transform={`translate(${d.x} ${y}) scale(${d.s})`} opacity="0.9">
              <circle cx="0" cy="0" r="3.2" fill="#ffd36a" />
              <circle cx="0" cy="0" r="1.6" fill="#f7a83b" />
            </g>
          );
        })}

        {zonePaths.map((z, i) => (
          <path
            key={`edge-${i}`}
            d={z.d}
            fill="none"
            stroke={z.edge}
            strokeWidth="30"
            strokeLinecap="round"
          />
        ))}
        {zonePaths.map((z, i) => (
          <path
            key={`fill-${i}`}
            d={z.d}
            fill="none"
            stroke={z.main}
            strokeWidth="22"
            strokeLinecap="round"
          />
        ))}
        <path
          d={pathD}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeDasharray="10 12"
          strokeLinecap="round"
          opacity="0.9"
        />

        {goal && (
          <g className="goal">
            <circle
              cx={goal.x}
              cy={goal.y}
              r="23"
              fill="#fffbe8"
              stroke="#f7a83b"
              strokeWidth="3"
              strokeDasharray="5 5"
              opacity="0.95"
            />
            <g transform={`translate(${goal.x} ${goal.y - 18})`}>
              <ellipse cx="0" cy="0" rx="58" ry="7" fill="#4f6b3a" opacity="0.16" />
              <image
                href={`${import.meta.env.BASE_URL}goal/slott.webp`}
                x={-GOAL_W / 2}
                y={-GOAL_H}
                width={GOAL_W}
                height={GOAL_H}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          </g>
        )}

        {markers.map((m) => {
          const isAvailable = m.status === "available";
          const isCompleted = m.status === "completed";
          const isFinish = m.day === 100;
          const zone = ZONE_COLORS[Math.min(9, Math.floor((m.day - 1) / 10))];
          const fill = isFinish
            ? "url(#goldGrad)"
            : isCompleted
              ? "#65b64a"
              : isAvailable
                ? "#ffd36a"
                : zone.soft;
          const stroke = isFinish
            ? "#c99700"
            : isCompleted
              ? "#4e9638"
              : isAvailable
                ? "#f7a83b"
                : zone.edge;
          const label = isCompleted ? `Dag ${m.day}, fullført` : `Dag ${m.day}`;
          return (
            <g
              key={m.day}
              transform={`translate(${m.x} ${m.y})`}
              className={`day-marker${isAvailable ? " available" : ""}${isFinish ? " finish" : ""}`}
              onClick={isAvailable ? () => onPick(m.day) : undefined}
              onKeyDown={
                isAvailable
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onPick(m.day);
                      }
                    }
                  : undefined
              }
              tabIndex={isAvailable ? 0 : undefined}
              role={isAvailable ? "button" : undefined}
              aria-label={label}
              filter={isAvailable && !isFinish ? "url(#glow)" : undefined}
            >
              {isAvailable && (
                <circle r="27" fill="none" stroke="#ffd36a" strokeWidth="4" className="pulse" />
              )}
              <circle r={isAvailable ? 19 : 15} fill={fill} stroke={stroke} strokeWidth="3" />
              {isCompleted ? (
                <path
                  d="M-7 0 L-2 6 L8 -6"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isAvailable ? 15 : 12}
                  fontWeight="700"
                  fill={isFinish || isAvailable ? "#7a4b00" : zone.ink}
                >
                  {m.day}
                </text>
              )}
            </g>
          );
        })}

        {gifts.map((g) => {
          const itemId = openedGifts[g.id];
          const item = itemId ? GIFT_ITEMS.find((i) => i.id === itemId) : undefined;
          if (burst?.giftId === g.id) {
            return (
              <g
                key={g.id}
                transform={`translate(${g.x} ${g.y})`}
                className="gift-burst"
                aria-hidden
              >
                <circle className="puff" r="10" cy="2" fill="#fff" stroke="#e6e0d2" strokeWidth="2" />
                <circle className="puff" r="8" cx="-11" cy="-4" fill="#fff" stroke="#e6e0d2" strokeWidth="2" />
                <circle className="puff" r="8" cx="11" cy="-3" fill="#fff" stroke="#e6e0d2" strokeWidth="2" />
                <circle className="puff" r="7" cx="2" cy="-13" fill="#fff" stroke="#e6e0d2" strokeWidth="2" />
                <text
                  className="spark"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="18"
                  y="-27"
                >
                  ✨
                </text>
                <text
                  className="spark"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="14"
                  x="-23"
                  y="-12"
                >
                  ✨
                </text>
                <text
                  className="spark"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="14"
                  x="23"
                  y="-8"
                >
                  ✨
                </text>
              </g>
            );
          }
          if (item) {
            return (
              <g
                key={g.id}
                transform={`translate(${g.x} ${g.y})`}
                className="gift-item"
                role="img"
                aria-label={item.name}
              >
                <text
                  className="gift-emoji"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="58"
                >
                  {item.emoji}
                </text>
              </g>
            );
          }
          const affordable = stars >= g.cost;
          return (
            <g
              key={g.id}
              transform={`translate(${g.x} ${g.y})`}
              className={`gift${affordable ? "" : " cant"}${shakeId === g.id ? " shake" : ""}`}
              onClick={() => openGift(g)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openGift(g);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Gave for ${g.cost} stjerner`}
            >
              <circle r="27" fill="transparent" />
              <ellipse cx="0" cy="13" rx="15" ry="4" fill="#4f6b3a" opacity="0.18" />
              <g className="gift-box">
                <rect x="-13" y="-8" width="26" height="21" rx="4" fill="#f28ba5" />
                <rect x="-14.5" y="-11.5" width="29" height="7" rx="3" fill="#e4768f" />
                <rect x="-3.5" y="-11.5" width="7" height="24.5" fill="#ffd36a" />
                <path d="M0 -11 C-9 -22 -15 -12 -6 -10 Z" fill="#ffd36a" />
                <path d="M0 -11 C9 -22 15 -12 6 -10 Z" fill="#ffd36a" />
                <circle cx="0" cy="-11" r="2.6" fill="#f7a83b" />
              </g>
              <g transform="translate(0 25)">
                <rect
                  x="-19"
                  y="-8"
                  width="38"
                  height="16"
                  rx="8"
                  fill="#fffdf7"
                  stroke="#f7a83b"
                  strokeWidth="1.5"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="10"
                  fontWeight="800"
                  fill="#a86b00"
                >
                  <tspan fill="#f7a83b">★</tspan> {g.cost}
                </text>
              </g>
            </g>
          );
        })}

        {here && (
          <g
            className="animal-here"
            transform={`translate(${Math.min(W - 36, Math.max(36, here.x))} ${here.y - 54})`}
          >
            <circle r="30" fill="#ffffff" stroke="#f7a83b" strokeWidth="3" />
            <image
              href={`${import.meta.env.BASE_URL}animals/${selectedAnimalId}.webp`}
              x="-27"
              y="-27"
              width="54"
              height="54"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#animalClip)"
            />
          </g>
        )}
      </svg>
      <div className="road-spacer" />
    </div>
  );
}
