export interface CutoutBounds {
  topOpaqueRatio: number;
  bottomOpaqueRatio: number;
  leftOpaqueRatio: number;
  rightOpaqueRatio: number;
  opaquePixelCount: number;
}

/**
 * Removes a white studio background from a character sprite in-place while
 * preserving light foreground features (such as white sneakers at the bottom
 * and facial eye highlights) and eliminating white JPEG fringe halos on dark
 * backgrounds via edge choking + interior-color decontamination.
 */
export function processCharacterCutout(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): CutoutBounds {
  const total = width * height;
  if (total === 0 || rgba.length < total * 4) {
    return {
      topOpaqueRatio: 0,
      bottomOpaqueRatio: 1,
      leftOpaqueRatio: 0,
      rightOpaqueRatio: 1,
      opaquePixelCount: 0,
    };
  }

  const shoeY = Math.floor(height * 0.87);
  const headProtectY = Math.floor(height * 0.22);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);

  const isOuterBgCandidate = (idx: number, y: number): boolean => {
    const o = idx * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const chroma = maxC - minC;
    if (y >= shoeY) {
      // Tighter threshold in the shoe zone so chunky white sneakers remain intact
      return minC >= 244 && chroma <= 8;
    }
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma >= 224 && chroma <= 24;
  };

  // 1. Clear outer 2px JPEG border frame (prevents faint 1px grey border lines)
  //    and seed 4-connected BFS flood fill from the perimeter.
  let qHead = 0;
  let qTail = 0;
  const trySeed = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (bgMask[idx] === 0 && isOuterBgCandidate(idx, y)) {
      bgMask[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  const borderPad = Math.min(2, Math.floor(Math.min(width, height) / 10));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        x < borderPad ||
        x >= width - borderPad ||
        y < borderPad ||
        y >= height - borderPad
      ) {
        const idx = y * width + x;
        bgMask[idx] = 1;
        queue[qTail++] = idx;
      }
    }
  }

  for (let x = borderPad; x < width - borderPad; x++) {
    trySeed(x, borderPad);
    trySeed(x, height - 1 - borderPad);
  }
  for (let y = borderPad; y < height - borderPad; y++) {
    trySeed(borderPad, y);
    trySeed(width - 1 - borderPad, y);
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const cx = cur % width;
    const cy = (cur - cx) / width;

    if (cx > 0) {
      const n = cur - 1;
      if (bgMask[n] === 0 && isOuterBgCandidate(n, cy)) {
        bgMask[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (cx + 1 < width) {
      const n = cur + 1;
      if (bgMask[n] === 0 && isOuterBgCandidate(n, cy)) {
        bgMask[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (cy > 0) {
      const n = cur - width;
      if (bgMask[n] === 0 && isOuterBgCandidate(n, cy - 1)) {
        bgMask[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (cy + 1 < height) {
      const n = cur + width;
      if (bgMask[n] === 0 && isOuterBgCandidate(n, cy + 1)) {
        bgMask[n] = 1;
        queue[qTail++] = n;
      }
    }
  }

  // 2. Enclosed pure-white pocket removal in mid-body zone (e.g. inside hanging cargo strap loop)
  // Head zone (<22% height) and sneaker zone (>=87% height) are strictly excluded.
  const visitedPocket = new Uint8Array(total);
  const minPocketPixels = Math.max(36, Math.floor(total * 0.00018));

  const isPureWhitePocket = (idx: number): boolean => {
    const o = idx * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    return minC >= 245 && maxC - minC <= 9;
  };

  for (let y = headProtectY; y < shoeY; y++) {
    for (let x = 1; x < width - 1; x++) {
      const startIdx = y * width + x;
      if (bgMask[startIdx] !== 0 || visitedPocket[startIdx] !== 0) continue;
      if (!isPureWhitePocket(startIdx)) continue;

      let pHead = 0;
      let pTail = 0;
      visitedPocket[startIdx] = 1;
      queue[pTail++] = startIdx;

      while (pHead < pTail) {
        const cur = queue[pHead++];
        const cx = cur % width;
        const cy = (cur - cx) / width;

        const neighbors = [
          cx > 0 ? cur - 1 : -1,
          cx + 1 < width ? cur + 1 : -1,
          cy > headProtectY ? cur - width : -1,
          cy + 1 < shoeY ? cur + width : -1,
        ];
        for (let i = 0; i < 4; i++) {
          const n = neighbors[i];
          if (
            n >= 0 &&
            bgMask[n] === 0 &&
            visitedPocket[n] === 0 &&
            isPureWhitePocket(n)
          ) {
            visitedPocket[n] = 1;
            queue[pTail++] = n;
          }
        }
      }

      if (pTail >= minPocketPixels) {
        for (let i = 0; i < pTail; i++) {
          bgMask[queue[i]] = 1;
        }
        // Softly expand pocket border 1px into off-white anti-aliased strap edge
        for (let i = 0; i < pTail; i++) {
          const cur = queue[i];
          const cx = cur % width;
          const cy = (cur - cx) / width;
          const neighbors = [
            cx > 0 ? cur - 1 : -1,
            cx + 1 < width ? cur + 1 : -1,
            cy > headProtectY ? cur - width : -1,
            cy + 1 < shoeY ? cur + width : -1,
          ];
          for (let j = 0; j < 4; j++) {
            const n = neighbors[j];
            if (n >= 0 && bgMask[n] === 0 && isOuterBgCandidate(n, cy)) {
              bgMask[n] = 1;
            }
          }
        }
      }
    }
  }

  // 3. Distance rings from background (0 = bg, 1 = outer rim, 2 = inner rim, 3 = deep interior)
  const dist = new Uint8Array(total);
  dist.fill(3);
  for (let i = 0; i < total; i++) {
    if (bgMask[i] === 1) dist[i] = 0;
  }

  const markRing = (targetRing: number, sourceRing: number) => {
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width;
      for (let x = 0; x < width; x++) {
        const idx = rowOffset + x;
        if (dist[idx] !== 3) continue;
        if (
          (x > 0 && dist[idx - 1] === sourceRing) ||
          (x + 1 < width && dist[idx + 1] === sourceRing) ||
          (y > 0 && dist[idx - width] === sourceRing) ||
          (y + 1 < height && dist[idx + width] === sourceRing)
        ) {
          dist[idx] = targetRing;
        }
      }
    }
  };

  markRing(1, 0);
  markRing(2, 1);

  // Choke light JPEG fringe pixels in Ring 1 above the sneaker line
  for (let y = 0; y < shoeY; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x;
      if (dist[idx] !== 1) continue;
      const o = idx * 4;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      if (luma >= 184 && maxC - minC <= 30) {
        dist[idx] = 0;
      }
    }
  }

  // Re-evaluate immediate boundary after choke for clean anti-aliased feathering
  for (let y = 0; y < shoeY; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x;
      if (dist[idx] !== 2) continue;
      if (
        (x > 0 && dist[idx - 1] === 0) ||
        (x + 1 < width && dist[idx + 1] === 0) ||
        (y > 0 && dist[idx - width] === 0) ||
        (y + 1 < height && dist[idx + width] === 0)
      ) {
        dist[idx] = 1;
      }
    }
  }

  // 4. Write clean alpha + decontaminate boundary RGB from deep interior neighbors
  let minY = height;
  let maxY = 0;
  let minX = width;
  let maxX = 0;
  let opaquePixelCount = 0;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x;
      const o = idx * 4;
      const d = dist[idx];

      if (d === 0) {
        rgba[o] = 0;
        rgba[o + 1] = 0;
        rgba[o + 2] = 0;
        rgba[o + 3] = 0;
        continue;
      }

      if (d === 1) {
        if (y < shoeY) {
          // Sample nearby deep interior pixels (dist >= 2) to kill white matte bleed
          let sumR = 0;
          let sumG = 0;
          let sumB = 0;
          let count = 0;
          for (let dy = -2; dy <= 2; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= height) continue;
            for (let dx = -2; dx <= 2; dx++) {
              const nx = x + dx;
              if (nx < 0 || nx >= width) continue;
              const nIdx = ny * width + nx;
              if (dist[nIdx] >= 2) {
                const no = nIdx * 4;
                sumR += rgba[no];
                sumG += rgba[no + 1];
                sumB += rgba[no + 2];
                count++;
              }
            }
          }
          const origLuma =
            0.299 * rgba[o] + 0.587 * rgba[o + 1] + 0.114 * rgba[o + 2];
          if (count > 0) {
            rgba[o] = Math.round(sumR / count);
            rgba[o + 1] = Math.round(sumG / count);
            rgba[o + 2] = Math.round(sumB / count);
          }
          const feathered = Math.max(
            48,
            Math.min(220, Math.round(((236 - origLuma) / 96) * 220)),
          );
          rgba[o + 3] = feathered;
        } else {
          // Shoe zone boundary: preserve crisp white sneakers with subtle edge feather
          rgba[o + 3] = 205;
        }
      } else {
        rgba[o + 3] = 255;
      }

      if (rgba[o + 3] >= 128) {
        opaquePixelCount++;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  if (opaquePixelCount === 0) {
    return {
      topOpaqueRatio: 0,
      bottomOpaqueRatio: 1,
      leftOpaqueRatio: 0,
      rightOpaqueRatio: 1,
      opaquePixelCount: 0,
    };
  }

  return {
    topOpaqueRatio: minY / height,
    bottomOpaqueRatio: (maxY + 1) / height,
    leftOpaqueRatio: minX / width,
    rightOpaqueRatio: (maxX + 1) / width,
    opaquePixelCount,
  };
}
