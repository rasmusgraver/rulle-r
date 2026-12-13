import { useEffect, useMemo, useRef } from "react";
import type { DayInfo } from "./logic";

const W = 390;
const ZONES = 10;
const ZONE_H = 320;
const H = ZONES * ZONE_H;
const TOP_Y = 126;

type Pt = { x: number; y: number };

function buildPoints(): Pt[] {
  const pts: Pt[] = [];
  const N = 300;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const y = H - 34 - t * (H - 34 - TOP_Y);
    const x = W / 2 + Math.sin(t * Math.PI * 2 * 5.5) * (W * 0.27);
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
}: {
  days: DayInfo[];
  onPick: (day: number) => void;
  selectedAnimalId: string;
}) {
  const { pathD, markers, decor } = useMemo(() => {
    const pts = buildPoints();
    const acc = cumulative(pts);
    const total = acc[acc.length - 1];
    const pathD = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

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

    return { pathD, markers, decor };
  }, [days]);

  const activeMarker = markers.find((m) => m.status === "available");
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

        <path d={pathD} fill="none" stroke="#b9a58c" strokeWidth="30" strokeLinecap="round" />
        <path d={pathD} fill="none" stroke="#efe6d6" strokeWidth="22" strokeLinecap="round" />
        <path
          d={pathD}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeDasharray="10 12"
          strokeLinecap="round"
          opacity="0.9"
        />

        {activeMarker && (
          <g
            transform={`translate(${Math.min(W - 36, Math.max(36, activeMarker.x))} ${
              activeMarker.y - 54
            })`}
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
            <g transform={`translate(${goal.x} ${goal.y - 21})`}>
              {/* tårnene */}
              <rect x="-22" y="-30" width="12" height="30" fill="#f6ecd8" stroke="#c9b48f" strokeWidth="1.5" />
              <rect x="10" y="-30" width="12" height="30" fill="#f6ecd8" stroke="#c9b48f" strokeWidth="1.5" />
              <rect x="-10" y="-26" width="20" height="26" fill="#fbf3e2" stroke="#c9b48f" strokeWidth="1.5" />
              {/* kamtak på midtbygget */}
              <rect x="-10" y="-31" width="4.5" height="5" fill="#fbf3e2" stroke="#c9b48f" strokeWidth="1.2" />
              <rect x="-2.25" y="-31" width="4.5" height="5" fill="#fbf3e2" stroke="#c9b48f" strokeWidth="1.2" />
              <rect x="5.5" y="-31" width="4.5" height="5" fill="#fbf3e2" stroke="#c9b48f" strokeWidth="1.2" />
              {/* tak */}
              <path d="M-24 -30 L-16 -45 L-8 -30 Z" fill="#c25a4e" stroke="#9d463c" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M8 -30 L16 -45 L24 -30 Z" fill="#c25a4e" stroke="#9d463c" strokeWidth="1.2" strokeLinejoin="round" />
              {/* flagg */}
              <path d="M-16 -45 v-7" stroke="#8a6a4a" strokeWidth="1.8" />
              <path d="M-16 -52 l7.5 2.4 -7.5 2.4 z" fill="#ffcf4d" />
              <path d="M16 -45 v-7" stroke="#8a6a4a" strokeWidth="1.8" />
              <path d="M16 -52 l7.5 2.4 -7.5 2.4 z" fill="#ffcf4d" />
              {/* vindu og port */}
              <rect x="-18" y="-24" width="4" height="6" rx="1.6" fill="#8a5a33" />
              <rect x="14" y="-24" width="4" height="6" rx="1.6" fill="#8a5a33" />
              <rect x="-2.5" y="-20" width="5" height="6" rx="1.6" fill="#8a5a33" />
              <path d="M-6 0 v-9 a6 6 0 0 1 12 0 v9 z" fill="#8a5a33" stroke="#6f4526" strokeWidth="1.2" />
            </g>
          </g>
        )}

        {markers.map((m) => {
          const isAvailable = m.status === "available";
          const isCompleted = m.status === "completed";
          const fill = isCompleted ? "#65b64a" : isAvailable ? "#ffd36a" : "#d8d8d8";
          const stroke = isCompleted ? "#4e9638" : isAvailable ? "#f7a83b" : "#bfbfbf";
          const label = isCompleted ? `Dag ${m.day}, fullført` : `Dag ${m.day}`;
          return (
            <g
              key={m.day}
              transform={`translate(${m.x} ${m.y})`}
              className={isAvailable ? "day-marker available" : "day-marker"}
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
              filter={isAvailable ? "url(#glow)" : undefined}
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
                  fill={isAvailable ? "#7a4b00" : "#8a8a8a"}
                >
                  {m.day}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="road-spacer" />
    </div>
  );
}
