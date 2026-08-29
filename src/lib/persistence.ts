import { defaultState, type AppState, type Layout, type Model } from "./models.ts";
import { isLaneId } from "./models.ts";
import { sanitizeState } from "./state.ts";

export const STORAGE_KEY = "king-lollipop-ranking.v5";

type StoredState = {
  v: 1;
  models: Model[];
  layout: Layout;
};

export function loadState(raw: string | null): AppState {
  if (!raw) return defaultState();
  try {
    const parsed: unknown = JSON.parse(raw);
    const state = parseStoredState(parsed);
    return state ? sanitizeState(state) : defaultState();
  } catch {
    return defaultState();
  }
}

export function dumpState(state: AppState): string {
  const stored: StoredState = {
    v: 1,
    models: state.models,
    layout: state.layout,
  };
  return JSON.stringify(stored);
}

function parseStoredState(value: unknown): AppState | null {
  if (!isRecord(value) || value.v !== 1) return null;
  if (!Array.isArray(value.models) || !isRecord(value.layout)) return null;

  const models: Model[] = [];
  for (const item of value.models) {
    const model = parseModel(item);
    if (!model) return null;
    models.push(model);
  }

  const layout: Layout = {
    splus: [],
    s: [],
    a: [],
    b: [],
    c: [],
    d: [],
    f: [],
    pool: [],
  };

  for (const [key, ids] of Object.entries(value.layout)) {
    if (!isLaneId(key) || !isStringArray(ids)) return null;
    layout[key] = ids;
  }

  return { models, layout };
}

function parseModel(value: unknown): Model | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== "string" || typeof value.name !== "string") return null;
  if (typeof value.shortName !== "string" || typeof value.initials !== "string") {
    return null;
  }
  if (typeof value.lab !== "string" || typeof value.accent !== "string") return null;
  if (typeof value.ink !== "string" || typeof value.custom !== "boolean") return null;
  if (value.logoUrl !== null && typeof value.logoUrl !== "string") return null;
  return {
    id: value.id,
    name: value.name,
    shortName: value.shortName,
    initials: value.initials,
    lab: value.lab,
    accent: value.accent,
    ink: value.ink,
    custom: value.custom,
    logoUrl: value.logoUrl,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
