import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface ThemeVars {
  light: Record<string, string>;
  dark: Record<string, string>;
}

export interface UpstreamTheme {
  name: string;
  title: string;
  type?: string;
  cssVars: ThemeVars;
}

export interface ComposedTheme {
  name: string;
  title: string;
  base: string;
  accent: string | null;
  light: Record<string, string>;
  dark: Record<string, string>;
}

/** The 7 full base themes (complete light + dark variable sets). */
export const BASE_THEME_NAMES = [
  "neutral",
  "stone",
  "zinc",
  "mauve",
  "olive",
  "mist",
  "taupe",
] as const;

/** Accent themes are partial: merged on top of a base theme. */
export const ACCENT_THEME_NAMES = [
  "amber",
  "blue",
  "cyan",
  "emerald",
  "fuchsia",
  "green",
  "indigo",
  "lime",
  "orange",
  "pink",
  "purple",
  "red",
  "rose",
  "sky",
  "teal",
  "violet",
  "yellow",
] as const;

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** Locate upstream themes.ts (works from both src/ and dist/ since both sit one level under packages/adapter). */
export function themesSourcePath(): string {
  const env = process.env.SHADCN_THEMES_PATH;
  if (env && existsSync(env)) return path.resolve(env);
  const candidates = [
    path.resolve(HERE, "../../../upstream/ui/apps/v4/registry/themes.ts"),
    path.resolve(HERE, "../../upstream/ui/apps/v4/registry/themes.ts"),
    path.resolve(process.cwd(), "../upstream/ui/apps/v4/registry/themes.ts"),
    path.resolve(process.cwd(), "upstream/ui/apps/v4/registry/themes.ts"),
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  throw new Error(`Cannot locate upstream themes.ts (tried: ${candidates.join(", ")})`);
}

/**
 * Convert the TypeScript source into an evaluable ESM module string:
 * drop import lines, strip type annotations / `as const satisfies`, drop the trailing type export.
 */
export function stripThemesSource(source: string): string {
  let code = source.replace(/^\s*import\s+[^\n]*\n/gm, "");
  code = code.replace(
    /export\s+const\s+THEMES\s*:\s*RegistryItem\[\]\s*=/,
    "export const THEMES =",
  );
  code = code.replace(/\s*as\s+const\s+satisfies\s+RegistryItem\[\]?/, "");
  code = code.replace(/^\s*export\s+type\s+Theme\s*=[\s\S]*?(?:\n|$)/m, "");
  code = code.replace(/\s*export\s+type\s+Theme\s*=[\s\S]*$/m, "");
  return code;
}

function normalizeThemes(items: unknown): UpstreamTheme[] {
  if (!Array.isArray(items)) throw new Error("THEMES export is not an array");
  return items.map((it: any) => {
    if (!it || typeof it.name !== "string") throw new Error("Theme entry missing name");
    const cssVars = it.cssVars ?? {};
    return {
      name: it.name,
      title: typeof it.title === "string" ? it.title : titleCase(it.name),
      type: it.type,
      cssVars: {
        light: { ...(cssVars.light ?? {}) },
        dark: { ...(cssVars.dark ?? {}) },
      },
    };
  });
}

/** Parse themes.ts text by evaluating it through a data: URL dynamic import (no TS runtime needed). */
export async function parseThemesSource(source: string): Promise<UpstreamTheme[]> {
  const js = stripThemesSource(source);
  const url = `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
  const mod = await import(url);
  if (!mod || !mod.THEMES) throw new Error("Transformed themes module does not export THEMES");
  return normalizeThemes(mod.THEMES);
}

let cache: Promise<UpstreamTheme[]> | null = null;

/** Load all themes (7 base + 17 accent) from upstream themes.ts. Cached. */
export function loadThemes(options: { fresh?: boolean } = {}): Promise<UpstreamTheme[]> {
  if (options.fresh || !cache) {
    const file = themesSourcePath();
    const text = readFileSync(file, "utf8");
    cache = parseThemesSource(text);
  }
  return cache;
}

export function isBaseTheme(name: string): boolean {
  return (BASE_THEME_NAMES as readonly string[]).includes(name);
}

export function titleCase(name: string): string {
  return name
    .split("-")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

/** List base and accent names present in the upstream catalog. */
export async function listThemes(): Promise<{
  bases: { name: string; title: string }[];
  accents: { name: string; title: string }[];
}> {
  const all = await loadThemes();
  const bases: { name: string; title: string }[] = [];
  const accents: { name: string; title: string }[] = [];
  for (const t of all) {
    const isBase = isBaseTheme(t.name) || Object.prototype.hasOwnProperty.call(t.cssVars.light, "background");
    if (isBase) bases.push({ name: t.name, title: t.title });
    else accents.push({ name: t.name, title: t.title });
  }
  return { bases, accents };
}

function pickTheme(all: UpstreamTheme[], ref: string | UpstreamTheme, role: string): UpstreamTheme {
  if (typeof ref !== "string") return ref;
  const found = all.find((t) => t.name === ref);
  if (!found) {
    throw new Error(`Unknown ${role} theme "${ref}". Available: ${all.map((t) => t.name).join(", ")}`);
  }
  return found;
}

/**
 * Merge a base theme with an optional accent theme, per mode (light/dark).
 * accent = null / undefined / "neutral" => base only.
 * Accepts names (loads from upstream) or already-loaded theme objects.
 */
export async function composeTheme(
  base: string | UpstreamTheme,
  accent?: string | UpstreamTheme | null,
): Promise<ComposedTheme> {
  const all = await loadThemes();
  const baseTheme = pickTheme(all, base, "base");
  let accentTheme: UpstreamTheme | null = null;
  if (accent && accent !== "neutral") {
    accentTheme = pickTheme(all, accent, "accent");
  }
  const light = { ...baseTheme.cssVars.light, ...(accentTheme?.cssVars.light ?? {}) };
  const dark = { ...baseTheme.cssVars.dark, ...(accentTheme?.cssVars.dark ?? {}) };
  const title =
    baseTheme.title +
    (accentTheme ? ` · ${accentTheme.title}` : "");
  return {
    name: accentTheme ? `${baseTheme.name}-${accentTheme.name}` : baseTheme.name,
    title,
    base: baseTheme.name,
    accent: accentTheme ? accentTheme.name : null,
    light,
    dark,
  };
}
