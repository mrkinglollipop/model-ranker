import {
  SEED_MODELS,
  emptyLayout,
  initialsFromName,
  isLaneId,
  type AppState,
  type LaneId,
  type Layout,
  type Model,
} from "./models.ts";
import { sanitizeState } from "./state.ts";

export type CompactShare = {
  v: 1;
  l: Partial<Record<LaneId, string[]>>;
  c?: CompactCustom[];
  e?: CompactEdit[];
  x?: string[];
};

type CompactCustom = {
  id: string;
  n: string;
  u?: string;
  a?: string;
};

type CompactEdit = {
  id: string;
  n?: string;
  s?: string;
  u?: string | null;
};

const SEED_BY_ID = new Map(SEED_MODELS.map((model) => [model.id, model]));

export function toCompactShare(state: AppState): CompactShare {
  const l: CompactShare["l"] = {};
  for (const lane of Object.keys(state.layout) as LaneId[]) {
    const ids = state.layout[lane];
    if (ids.length > 0) l[lane] = ids;
  }

  const customs: CompactCustom[] = [];
  const edits: CompactEdit[] = [];
  const presentSeed = new Set<string>();

  for (const model of state.models) {
    if (model.custom) {
      const custom: CompactCustom = { id: model.id, n: model.name };
      if (model.logoUrl) custom.u = model.logoUrl;
      if (model.accent !== "#8a8a8a") custom.a = model.accent;
      customs.push(custom);
      continue;
    }
    presentSeed.add(model.id);
    const seed = SEED_BY_ID.get(model.id);
    if (!seed) continue;
    const edit: CompactEdit = { id: model.id };
    if (model.name !== seed.name) edit.n = model.name;
    if (model.shortName !== seed.shortName) edit.s = model.shortName;
    if (model.logoUrl !== seed.logoUrl) edit.u = model.logoUrl;
    if (edit.n !== undefined || edit.s !== undefined || edit.u !== undefined) {
      edits.push(edit);
    }
  }

  const deleted = SEED_MODELS.map((model) => model.id).filter(
    (id) => !presentSeed.has(id),
  );

  const share: CompactShare = { v: 1, l };
  if (customs.length > 0) share.c = customs;
  if (edits.length > 0) share.e = edits;
  if (deleted.length > 0) share.x = deleted;
  return share;
}

export function fromCompactShare(share: CompactShare): AppState {
  const deleted = new Set(share.x ?? []);
  const editById = new Map((share.e ?? []).map((edit) => [edit.id, edit]));
  const models: Model[] = [];

  for (const seed of SEED_MODELS) {
    if (deleted.has(seed.id)) continue;
    const edit = editById.get(seed.id);
    if (!edit) {
      models.push({ ...seed });
      continue;
    }
    models.push({
      ...seed,
      name: edit.n ?? seed.name,
      shortName: edit.s ?? seed.shortName,
      logoUrl: edit.u === undefined ? seed.logoUrl : edit.u,
    });
  }

  for (const custom of share.c ?? []) {
    const name = custom.n.trim();
    if (!name || !custom.id) continue;
    models.push({
      id: custom.id,
      name,
      shortName: name,
      initials: initialsFromName(name),
      lab: "Custom",
      accent: custom.a ?? "#8a8a8a",
      ink: "#111111",
      custom: true,
      logoUrl: custom.u ?? null,
    });
  }

  const known = new Set(models.map((model) => model.id));
  const layout: Layout = emptyLayout([]);
  const placed = new Set<string>();

  for (const [lane, ids] of Object.entries(share.l)) {
    if (!isLaneId(lane) || !Array.isArray(ids)) continue;
    layout[lane] = [];
    for (const id of ids) {
      if (typeof id !== "string" || !known.has(id) || placed.has(id)) continue;
      placed.add(id);
      layout[lane].push(id);
    }
  }

  for (const model of models) {
    if (!placed.has(model.id)) layout.pool.push(model.id);
  }

  return sanitizeState({ models, layout });
}

export function encodeShare(share: CompactShare): string {
  const json = JSON.stringify(share);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(raw: string): CompactShare | null {
  try {
    const padded =
      raw.length % 4 === 0 ? raw : raw + "=".repeat(4 - (raw.length % 4));
    const binary = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return parseCompactShare(json);
  } catch {
    return null;
  }
}

export function parseCompactShare(value: unknown): CompactShare | null {
  if (!isRecord(value)) return null;
  if (value.v !== 1) return null;
  if (!isRecord(value.l)) return null;

  const l: CompactShare["l"] = {};
  for (const [key, ids] of Object.entries(value.l)) {
    if (!isLaneId(key) || !isStringArray(ids)) return null;
    l[key] = ids;
  }

  const share: CompactShare = { v: 1, l };

  if (value.c !== undefined) {
    if (!Array.isArray(value.c)) return null;
    const customs: CompactCustom[] = [];
    for (const item of value.c) {
      if (!isRecord(item) || typeof item.id !== "string" || typeof item.n !== "string") {
        return null;
      }
      const custom: CompactCustom = { id: item.id, n: item.n };
      if (item.u !== undefined) {
        if (typeof item.u !== "string") return null;
        custom.u = item.u;
      }
      if (item.a !== undefined) {
        if (typeof item.a !== "string") return null;
        custom.a = item.a;
      }
      customs.push(custom);
    }
    share.c = customs;
  }

  if (value.e !== undefined) {
    if (!Array.isArray(value.e)) return null;
    const edits: CompactEdit[] = [];
    for (const item of value.e) {
      if (!isRecord(item) || typeof item.id !== "string") return null;
      const edit: CompactEdit = { id: item.id };
      if (item.n !== undefined) {
        if (typeof item.n !== "string") return null;
        edit.n = item.n;
      }
      if (item.s !== undefined) {
        if (typeof item.s !== "string") return null;
        edit.s = item.s;
      }
      if (item.u !== undefined) {
        if (item.u !== null && typeof item.u !== "string") return null;
        edit.u = item.u;
      }
      edits.push(edit);
    }
    share.e = edits;
  }

  if (value.x !== undefined) {
    if (!isStringArray(value.x)) return null;
    share.x = value.x;
  }

  return share;
}

export function shareParamFromLocation(
  search: string,
): CompactShare | null {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const raw = params.get("r");
  if (!raw) return null;
  return decodeShare(raw);
}

export function buildShareUrl(origin: string, pathname: string, state: AppState): string {
  const encoded = encodeShare(toCompactShare(state));
  const path = pathname.endsWith("/") && pathname !== "/" ? pathname.slice(0, -1) : pathname;
  return `${origin}${path}?r=${encoded}`;
}

export function stripShareSearch(search: string): string {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  params.delete("r");
  const next = params.toString();
  return next ? `?${next}` : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}