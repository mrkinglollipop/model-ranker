import { describe, expect, it } from "vitest";
import {
  MATT_RANKING,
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
  resetToDefault,
  sanitizeState,
  upsertModel,
} from "./state.ts";

describe("default ranking", () => {
  it("starts on Matt's placements and leaves unnamed models unranked", () => {
    const state = defaultState();
    expect(state.models.map((model) => model.name)).toEqual([
      "Claude Fable 5",
      "Claude Opus 5",
      "Claude Opus 4.8",
      "Claude Sonnet 5",
      "Claude Haiku",
      "GPT-5.6 Sol",
      "GPT-5.6 Terra",
      "GPT-5.6 Luna",
      "DeepSeek V4 Flash",
      "DeepSeek V4 Pro",
      "Kimi K3",
      "Grok 4.6",
      "Grok 4.5",
      "GLM 5.3",
      "GLM 5.2",
      "Cursor Composer 2.5",
      "Gemini 3.5 Flash",
      "Gemini 3.7 Flash",
      "Gemini 3.1 Pro",
      "Muse Spark",
      "Inkling",
      "Inkling-Small",
    ]);
    expect(state.layout.splus).toEqual([...MATT_RANKING.splus]);
    expect(state.layout.s).toEqual([...MATT_RANKING.s]);
    expect(state.layout.a).toEqual([...MATT_RANKING.a]);
    expect(state.layout.b).toEqual([...MATT_RANKING.b]);
    expect(state.layout.c).toEqual([...MATT_RANKING.c]);
    expect(state.layout.d).toEqual([]);
    expect(state.layout.f).toEqual([...MATT_RANKING.f]);
    expect(state.layout.pool).toEqual([
      "gpt-5.6-terra",
      "gpt-5.6-luna",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "glm-5.3",
      "gemini-3.7-flash",
      "gemini-3.1-pro",
      "muse-spark",
      "inkling",
      "inkling-small",
    ]);
    expect(state.layout.f).not.toContain("glm-5.3");
    expect(state.layout.f).not.toContain("gemini-3.7-flash");
    expect(state.layout.f).not.toContain("gemini-3.1-pro");
    expect(state.layout.b).toEqual([
      "grok-4.6",
      "claude-sonnet-5",
      "claude-opus-4.8",
      "cursor-composer-2.5",
    ]);
    expect(state.layout.pool).not.toContain("cursor-composer-2.5");
    expect(state.layout.pool).not.toContain("gemini-3.5-flash");
    expect(state.layout.pool).toContain("gemini-3.7-flash");
    expect(state.layout.pool).toContain("gemini-3.1-pro");
    expect(noneRanked(state.layout)).toBe(false);
    expect(SEED_MODELS).toHaveLength(22);
    expect(SEED_IDS).toHaveLength(22);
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

describe("resetToDefault", () => {
  it("restores Matt's ranking and keeps custom models in the pool", () => {
    const custom = newCustomModel({ name: "Ox", logoUrl: null });
    let state = defaultState();
    state = {
      ...state,
      layout: moveToLane(state.layout, "claude-fable-5", "f", "f"),
    };
    state = upsertModel(state, custom);
    state = {
      ...state,
      layout: moveToLane(state.layout, custom.id, "s", "s"),
    };

    const reset = resetToDefault(state, false);
    expect(reset.layout.splus).toEqual(["claude-fable-5"]);
    expect(reset.layout.s).toEqual(["gpt-5.6-sol"]);
    expect(reset.layout.pool).toContain(custom.id);
    expect(reset.layout.s).not.toContain(custom.id);
    expect(reset.models.some((model) => model.id === custom.id)).toBe(true);
  });

  it("wipes custom models when asked and restores deleted seeds", () => {
    const custom = newCustomModel({ name: "Ox", logoUrl: null });
    let state = deleteModel(defaultState(), "claude-fable-5");
    state = upsertModel(state, custom);

    const wiped = resetToDefault(state, true);
    expect(wiped.models.some((model) => model.custom)).toBe(false);
    expect(wiped.models.map((model) => model.id)).toEqual(SEED_IDS);
    expect(wiped.layout.splus).toEqual(["claude-fable-5"]);
    expect(noneRanked(wiped.layout)).toBe(false);
  });
});
