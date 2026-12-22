import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ACCENT_THEME_NAMES,
  BASE_THEME_NAMES,
  composeTheme,
  loadThemes,
  mapThemeColors,
  toDshTheme,
  DSH_COLOR_KEYS,
} from "../src/index.ts";

const HEX6 = /^#[0-9a-f]{6}$/;

test("loadThemes parses upstream themes.ts without TS runtime", async () => {
  const themes = await loadThemes();
  assert.ok(themes.length >= 24, `expected >=24 themes, got ${themes.length}`);
  const names = themes.map((t) => t.name);
  for (const base of BASE_THEME_NAMES) {
    assert.ok(names.includes(base), `missing base ${base}`);
  }
  for (const accent of ACCENT_THEME_NAMES) {
    assert.ok(names.includes(accent), `missing accent ${accent}`);
  }
  const neutral = themes.find((t) => t.name === "neutral")!;
  assert.equal(neutral.cssVars.light.background, "oklch(1 0 0)");
  assert.equal(neutral.cssVars.light.primary, "oklch(0.205 0 0)");
  const blue = themes.find((t) => t.name === "blue")!;
  // accents are partial: primary exists, background does not
  assert.ok(blue.cssVars.light.primary);
  assert.equal(blue.cssVars.light.background, undefined);
});

test("composeTheme merges accent over base per mode (light + dark)", async () => {
  const composed = await composeTheme("neutral", "blue");
  assert.equal(composed.base, "neutral");
  assert.equal(composed.accent, "blue");
  assert.equal(composed.light.primary, "oklch(0.488 0.243 264.376)");
  assert.equal(composed.light.background, "oklch(1 0 0)");
  assert.equal(composed.dark.primary, "oklch(0.424 0.199 265.638)");
  assert.equal(composed.dark.background, "oklch(0.145 0 0)");
  const plain = await composeTheme("neutral", "neutral");
  assert.equal(plain.accent, null);
  assert.equal(plain.light.primary, "oklch(0.205 0 0)");
  await assert.rejects(() => composeTheme("neutral", "nope"));
  await assert.rejects(() => composeTheme("nope", null));
});

test("48 keys complete and all 6-digit hex for light and dark", async () => {
  assert.equal(DSH_COLOR_KEYS.length, 48);
  const theme = await toDshTheme("neutral");
  for (const mode of ["light", "dark"] as const) {
    const keys = Object.keys(theme[mode]);
    assert.equal(keys.length, 48, `${mode} should have 48 keys`);
    assert.deepEqual([...keys].sort(), [...DSH_COLOR_KEYS].sort());
    for (const [k, v] of Object.entries(theme[mode])) {
      assert.match(v, HEX6, `${mode}.${k} = ${v}`);
    }
  }
});

test("neutral and zinc themes differ", async () => {
  const neutral = await toDshTheme("neutral");
  const zinc = await toDshTheme("zinc");
  assert.notDeepEqual(neutral.light, zinc.light);
  assert.notDeepEqual(neutral.dark, zinc.dark);
  assert.equal(zinc.id, "shadcn-zinc");
  assert.notEqual(neutral.light.outline, zinc.light.outline);
});

test("blue accent changes primary vs neutral (light and dark)", async () => {
  const neutral = await toDshTheme("neutral");
  const blue = await toDshTheme("neutral", "blue");
  assert.equal(blue.id, "shadcn-neutral-blue");
  assert.notEqual(blue.light.primary, neutral.light.primary);
  assert.notEqual(blue.dark.primary, neutral.dark.primary);
  assert.equal(blue.light.primary, blue.light.sendButton);
  assert.equal(blue.light.onPrimary, blue.light.onSendButton);
  assert.equal(blue.light.userBubble, blue.light.primary);
  assert.equal(blue.dark.userBubble, blue.dark.primary);
  // background stays from base
  assert.equal(blue.light.surface, neutral.light.surface);
});

test("dark mode exists, is distinct, and alpha compositing uses dark background", async () => {
  const theme = await toDshTheme("neutral");
  assert.notEqual(theme.dark.background ?? theme.dark.surface, theme.light.surface);
  // neutral dark border = oklch(1 0 0 / 10%) over background oklch(0.145 0 0)
  const bg = theme.dark.surface;
  assert.match(bg, HEX6);
  assert.notEqual(bg, "#ffffff");
  assert.match(theme.dark.outline, HEX6);
  assert.notEqual(theme.dark.outline, "#ffffff");
  // pure-white would be #ffffff without alpha compositing
  assert.notEqual(theme.dark.outline, theme.light.surface);
  assert.match(theme.dark.textTertiary, HEX6);
});

test("toDshTheme returns full dsh-go theme shape with fixed surface/bubble presets", async () => {
  const theme = await toDshTheme("zinc", "blue");
  assert.equal(theme.id, "shadcn-zinc-blue");
  assert.equal(theme.extends, "paper");
  assert.equal(theme.seed, theme.light.primary);
  assert.equal(theme.seedDark, theme.dark.primary);
  assert.deepEqual(theme.surface, {
    preset: "flat",
    pattern: "none",
    patternOpacity: 0,
    backdropGradient: "vertical",
    glowLayout: "corners",
  });
  assert.deepEqual(theme.bubble, {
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
  });
  assert.match(theme.label.zh, /Shadcn/);
  assert.match(theme.label.en, /Zinc · Blue/);
  assert.ok(theme.description.zh.length > 0 && theme.description.en.length > 0);
  // literal tokens
  assert.equal(theme.light.link, "#2563eb");
  assert.equal(theme.light.success, "#16a34a");
  assert.equal(theme.light.syntaxKeyword, "#7c3aed");
  assert.equal(theme.light.syntaxType, "#0891b2");
  assert.equal(theme.dark.link, "#2563eb");
  // derived mappings
  assert.equal(theme.light.backdropTop, theme.light.surface);
  assert.equal(theme.light.backdropBottom, theme.light.cardFill);
  assert.equal(theme.light.glowPrimary, theme.light.primary);
  assert.equal(theme.light.assistantBubble, theme.light.cardFill);
  assert.equal(theme.light.chromeFill, theme.light.surface);
  assert.equal(theme.light.hairline, theme.light.outline);
  assert.equal(theme.light.inlineCodeBg, theme.light.primaryContainer);
  assert.match(theme.light.danger, HEX6);
  assert.match(theme.dark.danger, HEX6);
  assert.equal(theme.light.assistantBorder, theme.light.outline);
});

test("every base x accent combination maps to 48 valid hex colors", async () => {
  const all = await loadThemes();
  const bases = all.filter((t) => BASE_THEME_NAMES.includes(t.name as (typeof BASE_THEME_NAMES)[number]));
  const accents = all.filter((t) => ACCENT_THEME_NAMES.includes(t.name as (typeof ACCENT_THEME_NAMES)[number]));
  assert.equal(bases.length, 7);
  assert.equal(accents.length, 17);
  for (const base of bases) {
    for (const accent of [null, ...accents.map((a) => a.name)]) {
      const theme = await toDshTheme(base.name, accent);
      const expectedId = `shadcn-${base.name}${accent ? `-${accent}` : ""}`;
      assert.equal(theme.id, expectedId);
      for (const mode of ["light", "dark"] as const) {
        assert.equal(Object.keys(theme[mode]).length, 48);
        for (const [k, v] of Object.entries(theme[mode])) {
          assert.match(v, HEX6, `${expectedId}.${mode}.${k} = ${v}`);
        }
      }
    }
  }
});

test("mapThemeColors falls back when variables are missing", () => {
  const out = mapThemeColors({}, "light");
  assert.equal(Object.keys(out).length, 48);
  assert.equal(out.surface, "#ffffff");
  const dark = mapThemeColors({ background: "oklch(0.145 0 0)" }, "dark");
  assert.equal(Object.keys(dark).length, 48);
  for (const v of Object.values(dark)) assert.match(v, HEX6);
});
