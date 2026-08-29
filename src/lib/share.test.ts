import { describe, expect, it } from "vitest";
import { defaultState, emptyLayout, newCustomModel } from "./models.ts";
import { moveToLane, resetToDefault, upsertModel } from "./state.ts";
import {
  buildShareUrl,
  decodeShare,
  encodeShare,
  fromCompactShare,
  shareParamFromLocation,
  stripShareSearch,
  toCompactShare,
} from "./share.ts";

describe("share codec", () => {
  it("roundtrips a ranking including custom models", () => {
    const custom = newCustomModel({
      name: "Ox",
      logoUrl: "https://example.com/ox.png",
    });
    let state = defaultState();
    state = {
      ...state,
      layout: {
        ...emptyLayout(state.models.map((model) => model.id)),
        splus: ["claude-fable-5"],
        s: ["gpt-5.6-sol"],
      },
    };
    state.layout.pool = state.layout.pool.filter(
      (id) => id !== "claude-fable-5" && id !== "gpt-5.6-sol",
    );
    state = upsertModel(state, custom);
    state = {
      ...state,
      layout: moveToLane(state.layout, custom.id, "a", "a"),
    };

    const compact = toCompactShare(state);
    expect(compact.l.splus).toEqual(["claude-fable-5"]);
    expect(compact.l.s).toEqual(["gpt-5.6-sol"]);
    expect(compact.l.a).toEqual([custom.id]);
    expect(compact.c?.[0]?.n).toBe("Ox");

    const restored = fromCompactShare(compact);
    expect(restored.layout.splus).toEqual(["claude-fable-5"]);
    expect(restored.layout.s).toEqual(["gpt-5.6-sol"]);
    expect(restored.layout.a).toEqual([custom.id]);
    expect(restored.models.find((model) => model.id === custom.id)?.logoUrl).toBe(
      "https://example.com/ox.png",
    );
    expect(restored.layout.pool).not.toContain("claude-fable-5");
  });

  it("survives url-safe base64 with unicode names", () => {
    const custom = newCustomModel({ name: "模型", logoUrl: null });
    const state = upsertModel(defaultState(), custom);
    const encoded = encodeShare(toCompactShare(state));
    expect(encoded).not.toMatch(/[+/=]/);
    const decoded = decodeShare(encoded);
    expect(decoded).not.toBeNull();
    if (!decoded) return;
    const restored = fromCompactShare(decoded);
    expect(restored.models.some((model) => model.name === "模型")).toBe(true);
  });

  it("builds and reads a share url, then strips the param", () => {
    let state = defaultState();
    state = {
      ...state,
      layout: moveToLane(state.layout, "muse-spark", "d", "d"),
    };
    const url = buildShareUrl("https://example.com", "/rank/", state);
    const parsed = new URL(url);
    expect(parsed.searchParams.get("r")).toBeTruthy();
    const share = shareParamFromLocation(parsed.search);
    expect(share).not.toBeNull();
    if (!share) return;
    const restored = fromCompactShare(share);
    expect(restored.layout.d).toEqual(["muse-spark"]);
    expect(stripShareSearch(parsed.search)).toBe("");
  });

  it("treats an empty compact layout as fully unranked", () => {
    const restored = fromCompactShare({ v: 1, l: {} });
    expect(restored.layout.splus).toEqual([]);
    expect(restored.layout.pool).toEqual(
      defaultState().models.map((model) => model.id),
    );
    const reset = resetToDefault(restored, true);
    expect(reset.layout.splus).toEqual(["claude-fable-5"]);
    expect(reset.layout.f).toEqual(["claude-haiku", "glm-5.2", "gemini-3.5-flash"]);
  });
});
