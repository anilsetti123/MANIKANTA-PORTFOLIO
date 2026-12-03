import test from 'node:test';
import assert from 'node:assert/strict';
import { processCharacterCutout } from './characterCutout';

function makeSolidBuffer(
  w: number,
  h: number,
  r: number,
  g: number,
  b: number,
): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = r;
    buf[i * 4 + 1] = g;
    buf[i * 4 + 2] = b;
    buf[i * 4 + 3] = 255;
  }
  return buf;
}

function fillRect(
  buf: Uint8ClampedArray,
  w: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number,
  g: number,
  b: number,
) {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const o = (y * w + x) * 4;
      buf[o] = r;
      buf[o + 1] = g;
      buf[o + 2] = b;
      buf[o + 3] = 255;
    }
  }
}

test('processCharacterCutout removes outer white background while preserving dark torso and bottom white sneakers', () => {
  const w = 40;
  const h = 100;
  const buf = makeSolidBuffer(w, h, 255, 255, 255);

  // Dark hoodie/pants body in middle
  fillRect(buf, w, 12, 15, 28, 88, 32, 34, 40);

  // Chunky white sneaker block in shoe zone (>= 87%) with subtle light-grey contour
  fillRect(buf, w, 10, 88, 30, 96, 232, 232, 234);
  fillRect(buf, w, 12, 90, 28, 95, 248, 248, 248);

  const bounds = processCharacterCutout(buf, w, h);

  // Outer corner must be fully transparent
  assert.equal(buf[3], 0);
  // Center of dark torso must remain fully opaque
  assert.equal(buf[(50 * w + 20) * 4 + 3], 255);
  // Interior of white sneaker must stay fully opaque (not eaten by background removal)
  assert.equal(buf[(92 * w + 20) * 4 + 3], 255);
  // Bounds should tightly reflect foreground vertically
  assert.ok(bounds.topOpaqueRatio >= 0.14 && bounds.topOpaqueRatio <= 0.18);
  assert.ok(bounds.bottomOpaqueRatio >= 0.94 && bounds.bottomOpaqueRatio <= 0.97);
});

test('processCharacterCutout removes enclosed pure-white mid-body strap loops while protecting head eyes', () => {
  const w = 60;
  const h = 100;
  const buf = makeSolidBuffer(w, h, 255, 255, 255);

  // Head region (y=5..20) with skin tone and enclosed white eye highlights
  fillRect(buf, w, 20, 5, 40, 20, 215, 165, 138);
  fillRect(buf, w, 24, 10, 32, 16, 255, 255, 255); // bright area inside protected head zone

  // Cargo pants + hanging strap enclosing a pure white pocket (y=55..75)
  fillRect(buf, w, 15, 30, 45, 84, 70, 72, 78);
  fillRect(buf, w, 24, 58, 34, 70, 255, 255, 255); // 10x12 = 120px enclosed pure white loop

  processCharacterCutout(buf, w, h);

  // Enclosed white pocket inside cargo strap (mid-body) is removed
  assert.equal(buf[(64 * w + 29) * 4 + 3], 0);
  // Bright eye area inside protected head zone (<22%) remains intact
  assert.equal(buf[(13 * w + 28) * 4 + 3], 255);
});
