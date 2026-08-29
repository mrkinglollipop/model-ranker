import { describe, expect, it } from "vitest";
import {
  SEED_IDS,
  SEED_MODELS,
  defaultState,
  emptyLayout,
  newCustomModel,
} from "./models.ts";
import {
  deleteModel,
  findLane,
  moveToLane,
  noneRanked,
  resetToUnranked,
  sanitizeState,
  upsertModel,
} from "./state.ts";

describe("default ranking", () => {
  it("starts with every seed model unranked and none extra", () => {
    const state = defaultState();
    expect(state.models.map((model) => model.name)).toEqual([
      "Claude Fable 5",
      "Claude Opus 5",
      "Claude Sonnet 5",
      "GPT-5.6 Sol",
      "GPT-5.6 Terra",
      "GPT-5.6 Luna",
      "DeepSeek V4 Flash",
      "DeepSeek V4 Pro",
      "Kimi K3",
      "Grok 4.6",
      "GLM 5.3",
      "Cursor Composer 2.5",
      "Gemini 3.7 Flash",
      "Gemini 3.1 Pro",
      "Muse Spark",
      "Inkling",
      "Inkling-Small",
    ]);
    expect(state.layout.pool).toEqual(SEED_IDS);
    expect(noneRanked(state.layout)).toBe(true);
    expect(SEED_MODELS).toHaveLength(17);
  });
});

describe("moveToLane", () => {
  it("moves a tile from the pool into a tier at the drop index", () => {
    const layout = emptyLayout(["m1", "m2", "m3"]);
    const next = moveToLane(layout, "m2", "s", "pool");
    expect(next.s).toEqual(["m2"]);
    expect(next.pool).toEqual(["m1", "m3"]);
    expect(findLane(next, "m2")).toBe("s");
  });

  it("inserts before the tile you drop on", () => {
    const layout = {
      ...emptyLayout([]),
      s: ["m1", "m3"],
      pool: ["m2"],
    };
    const next = moveToLane(layout, "m2", "s", "m3");
    expect(next.s).toEqual(["m1", "m2", "m3"]);
  });
});

describe("sanitizeState", () => {
  it("drops unknown ids and parks orphans in the pool", () => {
    const state = sanitizeState({
      models: defaultState().models.slice(0, 2),
      layout: {
        ...emptyLayout([]),
        splus: ["claude-fable-5", "nope"],
        s: ["claude-fable-5"],
      },
    });
    expect(state.layout.splus).toEqual(["claude-fable-5"]);
    expect(state.layout.s).toEqual([]);
    expect(state.layout.pool).toEqual(["claude-opus-5"]);
  });
});

describe("resetToUnranked", () => {
  it("returns every tile to the pool and keeps custom models", () => {
    const custom = newCustomModel({ name: "Ox", logoUrl: null });
    let state = defaultState();
    state = {
      ...state,
      layout: moveToLane(state.layout, "claude-fable-5", "splus", "splus"),
    };
    state = upsertModel(state, custom);
    state = {
      ...state,
      layout: moveToLane(state.layout, custom.id, "s", "s"),
    };

    const reset = resetToUnranked(state, false);
    expect(noneRanked(reset.layout)).toBe(true);
    expect(reset.layout.pool).toContain(custom.id);
    expect(reset.models.some((model) => model.id === custom.id)).toBe(true);
  });

  it("wipes custom models when asked and restores deleted seeds", () => {
    const custom = newCustomModel({ name: "Ox", logoUrl: null });
    let state = deleteModel(defaultState(), "claude-fable-5");
    state = upsertModel(state, custom);

    const wiped = resetToUnranked(state, true);
    expect(wiped.models.some((model) => model.custom)).toBe(false);
    expect(wiped.models.map((model) => model.id)).toEqual(SEED_IDS);
    expect(noneRanked(wiped.layout)).toBe(true);
  });
});
