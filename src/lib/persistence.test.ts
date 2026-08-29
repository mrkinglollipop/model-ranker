import { describe, expect, it } from "vitest";
import { defaultState } from "./models.ts";
import { dumpState, loadState } from "./persistence.ts";
import { moveToLane, noneRanked } from "./state.ts";

describe("persistence", () => {
  it("reloads a saved ranking", () => {
    let state = defaultState();
    state = {
      ...state,
      layout: moveToLane(state.layout, "muse-spark", "c", "c"),
    };
    const raw = dumpState(state);
    const loaded = loadState(raw);
    expect(loaded.layout.c).toEqual(["muse-spark"]);
    expect(noneRanked(loaded.layout)).toBe(false);
  });

  it("falls back to an unranked board on junk", () => {
    const loaded = loadState("{not json");
    expect(loaded.layout.pool).toEqual(defaultState().layout.pool);
    expect(noneRanked(loaded.layout)).toBe(true);
  });
});
