import Dexie, { type Table } from "dexie";
import { DEFAULT_ANIMAL } from "./content";
import { todayISO } from "./logic";

export type ActiveSession = {
  day: number;
  activeMs: number;
  attempts: number;
  startedAt: string;
};

export type AppState = {
  id: "app";
  schemaVersion: 1;
  installDate: string;
  selectedAnimal: string;
  completed: Record<number, string>;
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
    schemaVersion: 1,
    installDate: today,
    selectedAnimal: DEFAULT_ANIMAL,
    completed: {},
    session: null,
    lastSeen: today,
  };
}

export async function loadState(): Promise<AppState> {
  const existing = await db.state.get("app");
  if (existing) return existing;
  const created = freshState();
  await db.state.put(created);
  return created;
}

export async function saveState(state: AppState): Promise<void> {
  await db.state.put(state);
}

export async function resetState(): Promise<AppState> {
  const created = freshState();
  await db.state.put(created);
  return created;
}
