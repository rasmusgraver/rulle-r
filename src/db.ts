import Dexie, { type Table } from "dexie";
import { DEFAULT_ANIMAL } from "./content";
import { starsForCompleted, todayISO } from "./logic";

export type ActiveSession = {
  day: number;
  activeMs: number;
  attempts: number;
  startedAt: string;
};

export type AppState = {
  id: "app";
  schemaVersion: 2;
  installDate: string;
  selectedAnimal: string;
  completed: Record<number, string>;
  /** Stjerner til gode. Tjente stjerner er permanente, brukes på gaver. */
  stars: number;
  /** Gave-id -> id på tingen som kom ut av pakken. */
  openedGifts: Record<string, string>;
  session: ActiveSession | null;
  lastSeen: string;
};

class RulleDB extends Dexie {
  state!: Table<AppState, string>;

  constructor() {
    super("rulle-r");
    this.version(1).stores({ state: "id" });
  }
}

export const db = new RulleDB();

export function freshState(now = new Date()): AppState {
  const today = todayISO(now);
  return {
    id: "app",
    schemaVersion: 2,
    installDate: today,
    selectedAnimal: DEFAULT_ANIMAL,
    completed: {},
    stars: 0,
    openedGifts: {},
    session: null,
    lastSeen: today,
  };
}

export async function loadState(): Promise<AppState> {
  const existing = await db.state.get("app");
  if (existing) {
    if (existing.schemaVersion === 2 && typeof existing.stars === "number" && existing.openedGifts) {
      return existing;
    }
    // Oppgradering fra v1: stjerner fantes bare i økta og ble nullstilt.
    // Fullførte dager får stjernene sine etterpå; ingen gaver er åpnet ennå.
    const migrated: AppState = {
      ...existing,
      schemaVersion: 2,
      stars: existing.stars ?? starsForCompleted(existing.completed),
      openedGifts: existing.openedGifts ?? {},
    };
    await db.state.put(migrated);
    return migrated;
  }
  const created = freshState();
  await db.state.put(created);
  return created;
}

export async function saveState(state: AppState): Promise<void> {
  await db.state.put(state);
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function loadStateSafe(): Promise<AppState | null> {
  try {
    return await loadState();
  } catch {
    await delay(250);
    try {
      return await loadState();
    } catch {
      return null;
    }
  }
}

export async function saveStateSafe(state: AppState): Promise<void> {
  try {
    await saveState(state);
  } catch {
    await delay(250);
    try {
      await saveState(state);
    } catch {
      console.error("RulleR: klarte ikke lagre fremgangen i IndexedDB");
    }
  }
}

export async function resetState(): Promise<AppState> {
  const created = freshState();
  await saveStateSafe(created);
  return created;
}
