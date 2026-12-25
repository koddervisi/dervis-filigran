import assert from 'node:assert/strict';
import {
  buildWatermarkedFilename,
  clampSettings,
  computeAnchorPosition,
  computeEffectiveFontSize,
  computeTilePositions,
  computeTileSpacing,
  formatBytes,
  getPresetSettings,
} from './watermarkMath.ts';

// 1. Presets TR & EN
const secTr = getPresetSettings('security', 'tr');
assert.equal(secTr.placement, 'tile');
assert.ok(secTr.text.includes('SADECE RESMİ BAŞVURU İÇİNDİR'));
assert.ok(secTr.text.includes('25.12.2026'));

const secEn = getPresetSettings('security', 'en');
assert.ok(secEn.text.includes('FOR OFFICIAL APPLICATION ONLY'));

const prod = getPresetSettings('product', 'tr');
assert.equal(prod.placement, 'corner');

// 2. Clamp settings bounds
const clamped = clampSettings({
  ...secTr,
  opacity: 4.5,
  angleDeg: -120,
  fontSize: 4,
  density: 99,
});
assert.equal(clamped.opacity, 1);
assert.equal(clamped.angleDeg, -45);
assert.equal(clamped.fontSize, 14);
assert.equal(clamped.density, 5);

// 3. Effective font size scales cleanly with canvas dimensions
assert.equal(computeEffectiveFontSize(1200, 800, 28), 28);
assert.equal(computeEffectiveFontSize(2400, 1600, 28), 56);
assert.ok(computeEffectiveFontSize(200, 200, 14) >= 12);

// 4. Tile spacing gets tighter as density increases
const sparse = computeTileSpacing(300, 28, 1);
const tight = computeTileSpacing(300, 28, 5);
assert.ok(tight.stepX < sparse.stepX);
assert.ok(tight.stepY < sparse.stepY);

// 5. Tile positions cover full diagonal without empty corners and stagger odd rows
const pts = computeTilePositions(1200, 800, tight.stepX, tight.stepY);
assert.ok(pts.length > 20);
const maxX = Math.max(...pts.map((p) => p.x));
const minX = Math.min(...pts.map((p) => p.x));
const halfDiag = Math.hypot(1200, 800) / 2;
assert.ok(maxX >= halfDiag);
assert.ok(minX <= -halfDiag);
const row0 = pts.find((p) => p.row === 0 && p.col === 0)!;
const row1 = pts.find((p) => p.row === 1 && p.col === 0)!;
assert.equal(row0.x, 0);
assert.equal(row1.x, tight.stepX / 2);

// 6. Anchor positions
const center = computeAnchorPosition(1200, 800, 'center');
assert.deepEqual(center, { x: 600, y: 400, align: 'center', baseline: 'middle' });
const corner = computeAnchorPosition(1200, 800, 'corner');
assert.ok(corner.x > 1100 && corner.x < 1200);
assert.ok(corner.y > 700 && corner.y < 800);
assert.equal(corner.align, 'right');

// 7. Filename and bytes formatting
assert.equal(buildWatermarkedFilename('kimlik_fotokopisi.png'), 'kimlik_fotokopisi-damgali.jpg');
assert.equal(formatBytes(0), '0 B');
assert.equal(formatBytes(15360), '15.0 KB');
assert.equal(formatBytes(2 * 1024 * 1024), '2.00 MB');

console.log('watermarkMath.test.ts: all assertions passed');
