/**
 * Self-contained color parsing & conversion (no third-party libraries).
 * Supports `oklch(L C H)`, `oklch(L C H / A%)`, `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`.
 * All output is lowercase 6-digit hex; alpha is composited onto a background.
 */

export interface OklchColor {
  format: "oklch";
  l: number;
  c: number;
  h: number;
  alpha: number;
}

export interface HexColor {
  format: "hex";
  r: number;
  g: number;
  b: number;
  alpha: number;
}

export type ParsedColor = OklchColor | HexColor;

export interface Rgb8 {
  r: number;
  g: number;
  b: number;
}

const HEX_RE = /^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const OKLCH_RE =
  /^oklch\(\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%?)\s+([+-]?(?:\d+\.?\d*|\.\d+))(?:\s+([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(deg|rad|turn)?)\s*(?:\/\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%?)\s*)?\)$/i;

function clamp01(x: number): number {
  if (!Number.isFinite(x)) return 0;
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function assertFinite(x: number, label: string): void {
  if (!Number.isFinite(x)) throw new Error(`Invalid ${label}: not a finite number`);
}

/** Parse an OKLCH or hex color string into normalized channels. Throws on malformed input. */
export function parseColor(input: string): ParsedColor {
  if (typeof input !== "string") throw new Error("Color must be a string");
  const raw = input.trim();
  if (!raw) throw new Error("Empty color string");

  if (raw.startsWith("#")) {
    const m = HEX_RE.exec(raw);
    if (!m) throw new Error(`Invalid hex color: ${input}`);
    const hex = m[1];
    let r: number, g: number, b: number, alpha = 1;
    if (hex.length === 3 || hex.length === 4) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
      if (hex.length === 4) alpha = parseInt(hex[3] + hex[3], 16) / 255;
    } else {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
      if (hex.length === 8) alpha = parseInt(hex.slice(6, 8), 16) / 255;
    }
    return { format: "hex", r, g, b, alpha };
  }

  if (/^oklch\(/i.test(raw)) {
    const m = OKLCH_RE.exec(raw);
    if (!m) throw new Error(`Invalid oklch color: ${input}`);
    let l = Number(m[1]);
    if (m[2] === "%") l = l / 100;
    const c = Number(m[3]);
    let h = Number(m[4]);
    const unit = (m[5] || "deg").toLowerCase();
    if (unit === "rad") h = (h * 180) / Math.PI;
    else if (unit === "turn") h = h * 360;
    let alpha = 1;
    if (m[6] !== undefined) {
      alpha = Number(m[6]);
      if (m[7] === "%") alpha = alpha / 100;
    }
    if (!Number.isFinite(l) || !Number.isFinite(c) || !Number.isFinite(h) || !Number.isFinite(alpha)) {
      throw new Error(`Invalid oklch color: ${input}`);
    }
    if (l < 0 || l > 1) throw new Error(`Invalid oklch lightness out of range: ${input}`);
    if (c < 0) throw new Error(`Invalid oklch chroma out of range: ${input}`);
    if (alpha < 0 || alpha > 1) throw new Error(`Invalid oklch alpha out of range: ${input}`);
    return { format: "oklch", l, c, h, alpha };
  }

  throw new Error(`Unsupported color format: ${input}`);
}

function linearToSrgb(x: number): number {
  const v = clamp01(x);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

function cube(x: number): number {
  return x * x * x;
}

/** OKLCH -> sRGB (0..255 integers), out-of-gamut channels clamped. */
export function oklchToSrgb(l: number, c: number, h: number): Rgb8 {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const ll = cube(l_);
  const mm = cube(m_);
  const ss = cube(s_);

  const rLin = 4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss;
  const gLin = -1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss;
  const bLin = -0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss;

  const to255 = (lin: number) => Math.round(clamp01(linearToSrgb(lin)) * 255);
  return { r: to255(rLin), g: to255(gLin), b: to255(bLin) };
}

function byteHex(n: number): string {
  const v = Math.max(0, Math.min(255, Math.round(n)));
  return v.toString(16).padStart(2, "0");
}

export function rgbToHex(rgb: Rgb8): string {
  return `#${byteHex(rgb.r)}${byteHex(rgb.g)}${byteHex(rgb.b)}`;
}

function hexToRgb8(hex: string): Rgb8 {
  const parsed = parseColor(hex);
  if (parsed.format !== "hex") throw new Error(`Expected hex background, got: ${hex}`);
  return { r: parsed.r, g: parsed.g, b: parsed.b };
}

export function compositeRgb(fg: Rgb8, alpha: number, bg: Rgb8): Rgb8 {
  const a = clamp01(alpha);
  return {
    r: Math.round(fg.r * a + bg.r * (1 - a)),
    g: Math.round(fg.g * a + bg.g * (1 - a)),
    b: Math.round(fg.b * a + bg.b * (1 - a)),
  };
}

/** Resolve any supported color to a 6-digit hex; alpha is composited over `background`. */
export function resolveColor(input: string, background = "#ffffff"): string {
  const parsed = parseColor(input);
  let rgb: Rgb8;
  if (parsed.format === "oklch") {
    rgb = oklchToSrgb(parsed.l, parsed.c, parsed.h);
  } else {
    rgb = { r: parsed.r, g: parsed.g, b: parsed.b };
  }
  if (parsed.alpha < 1) {
    const bg = hexToRgb8(resolveColor(background, "#ffffff"));
    rgb = compositeRgb(rgb, parsed.alpha, bg);
  }
  return rgbToHex(rgb);
}

/** Convert an OKLCH triple directly to hex, compositing alpha onto `background` when alpha < 1. */
export function oklchToHex(
  l: number,
  c: number,
  h: number,
  alpha = 1,
  background = "#ffffff",
): string {
  assertFinite(l, "lightness");
  assertFinite(c, "chroma");
  assertFinite(h, "hue");
  assertFinite(alpha, "alpha");
  const fg = oklchToSrgb(l, c, h);
  if (alpha >= 1) return rgbToHex(fg);
  const bg = hexToRgb8(resolveColor(background, "#ffffff"));
  return rgbToHex(compositeRgb(fg, clamp01(alpha), bg));
}

/** Normalize a literal hex (#rgb / #rrggbb / #rrggbbaa) to lowercase 6-digit hex. */
export function normalizeHex(input: string, background = "#ffffff"): string {
  const parsed = parseColor(input);
  if (parsed.format !== "hex") throw new Error(`Not a hex color: ${input}`);
  return resolveColor(input, background);
}

export function isValidColor(input: string): boolean {
  try {
    parseColor(input);
    return true;
  } catch {
    return false;
  }
}
