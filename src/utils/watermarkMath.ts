import type { Lang } from '../i18n';

export type PresetId = 'security' | 'realestate' | 'product';
export type PlacementMode = 'tile' | 'center' | 'corner';

export interface WatermarkSettings {
  preset: PresetId;
  text: string;
  placement: PlacementMode;
  opacity: number; // 0.1 .. 1.0
  angleDeg: number; // -45 .. 45
  fontSize: number; // 14 .. 64 (scaled relative to 1200px baseline)
  density: number; // 1 .. 5 (higher = tighter tile spacing)
  color: string;
}

export interface TilePoint {
  x: number;
  y: number;
  row: number;
  col: number;
}

export interface AnchorPosition {
  x: number;
  y: number;
  align: 'center' | 'right';
  baseline: 'middle' | 'bottom';
}

export function getPresetSettings(preset: PresetId, lang: Lang): WatermarkSettings {
  if (preset === 'security') {
    return {
      preset: 'security',
      text:
        lang === 'en'
          ? 'FOR OFFICIAL APPLICATION ONLY · 25.12.2026'
          : 'SADECE RESMİ BAŞVURU İÇİNDİR · 25.12.2026',
      placement: 'tile',
      opacity: 0.42,
      angleDeg: -30,
      fontSize: 28,
      density: 3,
      color: '#ef4444',
    };
  }
  if (preset === 'realestate') {
    return {
      preset: 'realestate',
      text:
        lang === 'en'
          ? 'LISTING PHOTO · DO NOT COPY · 25.12.2026'
          : 'EMLAK İLANI · İZİNSİZ KOPYALANAMAZ',
      placement: 'tile',
      opacity: 0.34,
      angleDeg: -26,
      fontSize: 30,
      density: 2,
      color: '#ffffff',
    };
  }
  return {
    preset: 'product',
    text: lang === 'en' ? '@MYSTORE · ORIGINAL PRODUCT' : '@MAGAZAM · ORİJİNAL ÜRÜN',
    placement: 'corner',
    opacity: 0.78,
    angleDeg: 0,
    fontSize: 26,
    density: 2,
    color: '#f59e0b',
  };
}

export function clampSettings(s: WatermarkSettings): WatermarkSettings {
  return {
    ...s,
    opacity: Math.min(1, Math.max(0.1, Number(s.opacity) || 0.4)),
    angleDeg: Math.min(45, Math.max(-45, Math.round(Number(s.angleDeg) || 0))),
    fontSize: Math.min(64, Math.max(14, Math.round(Number(s.fontSize) || 28))),
    density: Math.min(5, Math.max(1, Math.round(Number(s.density) || 3))),
  };
}

export function computeEffectiveFontSize(width: number, height: number, fontSize: number): number {
  const refDim = Math.max(320, Math.min(width, height));
  const scale = refDim / 800;
  return Math.max(12, Math.round(fontSize * scale));
}

export function computeTileSpacing(
  textWidth: number,
  fontPx: number,
  density: number,
): { stepX: number; stepY: number } {
  const d = Math.min(5, Math.max(1, density));
  // density 1 = sparse, density 5 = tight
  const gapFactorX = 1.65 - (d - 1) * 0.14; // 1.65 .. 1.09
  const gapFactorY = 5.4 - (d - 1) * 0.8; // 5.4 .. 2.2
  const stepX = Math.max(140, Math.round(Math.max(textWidth, fontPx * 6) * gapFactorX));
  const stepY = Math.max(Math.round(fontPx * 2.1), Math.round(fontPx * gapFactorY));
  return { stepX, stepY };
}

/**
 * Generates rotated tile center coordinates in local rotated space centered at (0,0),
 * covering the full bounding diagonal of the canvas so rotated tiles never leave empty corners.
 */
export function computeTilePositions(
  width: number,
  height: number,
  stepX: number,
  stepY: number,
): TilePoint[] {
  const safeStepX = Math.max(40, stepX);
  const safeStepY = Math.max(32, stepY);
  const halfDiag = Math.ceil(Math.hypot(width, height) / 2) + Math.max(safeStepX, safeStepY);
  const cols = Math.ceil(halfDiag / safeStepX);
  const rows = Math.ceil(halfDiag / safeStepY);

  const points: TilePoint[] = [];
  for (let r = -rows; r <= rows; r++) {
    const staggerX = (Math.abs(r) % 2) * (safeStepX / 2);
    for (let c = -cols; c <= cols; c++) {
      points.push({
        x: c * safeStepX + staggerX,
        y: r * safeStepY,
        row: r,
        col: c,
      });
    }
  }
  return points;
}

export function computeAnchorPosition(
  width: number,
  height: number,
  placement: Exclude<PlacementMode, 'tile'>,
  paddingRatio = 0.045,
): AnchorPosition {
  if (placement === 'center') {
    return {
      x: Math.round(width / 2),
      y: Math.round(height / 2),
      align: 'center',
      baseline: 'middle',
    };
  }
  const padX = Math.max(18, Math.round(width * paddingRatio));
  const padY = Math.max(16, Math.round(height * paddingRatio));
  return {
    x: width - padX,
    y: height - padY,
    align: 'right',
    baseline: 'bottom',
  };
}

export function buildWatermarkedFilename(originalName: string): string {
  const cleaned = originalName.trim() || 'document.png';
  const dot = cleaned.lastIndexOf('.');
  const stem = dot > 0 ? cleaned.slice(0, dot) : cleaned;
  const safeStem = stem.replace(/[^a-zA-Z0-9_-çğıöşüÇĞİÖŞÜ]+/g, '-').replace(/^-+|-+$/g, '') || 'document';
  return `${safeStem}-damgali.jpg`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
