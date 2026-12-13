import { useEffect, useMemo, useRef } from "react";
import type { DayInfo } from "./logic";

const W = 390;
const ZONES = 10;
const ZONE_H = 320;
const H = ZONES * ZONE_H;
const TOP_Y = 212;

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
            <g transform={`translate(${goal.x} ${goal.y - 22})`}>
              {/* bakke */}
              <ellipse cx="0" cy="1" rx="86" ry="8" fill="#6f8a4f" opacity="0.16" />

              {/* muren */}
              <rect x="-56" y="-48" width="112" height="48" fill="#f3e7d0" stroke="#c9b48f" strokeWidth="2" />
              <rect x="-56" y="-54" width="112" height="6" fill="#e6d6b8" stroke="#c9b48f" strokeWidth="1.5" />
              {[-56, -42, -28, 14, 28, 42].map((x) => (
                <rect key={x} x={x} y="-62" width="10" height="8" fill="#f3e7d0" stroke="#c9b48f" strokeWidth="1.5" />
              ))}

              {/* sidetårn */}
              <rect x="-76" y="-94" width="30" height="94" rx="3" fill="#f7ecd9" stroke="#c9b48f" strokeWidth="2" />
              <rect x="46" y="-94" width="30" height="94" rx="3" fill="#f7ecd9" stroke="#c9b48f" strokeWidth="2" />
              <path d="M-82 -94 L-61 -132 L-40 -94 Z" fill="#c25a4e" stroke="#9d463c" strokeWidth="2" strokeLinejoin="round" />
              <path d="M40 -94 L61 -132 L82 -94 Z" fill="#c25a4e" stroke="#9d463c" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="-61" cy="-132" r="3" fill="#ffcf4d" stroke="#d99a1e" strokeWidth="1" />
              <circle cx="61" cy="-132" r="3" fill="#ffcf4d" stroke="#d99a1e" strokeWidth="1" />
              <path d="M-61 -134 v-16" stroke="#8a6a4a" strokeWidth="2" />
              <path d="M-61 -150 l16 5 -16 5 z" fill="#ffcf4d" stroke="#d99a1e" strokeWidth="1" />
              <path d="M61 -134 v-16" stroke="#8a6a4a" strokeWidth="2" />
              <path d="M61 -150 l16 5 -16 5 z" fill="#ffcf4d" stroke="#d99a1e" strokeWidth="1" />
              <path d="M-67 -78 a6 6 0 0 1 12 0 v16 h-12 z" fill="#8a5a33" />
              <path d="M55 -78 a6 6 0 0 1 12 0 v16 h-12 z" fill="#8a5a33" />

              {/* midtbygget */}
              <rect x="-26" y="-110" width="52" height="110" fill="#fbf3e3" stroke="#c9b48f" strokeWidth="2" />
              <path d="M-32 -110 L0 -152 L32 -110 Z" fill="#b34a41" stroke="#8f3a32" strokeWidth="2" strokeLinejoin="round" />
              <path d="M0 -152 v-22" stroke="#8a6a4a" strokeWidth="2.5" />
              <path d="M0 -174 l20 6 -20 6 z" fill="#ffcf4d" stroke="#d99a1e" strokeWidth="1" />
              <path d="M-8 -152 l8 -9 8 9 z" fill="#e6cfa6" opacity="0.7" />

              {/* vindu og klokke */}
              <path d="M-8 -96 a8 8 0 0 1 16 0 v16 h-16 z" fill="#ffe9a8" stroke="#c9b48f" strokeWidth="1.5" />
              <path d="M0 -112 v32" stroke="#c9b48f" strokeWidth="1.5" />
              <path d="M-8 -96 h16" stroke="#c9b48f" strokeWidth="1.5" />
              <circle cx="0" cy="-64" r="10" fill="#fff8e2" stroke="#d99a1e" strokeWidth="2" />
              <path d="M0 -64 v-6" stroke="#8a5a33" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M0 -64 l4 3" stroke="#8a5a33" strokeWidth="1.8" strokeLinecap="round" />

              {/* port */}
              <path d="M-16 0 v-16 a16 16 0 0 1 32 0 v16 z" fill="#8a5a33" stroke="#6f4526" strokeWidth="2" />
              <path d="M-16 0 v-16 a16 16 0 0 1 32 0 v16" fill="none" stroke="#5b3a1f" strokeWidth="1.2" />
              <path d="M-8 -30 v30 M0 -32 v32 M8 -30 v30" stroke="#5b3a1f" strokeWidth="1.2" opacity="0.8" />
              <path d="M-14 -16 h28 M-14 -8 h28" stroke="#5b3a1f" strokeWidth="1.2" opacity="0.8" />

              {/* glitter */}
              <path d="M-92 -112 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 z" fill="#ffcf4d" opacity="0.9" />
              <path d="M88 -66 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#ffcf4d" opacity="0.85" />
              <path d="M-78 26 l1.8 4.5 4.5 1.8 -4.5 1.8 -1.8 4.5 -1.8 -4.5 -4.5 -1.8 4.5 -1.8 z" fill="#ffcf4d" opacity="0.75" />
              <path d="M76 30 l1.8 4.5 4.5 1.8 -4.5 1.8 -1.8 4.5 -1.8 -4.5 -4.5 -1.8 4.5 -1.8 z" fill="#ffcf4d" opacity="0.75" />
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
