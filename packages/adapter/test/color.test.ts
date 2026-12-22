import assert from "node:assert/strict";
import { test } from "node:test";
import {
  compositeRgb,
  isValidColor,
  normalizeHex,
  oklchToHex,
  oklchToSrgb,
  parseColor,
  resolveColor,
  rgbToHex,
} from "../src/color.ts";

test("oklch 1 0 0 -> pure white #ffffff", () => {
  assert.equal(resolveColor("oklch(1 0 0)"), "#ffffff");
  assert.equal(oklchToHex(1, 0, 0), "#ffffff");
});

test("oklch 0 0 0 -> pure black #000000", () => {
  assert.equal(resolveColor("oklch(0 0 0)"), "#000000");
  assert.equal(oklchToHex(0, 0, 0), "#000000");
});

test("oklch with alpha percent: parse and composite onto background", () => {
  const parsed = parseColor("oklch(1 0 0 / 10%)");
  assert.equal(parsed.format, "oklch");
  assert.equal(parsed.alpha, 0.1);
  // 255 * 0.1 = 25.5 -> round to 26 = 0x1a
  assert.equal(resolveColor("oklch(1 0 0 / 10%)", "#000000"), "#1a1a1a");
  // 50% black over white: 127.5 -> 128 = 0x80
  assert.equal(resolveColor("oklch(0 0 0 / 50%)", "#ffffff"), "#808080");
  // white over white stays white
  assert.equal(resolveColor("oklch(1 0 0 / 10%)", "#ffffff"), "#ffffff");
});

test("hex parsing: #rgb, #rrggbb, #rrggbbaa with alpha composite", () => {
  assert.equal(resolveColor("#2563eb"), "#2563eb");
  assert.equal(resolveColor("#ABC"), "#aabbcc");
  const pa = parseColor("#00000080");
  assert.equal(pa.format, "hex");
  assert.ok(Math.abs(pa.alpha - 128 / 255) < 1e-9);
  // #00000080 over white: 255*(1-128/255)=127 -> 0x7f
  assert.equal(resolveColor("#00000080", "#ffffff"), "#7f7f7f");
  assert.equal(normalizeHex("#F00"), "#ff0000");
});

test("invalid color strings throw", () => {
  for (const bad of ["", "rgb(1,2,3)", "oklch(1 0)", "oklch(a b c)", "oklch(2 0 0)", "oklch(0.5 0.1 30 / 150%)", "#12", "#gggggg", "not-a-color"]) {
    assert.throws(() => parseColor(bad), undefined, `expected throw for ${JSON.stringify(bad)}`);
  }
  assert.equal(isValidColor("oklch(0.5 0.1 30)"), true);
  assert.equal(isValidColor("bogus"), false);
});

test("out-of-gamut channels clamp, rgb helpers round-trip", () => {
  const rgb = oklchToSrgb(0.5, 0.6, 30); // far outside sRGB gamut
  for (const ch of [rgb.r, rgb.g, rgb.b]) {
    assert.ok(Number.isInteger(ch) && ch >= 0 && ch <= 255);
  }
  // negative / >1 linear channels clamp without NaN
  assert.deepEqual(rgbToHex({ r: -20, g: 300, b: 127.6 }), "#00ff80");
  assert.deepEqual(compositeRgb({ r: 0, g: 0, b: 0 }, 0.5, { r: 255, g: 255, b: 255 }), { r: 128, g: 128, b: 128 });
});
