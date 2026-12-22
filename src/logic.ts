export const TOTAL_DAYS = 100;
export const NOK_PER_DAY = 5;
export const MAX_AVAILABLE = 3;

/** Lokal kalenderdato som YYYY-MM-DD (norsk tid = enhetens tidssone). */
export function todayISO(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toUTC(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms: number): string {
  const dt = new Date(ms);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(
    dt.getUTCDate(),
  ).padStart(2, "0")}`;
}

export function addDays(iso: string, n: number): string {
  return fromUTC(toUTC(iso) + n * 86_400_000);
}

/** Antall kalenderdager fra a til b (b - a). */
export function diffDays(a: string, b: string): number {
  return Math.round((toUTC(b) - toUTC(a)) / 86_400_000);
}

export function dateForDay(installDate: string, day: number): string {
  return addDays(installDate, day - 1);
}

export type DayStatus = "completed" | "available" | "locked";
export type DayInfo = { day: number; date: string; status: DayStatus };

export function computeDays(
  installDate: string,
  today: string,
  completed: Record<number, string>,
): DayInfo[] {
  const days: DayInfo[] = [];
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const date = dateForDay(installDate, day);
    let status: DayStatus;
    if (completed[day]) status = "completed";
    else if (date <= today) status = "available";
    else status = "locked";
    days.push({ day, date, status });
  }
  return days;
}

export function outstandingDays(days: DayInfo[]): DayInfo[] {
  return days.filter((d) => d.status === "available");
}

/** Spec: mer enn tre utestående dager => appen låses. */
export function isProgramLocked(days: DayInfo[]): boolean {
  return outstandingDays(days).length > MAX_AVAILABLE;
}

export function moneyFor(completed: Record<number, string>): number {
  return Object.keys(completed).length * NOK_PER_DAY;
}

export function completedCount(completed: Record<number, string>): number {
  return Object.keys(completed).length;
}

export function isAnimalUnlocked(unlockAt: number | undefined, completedTotal: number): boolean {
  if (!unlockAt) return true;
  return completedTotal >= unlockAt;
}

/** Hvor lenge hvert ord i ordøvelsene vises før det byttes ut. */
export const WORD_STEP_MS = 5000;

/** Hvilket ord i lista som vises på et gitt tidspunkt i en ordøvelse. */
export function wordIndexFor(ms: number, count: number): number {
  if (count <= 0) return 0;
  return Math.floor(Math.max(0, ms) / WORD_STEP_MS) % count;
}

/** Stjerner per fullført økt (én per skjerm i økta). */
export const STARS_PER_DAY = 22;

/** Stjerner en eldre lagring har tjent seg opp: én økt = alle skjermene. */
export function starsForCompleted(completed: Record<number, string>): number {
  return completedCount(completed) * STARS_PER_DAY;
}

export function canOpenGift(stars: number, cost: number): boolean {
  return stars >= cost;
}

/**
 * Velger en ting til en åpnet gave. Ting som ikke er delt ut før går foran;
 * er hele lista brukt, går den rundt igjen. r er et tall i [0, 1).
 */
export function pickGiftItem<T extends { id: string }>(
  items: readonly T[],
  usedIds: readonly string[],
  r: number,
): T {
  const unused = items.filter((i) => !usedIds.includes(i.id));
  const pool = unused.length > 0 ? unused : items;
  const x = Number.isFinite(r) ? Math.min(0.999999, Math.max(0, r)) : 0;
  return pool[Math.floor(x * pool.length)];
}
