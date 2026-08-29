export const TIERS = ["splus", "s", "a", "b", "c", "d", "f"] as const;
export type TierId = (typeof TIERS)[number];
export type LaneId = TierId | "pool";

export const LANES: readonly LaneId[] = [...TIERS, "pool"];

export type Model = {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  lab: string;
  accent: string;
  ink: string;
  custom: boolean;
  logoUrl: string | null;
};

export type Layout = Record<LaneId, string[]>;

export type AppState = {
  models: Model[];
  layout: Layout;
};

export const TIER_META: Record<
  TierId,
  { label: string; color: string; ink: string }
> = {
  splus: { label: "S+", color: "#ff4d6d", ink: "#1a080c" },
  s: { label: "S", color: "#ff7f7f", ink: "#1a0c0c" },
  a: { label: "A", color: "#ffbf7f", ink: "#1a1208" },
  b: { label: "B", color: "#ffff7f", ink: "#1a1608" },
  c: { label: "C", color: "#7fff7f", ink: "#081408" },
  d: { label: "D", color: "#7fbfff", ink: "#081018" },
  f: { label: "F", color: "#c8c8c8", ink: "#161616" },
};

const ANTHROPIC = { lab: "Anthropic", accent: "#d97757", ink: "#1a0f0c" };
const OPENAI = { lab: "OpenAI", accent: "#10a37f", ink: "#04140f" };
const DEEPSEEK = { lab: "DeepSeek", accent: "#4d6bfe", ink: "#f4f6ff" };
const MOONSHOT = { lab: "Moonshot", accent: "#6c5ce7", ink: "#f4f2ff" };
const XAI = { lab: "xAI", accent: "#e8e8e8", ink: "#111111" };
const ZHIPU = { lab: "Zhipu", accent: "#1a73e8", ink: "#f3f8ff" };
const CURSOR = { lab: "Cursor", accent: "#f54e00", ink: "#fff4ee" };
const GOOGLE = { lab: "Google", accent: "#8ab4f8", ink: "#0b1220" };
const META = { lab: "Meta", accent: "#0668e1", ink: "#f3f8ff" };
const TINKER = { lab: "Thinking Machines", accent: "#e07a5f", ink: "#1a0e0c" };

const LAB_LOGO: Record<string, string> = {
  Anthropic: "/logos/anthropic.svg",
  OpenAI: "/logos/openai.svg",
  DeepSeek: "/logos/deepseek.svg",
  Moonshot: "/logos/moonshot.svg",
  xAI: "/logos/xai.svg",
  Zhipu: "/logos/zhipu.svg",
  Cursor: "/logos/cursor.svg",
  Google: "/logos/google.svg",
  Meta: "/logos/meta.svg",
  "Thinking Machines": "/logos/tinker.svg",
};

function seed(
  partial: Omit<Model, "custom" | "logoUrl"> & { custom?: boolean; logoUrl?: string | null },
): Model {
  return {
    custom: false,
    logoUrl: LAB_LOGO[partial.lab] ?? null,
    ...partial,
  };
}

export const SEED_MODELS: Model[] = [
  seed({
    id: "claude-fable-5",
    name: "Claude Fable 5",
    shortName: "Fable 5",
    initials: "F5",
    ...ANTHROPIC,
  }),
  seed({
    id: "claude-opus-5",
    name: "Claude Opus 5",
    shortName: "Opus 5",
    initials: "O5",
    ...ANTHROPIC,
  }),
  seed({
    id: "claude-opus-4.8",
    name: "Claude Opus 4.8",
    shortName: "Opus 4.8",
    initials: "O4",
    ...ANTHROPIC,
  }),
  seed({
    id: "claude-sonnet-5",
    name: "Claude Sonnet 5",
    shortName: "Sonnet 5",
    initials: "S5",
    ...ANTHROPIC,
  }),
  seed({
    id: "claude-haiku",
    name: "Claude Haiku 4.5",
    shortName: "Haiku 4.5",
    initials: "H4",
    ...ANTHROPIC,
  }),
  seed({
    id: "gpt-5.6-sol",
    name: "GPT-5.6 Sol",
    shortName: "5.6 Sol",
    initials: "So",
    ...OPENAI,
  }),
  seed({
    id: "gpt-5.6-terra",
    name: "GPT-5.6 Terra",
    shortName: "5.6 Terra",
    initials: "Te",
    ...OPENAI,
  }),
  seed({
    id: "gpt-5.6-luna",
    name: "GPT-5.6 Luna",
    shortName: "5.6 Luna",
    initials: "Lu",
    ...OPENAI,
  }),
  seed({
    id: "deepseek-v4-flash",
    name: "DeepSeek V4 Flash",
    shortName: "V4 Flash",
    initials: "DF",
    ...DEEPSEEK,
  }),
  seed({
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    shortName: "V4 Pro",
    initials: "DP",
    ...DEEPSEEK,
  }),
  seed({
    id: "kimi-k3",
    name: "Kimi K3",
    shortName: "Kimi K3",
    initials: "K3",
    ...MOONSHOT,
  }),
  seed({
    id: "grok-4.6",
    name: "Grok 4.6",
    shortName: "Grok 4.6",
    initials: "G4",
    ...XAI,
  }),
  seed({
    id: "grok-4.5",
    name: "Grok 4.5",
    shortName: "Grok 4.5",
    initials: "45",
    ...XAI,
  }),
  seed({
    id: "glm-5.3",
    name: "GLM 5.3",
    shortName: "GLM 5.3",
    initials: "G5",
    ...ZHIPU,
  }),
  seed({
    id: "glm-5.2",
    name: "GLM 5.2",
    shortName: "GLM 5.2",
    initials: "52",
    ...ZHIPU,
  }),
  seed({
    id: "cursor-composer-2.5",
    name: "Cursor Composer 2.5",
    shortName: "Composer 2.5",
    initials: "C2",
    ...CURSOR,
  }),
  seed({
    id: "gemini-3.5-flash",
    name: "Gemini 3.5 Flash",
    shortName: "3.5 Flash",
    initials: "G3",
    ...GOOGLE,
  }),
  seed({
    id: "gemini-3.7-flash",
    name: "Gemini 3.7 Flash",
    shortName: "3.7 Flash",
    initials: "Gf",
    ...GOOGLE,
  }),
  seed({
    id: "gemini-3.1-pro",
    name: "Gemini 3.1 Pro",
    shortName: "3.1 Pro",
    initials: "Gp",
    ...GOOGLE,
  }),
  seed({
    id: "muse-spark",
    name: "Muse Spark",
    shortName: "Muse Spark",
    initials: "MS",
    ...META,
  }),
  seed({
    id: "inkling",
    name: "Inkling",
    shortName: "Inkling",
    initials: "In",
    ...TINKER,
  }),
  seed({
    id: "inkling-small",
    name: "Inkling-Small",
    shortName: "Inkling-S",
    initials: "IS",
    ...TINKER,
  }),
];

export const SEED_IDS = SEED_MODELS.map((model) => model.id);

/** Matt's placements, left to right. Only models he named. */
export const MATT_RANKING: Record<TierId, readonly string[]> = {
  splus: ["claude-fable-5"],
  s: ["gpt-5.6-sol"],
  a: ["claude-opus-5"],
  b: ["grok-4.6", "claude-sonnet-5", "claude-opus-4.8", "cursor-composer-2.5"],
  c: ["kimi-k3", "grok-4.5"],
  d: ["gemini-3.1-pro"],
  f: ["claude-haiku", "glm-5.2", "gemini-3.5-flash"],
};

export function emptyLayout(modelIds: readonly string[]): Layout {
  return {
    splus: [],
    s: [],
    a: [],
    b: [],
    c: [],
    d: [],
    f: [],
    pool: [...modelIds],
  };
}

export function rankedLayout(modelIds: readonly string[]): Layout {
  const known = new Set(modelIds);
  const placed = new Set<string>();
  const layout = emptyLayout([]);
  for (const tier of TIERS) {
    layout[tier] = MATT_RANKING[tier].filter((id) => known.has(id));
    for (const id of layout[tier]) placed.add(id);
  }
  layout.pool = modelIds.filter((id) => !placed.has(id));
  return layout;
}

export function defaultState(): AppState {
  return {
    models: SEED_MODELS.map((model) => ({ ...model })),
    layout: rankedLayout(SEED_IDS),
  };
}

export function isLaneId(value: string): value is LaneId {
  return (LANES as readonly string[]).includes(value);
}

export function isTierId(value: string): value is TierId {
  return (TIERS as readonly string[]).includes(value);
}

export function initialsFromName(name: string): string {
  const parts = name
    .trim()
    .split(/[\s/_-]+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) {
    const word = parts[0];
    return word.slice(0, 2).toUpperCase();
  }
  const first = parts[0][0] ?? "";
  const last = parts[parts.length - 1][0] ?? "";
  return (first + last).toUpperCase();
}

export function newCustomModel(input: {
  name: string;
  logoUrl: string | null;
}): Model {
  const name = input.name.trim();
  return {
    id: `c_${crypto.randomUUID()}`,
    name,
    shortName: name,
    initials: initialsFromName(name),
    lab: "Custom",
    accent: "#8a8a8a",
    ink: "#111111",
    custom: true,
    logoUrl: input.logoUrl,
  };
}
