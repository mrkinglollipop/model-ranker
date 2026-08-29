import {
  LANES,
  SEED_MODELS,
  emptyLayout,
  isLaneId,
  rankedLayout,
  type AppState,
  type LaneId,
  type Layout,
  type Model,
} from "./models.ts";

export function cloneLayout(layout: Layout): Layout {
  return {
    splus: [...layout.splus],
    s: [...layout.s],
    a: [...layout.a],
    b: [...layout.b],
    c: [...layout.c],
    d: [...layout.d],
    f: [...layout.f],
    pool: [...layout.pool],
  };
}

export function findLane(layout: Layout, id: string): LaneId | null {
  for (const lane of LANES) {
    if (layout[lane].includes(id)) return lane;
  }
  if (isLaneId(id)) return id;
  return null;
}

export function rankedIds(layout: Layout): string[] {
  return LANES.filter((lane) => lane !== "pool").flatMap((lane) => layout[lane]);
}

export function noneRanked(layout: Layout): boolean {
  return rankedIds(layout).length === 0;
}

export function sanitizeState(state: AppState): AppState {
  const known = new Set(state.models.map((model) => model.id));
  const seen = new Set<string>();
  const layout = emptyLayout([]);

  for (const lane of LANES) {
    const ids = state.layout[lane] ?? [];
    layout[lane] = [];
    for (const id of ids) {
      if (!known.has(id) || seen.has(id)) continue;
      seen.add(id);
      layout[lane].push(id);
    }
  }

  for (const model of state.models) {
    if (!seen.has(model.id)) layout.pool.push(model.id);
  }

  return { models: state.models, layout };
}

export function moveToLane(
  layout: Layout,
  itemId: string,
  to: LaneId,
  overId: string,
): Layout {
  const from = findLane(layout, itemId);
  if (!from) return layout;

  const next = cloneLayout(layout);
  next[from] = next[from].filter((id) => id !== itemId);

  if (overId === to || (isLaneId(overId) && !next[to].includes(overId))) {
    next[to] = [...next[to], itemId];
    return next;
  }

  const overIndex = next[to].indexOf(overId);
  if (overIndex === -1) {
    next[to] = [...next[to], itemId];
    return next;
  }

  next[to] = [
    ...next[to].slice(0, overIndex),
    itemId,
    ...next[to].slice(overIndex),
  ];
  return next;
}

export function reorderInLane(
  layout: Layout,
  lane: LaneId,
  fromIndex: number,
  toIndex: number,
): Layout {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return layout;
  const next = cloneLayout(layout);
  const list = next[lane];
  if (fromIndex >= list.length || toIndex >= list.length) return layout;
  const [item] = list.splice(fromIndex, 1);
  if (!item) return layout;
  list.splice(toIndex, 0, item);
  next[lane] = list;
  return next;
}

export function resetToDefault(
  state: AppState,
  wipeCustom: boolean,
): AppState {
  const customs = wipeCustom
    ? []
    : state.models.filter((model) => model.custom);
  const models: Model[] = [
    ...SEED_MODELS.map((model) => ({ ...model })),
    ...customs,
  ];
  return {
    models,
    layout: rankedLayout(models.map((model) => model.id)),
  };
}

export function upsertModel(state: AppState, model: Model): AppState {
  const index = state.models.findIndex((item) => item.id === model.id);
  if (index === -1) {
    return sanitizeState({
      models: [...state.models, model],
      layout: {
        ...cloneLayout(state.layout),
        pool: [...state.layout.pool, model.id],
      },
    });
  }
  const models = state.models.map((item) =>
    item.id === model.id ? model : item,
  );
  return { ...state, models };
}

export function deleteModel(state: AppState, id: string): AppState {
  return sanitizeState({
    models: state.models.filter((model) => model.id !== id),
    layout: state.layout,
  });
}

export function modelMap(models: Model[]): Map<string, Model> {
  return new Map(models.map((model) => [model.id, model]));
}

export function hasCustomModels(state: AppState): boolean {
  return state.models.some((model) => model.custom);
}
