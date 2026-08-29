import { describe, expect, it } from "vitest";
import { defaultState } from "./models.ts";
import { dumpState, loadState } from "./persistence.ts";
import { moveToLane, noneRanked } from "./state.ts";

describe("persistence", () => {
  it("reloads a saved ranking", () => {
    let state = defaultState();
    state = {
      ...state,
      layout: moveToLane(state.layout, "muse-spark", "d", "d"),
    };
    const raw = dumpState(state);
    const loaded = loadState(raw);
    expect(loaded.layout.d).toEqual(["muse-spark"]);
    expect(noneRanked(loaded.layout)).toBe(false);
  });

  it("falls back to Matt's ranking on junk", () => {
    const loaded = loadState("{not json");
    expect(loaded.layout.splus).toEqual(defaultState().layout.splus);
    expect(loaded.layout.f).toEqual(["claude-haiku", "glm-5.2", "gemini-3.5-flash"]);
    expect(noneRanked(loaded.layout)).toBe(false);
  });
});
