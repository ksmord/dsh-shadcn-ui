import { normalizeHex, resolveColor } from "./color.ts";
import { composeTheme, titleCase } from "./themes.ts";

/** 48 dsh-go theme color keys -> source spec (CSS variable name or literal hex). */
export const COLOR_MAP = {
  backdropTop: "background",
  backdropBottom: "card",
  glowPrimary: "primary",
  glowSecondary: "chart-2",
  surface: "background",
  onSurface: "foreground",
  onSurfaceVariant: "muted-foreground",
  outline: "border",
  outlineVariant: "input",
  primary: "primary",
  onPrimary: "primary-foreground",
  primaryContainer: "secondary",
  onPrimaryContainer: "secondary-foreground",
  userBubble: "primary",
  onUserBubble: "primary-foreground",
  assistantBubble: "card",
  onAssistantBubble: "card-foreground",
  codeWellBg: "surface",
  codeWellHeader: "secondary",
  codeWellFg: "foreground",
  codeWellBorder: "border",
  link: "#2563eb",
  heading: "foreground",
  rule: "border",
  userBubbleBorder: "primary",
  assistantBorder: "border",
  composerFill: "card",
  composerBorder: "input",
  sendButton: "primary",
  onSendButton: "primary-foreground",
  inlineCodeBg: "muted",
  inlineCodeFg: "foreground",
  patternInk: "border",
  cardFill: "card",
  chromeFill: "background",
  sheetFill: "popover",
  hairline: "border",
  textTertiary: "muted-foreground",
  success: "#16a34a",
  warning: "#f59e0b",
  danger: "destructive",
  info: "#2563eb",
  syntaxKeyword: "#7c3aed",
  syntaxString: "#16a34a",
  syntaxNumber: "#ea580c",
  syntaxComment: "muted-foreground",
  syntaxFunction: "#2563eb",
  syntaxType: "#0891b2",
} as const;

export const DSH_COLOR_KEYS = Object.keys(COLOR_MAP) as (keyof typeof COLOR_MAP)[];

/** Fallback variable chains used when a variable is missing from the merged theme. */
const FALLBACK_VARS: Record<string, string[]> = {
  background: [],
  foreground: [],
  card: ["background"],
  "card-foreground": ["foreground"],
  popover: ["card", "background"],
  "popover-foreground": ["foreground"],
  primary: [],
  "primary-foreground": [],
  secondary: ["muted", "background"],
  "secondary-foreground": ["foreground"],
  muted: ["secondary", "background"],
  "muted-foreground": ["foreground"],
  border: ["input", "foreground"],
  input: ["border", "foreground"],
  destructive: [],
  "chart-2": ["primary"],
};

const MODE_DEFAULTS: Record<"light" | "dark", Record<string, string>> = {
  light: {
    background: "#ffffff",
    foreground: "#09090b",
    card: "#ffffff",
    "card-foreground": "#09090b",
    popover: "#ffffff",
    "popover-foreground": "#09090b",
    primary: "#18181b",
    "primary-foreground": "#fafafa",
    secondary: "#f4f4f5",
    "secondary-foreground": "#18181b",
    muted: "#f4f4f5",
    "muted-foreground": "#71717a",
    border: "#e4e4e7",
    input: "#e4e4e7",
    destructive: "#ef4444",
    "chart-2": "#71717a",
  },
  dark: {
    background: "#09090b",
    foreground: "#fafafa",
    card: "#18181b",
    "card-foreground": "#fafafa",
    popover: "#18181b",
    "popover-foreground": "#fafafa",
    primary: "#fafafa",
    "primary-foreground": "#18181b",
    secondary: "#27272a",
    "secondary-foreground": "#fafafa",
    muted: "#27272a",
    "muted-foreground": "#a1a1aa",
    border: "#27272a",
    input: "#27272a",
    destructive: "#dc2626",
    "chart-2": "#a1a1aa",
  },
};

/** Resolve one CSS variable to a 6-digit hex using fallback chains; alpha is composited over background. */
function resolveVar(
  vars: Record<string, string>,
  name: string,
  mode: "light" | "dark",
  backgroundHex: string,
  seen: Set<string> = new Set(),
): string {
  if (seen.has(name)) throw new Error(`Circular color variable reference: ${[...seen, name].join(" -> ")}`);
  seen.add(name);
  const raw = vars[name];
  if (typeof raw === "string" && raw.trim() !== "") {
    return resolveColor(raw, backgroundHex);
  }
  for (const alt of FALLBACK_VARS[name] ?? []) {
    if (typeof vars[alt] === "string" && vars[alt].trim() !== "") {
      return resolveVar(vars, alt, mode, backgroundHex, seen);
    }
    if (MODE_DEFAULTS[mode][alt]) return MODE_DEFAULTS[mode][alt];
  }
  const def = MODE_DEFAULTS[mode][name];
  if (def) return def;
  throw new Error(`Missing theme variable "${name}" and no fallback for mode ${mode}`);
}

/** Convert a theme's CSS variables for one mode into the 48 dsh-go color keys (all lowercase #rrggbb). */
export function mapThemeColors(
  vars: Record<string, string>,
  mode: "light" | "dark",
): Record<string, string> {
  const baseBg = MODE_DEFAULTS[mode].background;
  const backgroundHex = resolveColor(
    typeof vars.background === "string" && vars.background.trim() !== "" ? vars.background : baseBg,
    baseBg,
  );
  const out: Record<string, string> = {};
  for (const key of DSH_COLOR_KEYS) {
    const spec = COLOR_MAP[key];
    if (spec.startsWith("#")) {
      out[key] = normalizeHex(spec, backgroundHex);
    } else if (spec === "surface") {
      out[key] = backgroundHex;
    } else {
      out[key] = resolveVar(vars, spec, mode, backgroundHex);
    }
  }
  // 48 keys must always be present, exactly once, all 6-digit hex.
  for (const key of DSH_COLOR_KEYS) {
    if (!/^#[0-9a-f]{6}$/.test(out[key] ?? "")) {
      throw new Error(`Mapped color ${key} is not a valid hex: ${out[key]}`);
    }
  }
  return out;
}

export interface ThemeText {
  zh: string;
  en: string;
}

export interface DshTheme {
  id: string;
  label: ThemeText;
  description: ThemeText;
  extends: "paper";
  seed: string;
  seedDark: string;
  light: Record<string, string>;
  dark: Record<string, string>;
  surface: {
    preset: "flat";
    pattern: "none";
    patternOpacity: 0;
    backdropGradient: "vertical";
    glowLayout: "corners";
  };
  bubble: {
    userStyle: "soft";
    assistantStyle: "plain";
    cornerStyle: "round";
    bubbleCorners: "uniform";
    headerStyle: "ghost";
    composerStyle: "outlined";
    sendButtonStyle: "primary";
    sendButtonShape: "squircle";
    codeBlockStyle: "outlined";
    turnDivider: "hairline";
    corners: number;
  };
}

const BASE_ZH: Record<string, string> = {
  neutral: "中性",
  stone: "石色",
  zinc: "锌灰",
  mauve: "藕紫",
  olive: "橄榄",
  mist: "薄雾",
  taupe: "灰褐",
};

const ACCENT_ZH: Record<string, string> = {
  amber: "琥珀",
  blue: "蓝",
  cyan: "青",
  emerald: "翡翠",
  fuchsia: "品红",
  green: "绿",
  indigo: "靛蓝",
  lime: "青柠",
  orange: "橙",
  pink: "粉",
  purple: "紫",
  red: "红",
  rose: "玫瑰",
  sky: "天蓝",
  teal: "蓝绿",
  violet: "紫罗兰",
  yellow: "黄",
};

export const DEFAULT_SURFACE: DshTheme["surface"] = {
  preset: "flat",
  pattern: "none",
  patternOpacity: 0,
  backdropGradient: "vertical",
  glowLayout: "corners",
};

export const DEFAULT_BUBBLE: DshTheme["bubble"] = {
  userStyle: "soft",
  assistantStyle: "plain",
  cornerStyle: "round",
  bubbleCorners: "uniform",
  headerStyle: "ghost",
  composerStyle: "outlined",
  sendButtonStyle: "primary",
  sendButtonShape: "squircle",
  codeBlockStyle: "outlined",
  turnDivider: "hairline",
  corners: 10,
};

/** Compose base + accent and convert to a complete dsh-go theme object. */
export async function toDshTheme(baseName = "neutral", accentName?: string | null): Promise<DshTheme> {
  const accentEffective =
    !accentName || accentName === "neutral" ? null : accentName;
  const composed = await composeTheme(baseName, accentEffective);
  const light = mapThemeColors(composed.light, "light");
  const dark = mapThemeColors(composed.dark, "dark");
  const baseTitle = titleCase(baseName);
  const accentTitle = composed.accent ? titleCase(composed.accent) : null;
  const zhBase = BASE_ZH[baseName] ?? baseTitle;
  const zhAccent = composed.accent ? ACCENT_ZH[composed.accent] ?? accentTitle! : null;
  const id = `shadcn-${baseName}${composed.accent ? `-${composed.accent}` : ""}`;
  return {
    id,
    label: {
      zh: `Shadcn ${zhBase}${zhAccent ? ` · ${zhAccent}` : ""}`,
      en: `Shadcn ${baseTitle}${accentTitle ? ` · ${accentTitle}` : ""}`,
    },
    description: {
      zh: `Shadcn/ui ${baseTitle}${accentTitle ? ` + ${accentTitle}` : ""} 明暗主题，映射为 DSH Go 48 色令牌。`,
      en: `Shadcn/ui ${baseTitle}${accentTitle ? ` + ${accentTitle}` : ""} light/dark theme mapped to 48 DSH Go tokens.`,
    },
    extends: "paper",
    seed: light.primary,
    seedDark: dark.primary,
    light,
    dark,
    surface: { ...DEFAULT_SURFACE },
    bubble: { ...DEFAULT_BUBBLE },
  };
}
