import type { Lang } from '../i18n';
import {
  buildWatermarkedFilename,
  clampSettings,
  computeAnchorPosition,
  computeEffectiveFontSize,
  computeTilePositions,
  computeTileSpacing,
  type WatermarkSettings,
} from './watermarkMath';

export interface DocumentItem {
  id: string;
  name: string;
  label: string;
  width: number;
  height: number;
  sourceCanvas: HTMLCanvasElement;
  thumbUrl: string;
  originalBytes: number;
}

export function drawWatermarkOnCanvas(
  source: HTMLCanvasElement,
  target: HTMLCanvasElement,
  rawSettings: WatermarkSettings,
  logoImg: HTMLImageElement | null = null,
): void {
  const settings = clampSettings(rawSettings);
  const w = source.width;
  const h = source.height;
  if (target.width !== w) target.width = w;
  if (target.height !== h) target.height = h;

  const ctx = target.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);

  const label = settings.text.trim();
  if (!label && !logoImg) return;

  const fontPx = computeEffectiveFontSize(w, h, settings.fontSize);
  const fontSpec = `700 ${fontPx}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;

  ctx.save();
  ctx.globalAlpha = settings.opacity;
  ctx.font = fontSpec;
  ctx.fillStyle = settings.color;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = Math.max(1.5, fontPx * 0.08);
  ctx.lineJoin = 'round';

  const logoH = logoImg ? Math.round(fontPx * 1.45) : 0;
  const logoW = logoImg && logoImg.naturalHeight > 0 ? Math.round((logoImg.naturalWidth / logoImg.naturalHeight) * logoH) : 0;
  const logoGap = logoImg && label ? Math.round(fontPx * 0.4) : 0;
  const textWidth = label ? ctx.measureText(label).width : 0;
  const unitWidth = logoW + logoGap + textWidth;

  const drawUnitAtOrigin = () => {
    const startX = -unitWidth / 2;
    if (logoImg && logoW > 0 && logoH > 0) {
      ctx.drawImage(logoImg, startX, -logoH / 2, logoW, logoH);
    }
    if (label) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const tx = startX + logoW + logoGap;
      ctx.strokeText(label, tx, 0);
      ctx.fillText(label, tx, 0);
    }
  };

  const rad = (settings.angleDeg * Math.PI) / 180;

  if (settings.placement === 'tile') {
    const { stepX, stepY } = computeTileSpacing(unitWidth || 260, fontPx, settings.density);
    const pts = computeTilePositions(w, h, stepX, stepY);

    ctx.translate(w / 2, h / 2);
    ctx.rotate(rad);

    for (const p of pts) {
      ctx.save();
      ctx.translate(p.x, p.y);
      drawUnitAtOrigin();
      ctx.restore();
    }
  } else {
    const anchor = computeAnchorPosition(w, h, settings.placement);
    if (settings.placement === 'center') {
      ctx.translate(anchor.x, anchor.y);
      ctx.rotate(rad);
      // Draw subtle translucent security frame pill behind center stamp for readability
      const padX = Math.round(fontPx * 0.7);
      const padY = Math.round(fontPx * 0.45);
      const boxW = unitWidth + padX * 2;
      const boxH = Math.max(fontPx, logoH) + padY * 2;
      ctx.save();
      ctx.globalAlpha = settings.opacity * 0.28;
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = settings.color;
      ctx.lineWidth = Math.max(2, fontPx * 0.1);
      roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, Math.round(fontPx * 0.3));
      ctx.fill();
      ctx.globalAlpha = settings.opacity * 0.9;
      ctx.stroke();
      ctx.restore();
      drawUnitAtOrigin();
    } else {
      // Corner bottom-right badge
      const padX = Math.round(fontPx * 0.55);
      const padY = Math.round(fontPx * 0.35);
      const boxW = unitWidth + padX * 2;
      const boxH = Math.max(fontPx, logoH) + padY * 2;
      ctx.translate(anchor.x - boxW / 2, anchor.y - boxH / 2);
      ctx.rotate(rad);
      ctx.save();
      ctx.globalAlpha = settings.opacity * 0.55;
      ctx.fillStyle = '#09090b';
      roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, Math.round(fontPx * 0.28));
      ctx.fill();
      ctx.restore();
      drawUnitAtOrigin();
    }
  }

  ctx.restore();
}

export async function renderWatermarkedBlob(
  source: HTMLCanvasElement,
  settings: WatermarkSettings,
  logoImg: HTMLImageElement | null,
): Promise<{ blob: Blob; filenameSuffix: string }> {
  const out = document.createElement('canvas');
  drawWatermarkOnCanvas(source, out, settings, logoImg);
  const blob = await new Promise<Blob>((resolve, reject) => {
    out.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))),
      'image/jpeg',
      0.92,
    );
  });
  return { blob, filenameSuffix: '.jpg' };
}

export async function decodeImageFile(file: File): Promise<DocumentItem> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const maxDim = 1800;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, w, h);
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      label: file.name.replace(/\.[^.]+$/, ''),
      width: w,
      height: h,
      sourceCanvas: canvas,
      thumbUrl: canvas.toDataURL('image/jpeg', 0.72),
      originalBytes: file.size,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = url;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function createMockIdCard(lang: Lang): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(1200, 780);
  // Subtle scanned paper desk background
  const bg = ctx.createLinearGradient(0, 0, 1200, 780);
  bg.addColorStop(0, '#e5e7eb');
  bg.addColorStop(1, '#d1d5db');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 780);

  // Card body with shadow
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  const cardGrad = ctx.createLinearGradient(90, 80, 1110, 700);
  cardGrad.addColorStop(0, '#eef7fb');
  cardGrad.addColorStop(0.55, '#dceef7');
  cardGrad.addColorStop(1, '#e8f1f8');
  ctx.fillStyle = cardGrad;
  roundRect(ctx, 90, 80, 1020, 620, 34);
  ctx.fill();
  ctx.restore();

  // Security guilloche wave lines
  ctx.strokeStyle = 'rgba(14, 116, 144, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    for (let x = 110; x <= 1090; x += 20) {
      const y = 260 + i * 42 + Math.sin(x * 0.015 + i * 0.5) * 18;
      if (x === 110) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Header band
  ctx.fillStyle = '#0f3d5e';
  roundRect(ctx, 90, 80, 1020, 106, 34);
  ctx.fill();
  ctx.fillRect(90, 140, 1020, 46);

  // Emblem circle
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(165, 134, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 165, 136);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(lang === 'en' ? 'SAMPLE IDENTITY CARD' : 'ÖRNEK KİMLİK KARTI (DEMO)', 220, 122);
  ctx.fillStyle = '#bae6fd';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'en' ? 'SPECIMEN · NOT A REAL DOCUMENT' : 'NUMUNE BELGE · GERÇEK KİŞİ DEĞİLDİR', 220, 156);

  // Portrait frame
  ctx.fillStyle = '#cbd5e1';
  roundRect(ctx, 140, 232, 230, 295, 18);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Stylized person silhouette
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(255, 330, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(255, 476, 86, 62, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Smart chip
  ctx.fillStyle = '#d4af37';
  roundRect(ctx, 945, 240, 105, 80, 12);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  ctx.strokeRect(965, 256, 65, 48);

  // Fields
  const rows: [string, string][] =
    lang === 'en'
      ? [
          ['ID NUMBER / NO', '11111111110'],
          ['SURNAME', 'YILMAZ'],
          ['GIVEN NAME', 'AYŞE (DEMO)'],
          ['DATE OF BIRTH', '14.05.1994'],
          ['DOCUMENT NO', 'A01X99887'],
          ['VALID UNTIL', '25.12.2034'],
        ]
      : [
          ['T.C. KİMLİK NO (ÖRNEK)', '11111111110'],
          ['SOYADI', 'YILMAZ'],
          ['ADI', 'AYŞE (ÖRNEK)'],
          ['DOĞUM TARİHİ', '14.05.1994'],
          ['SERİ NO', 'A01X99887'],
          ['SON GEÇERLİLİK', '25.12.2034'],
        ];

  rows.forEach(([k, v], idx) => {
    const col = idx < 4 ? 0 : 1;
    const row = idx < 4 ? idx : idx - 4;
    const x = col === 0 ? 420 : 760;
    const y = 248 + row * 84;
    ctx.fillStyle = '#64748b';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(k, x, y);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(v, x, y + 32);
  });

  // MRZ footer
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  roundRect(ctx, 140, 565, 910, 90, 12);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('I<TUR11111111110<<<<<<<<<<<<<<<', 168, 598);
  ctx.fillText('9405144F3412257TUR<<<<<<<<<<<6', 168, 632);

  return c;
}

function createMockDeed(lang: Lang): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(1200, 780);
  ctx.fillStyle = '#f8f5ee';
  ctx.fillRect(0, 0, 1200, 780);

  // Ornamental double border
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, 1116, 696);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 1088, 668);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7f1d1d';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(lang === 'en' ? 'PROPERTY DEED SPECIMEN' : 'TAPU SENEDİ (ÖRNEK BELGE)', 600, 122);
  ctx.fillStyle = '#78716c';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'en' ? 'PARCEL REGISTRY COPY · DEMO' : 'TAŞINMAZ KAYIT ÖRNEĞİ · DEMO', 600, 158);

  // Table grid
  const cells: [string, string][] =
    lang === 'en'
      ? [
          ['PROVINCE / DISTRICT', 'İSTANBUL / KADIKÖY'],
          ['NEIGHBORHOOD', 'CAFERAĞA MAH.'],
          ['BLOCK / PARCEL', 'ADA 142 · PARSEL 18'],
          ['AREA (SQM)', '112.50 m² · FLAT #7'],
          ['OWNER (SAMPLE)', 'AYŞE YILMAZ'],
          ['REGISTRY DATE', '25.12.2026'],
        ]
      : [
          ['İL / İLÇE', 'İSTANBUL / KADIKÖY'],
          ['MAHALLE', 'CAFERAĞA MAH.'],
          ['ADA / PARSEL', 'ADA 142 · PARSEL 18'],
          ['YÜZÖLÇÜMÜ', '112.50 m² · BAĞIMSIZ BÖLÜM 7'],
          ['MALİK (ÖRNEK)', 'AYŞE YILMAZ'],
          ['TESCİL TARİHİ', '25.12.2026'],
        ];

  ctx.textAlign = 'left';
  cells.forEach(([k, v], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 96 + col * 510;
    const y = 215 + row * 126;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, 490, 104);
    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 490, 104);
    ctx.fillStyle = '#78716c';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(k, x + 22, y + 34);
    ctx.fillStyle = '#1c1917';
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(v, x + 22, y + 74);
  });

  // Official seal circle
  ctx.strokeStyle = 'rgba(153, 27, 27, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(980, 640, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(153, 27, 27, 0.7)';
  ctx.textAlign = 'center';
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.fillText('DEMO SEAL', 980, 645);

  return c;
}

function createMockProductPhoto(lang: Lang): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(1200, 780);
  // Warm studio gradient backdrop
  const bg = ctx.createRadialGradient(600, 340, 60, 600, 400, 720);
  bg.addColorStop(0, '#334155');
  bg.addColorStop(0.55, '#1e293b');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 780);

  // Studio pedestal
  ctx.fillStyle = '#0b1120';
  ctx.beginPath();
  ctx.ellipse(600, 610, 320, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stylized minimalist camera / speaker gadget
  const bodyGrad = ctx.createLinearGradient(390, 210, 810, 560);
  bodyGrad.addColorStop(0, '#f8fafc');
  bodyGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = bodyGrad;
  roundRect(ctx, 390, 210, 420, 330, 44);
  ctx.fill();

  // Accent amber strip
  ctx.fillStyle = '#f59e0b';
  roundRect(ctx, 430, 245, 76, 22, 11);
  ctx.fill();

  // Outer lens ring
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(620, 385, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Glass optic gradient
  const lens = ctx.createRadialGradient(590, 355, 14, 620, 385, 86);
  lens.addColorStop(0, '#38bdf8');
  lens.addColorStop(0.45, '#1d4ed8');
  lens.addColorStop(1, '#020617');
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(620, 385, 84, 0, Math.PI * 2);
  ctx.fill();

  // Specular highlight
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.arc(588, 352, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(lang === 'en' ? 'STUDIO EDITION X1' : 'STÜDYO SERİSİ X1', 90, 110);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'en' ? 'CATALOG PRODUCT PHOTO · 1200×780' : 'KATALOG ÜRÜN FOTOĞRAFI · 1200×780', 90, 146);

  return c;
}

function createMockContractPage(lang: Lang): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(1200, 780);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1200, 780);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1200, 18);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(lang === 'en' ? 'RESIDENTIAL LEASE AGREEMENT' : 'KONUT KİRA SÖZLEŞMESİ (ÖRNEK)', 90, 108);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'en' ? 'REF: DEMO-2026-14 · PAGE 1 OF 2' : 'REF: DEMO-2026-14 · SAYFA 1 / 2', 90, 144);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 174);
  ctx.lineTo(1110, 174);
  ctx.stroke();

  const clauses =
    lang === 'en'
      ? [
          '1. PARTIES: Landlord (Demo Property Ltd.) and Tenant (Ayşe Yılmaz) enter this lease.',
          '2. TERM: Agreement starts on 01.01.2027 for a duration of 12 calendar months.',
          '3. PRIVACY: Attached ID copies are strictly limited to this application file.',
          '4. DEPOSIT: Security deposit is held in escrow and refunded upon key handover.',
        ]
      : [
          '1. TARAFLAR: Kiraya Veren (Demo Gayrimenkul) ve Kiracı (Ayşe Yılmaz) arasında düzenlenmiştir.',
          '2. SÜRE: İşbu sözleşme 01.01.2027 tarihinde başlar ve 12 (on iki) ay geçerlidir.',
          '3. GİZLİLİK: Eklenen kimlik ve tapu kopyaları yalnızca bu başvuru dosyasında kullanılabilir.',
          '4. DEPOZİTO: Güvence bedeli anahtar tesliminde yasal şartlarla iade edilir.',
        ];

  ctx.fillStyle = '#1e293b';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  clauses.forEach((line, idx) => {
    ctx.fillText(line, 90, 238 + idx * 78);
  });

  // Signature boxes
  const sigLabels = lang === 'en' ? ['LANDLORD SIGNATURE', 'TENANT SIGNATURE'] : ['KİRAYA VEREN İMZA', 'KİRACI İMZA'];
  sigLabels.forEach((lbl, idx) => {
    const x = 90 + idx * 530;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    roundRect(ctx, x, 560, 480, 140, 14);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(lbl, x + 24, 594);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 40, 658);
    ctx.bezierCurveTo(x + 120, 610, x + 190, 680, x + 290, 635);
    ctx.stroke();
  });

  return c;
}

export function generateDemoDocumentBatch(lang: Lang): DocumentItem[] {
  const specs =
    lang === 'en'
      ? [
          { name: 'id-card-copy.png', label: 'ID Copy', canvas: createMockIdCard(lang) },
          { name: 'property-deed.png', label: 'Deed', canvas: createMockDeed(lang) },
          { name: 'product-photo.png', label: 'Product', canvas: createMockProductPhoto(lang) },
          { name: 'lease-contract.png', label: 'Contract', canvas: createMockContractPage(lang) },
        ]
      : [
          { name: 'kimlik-fotokopisi.png', label: 'Kimlik', canvas: createMockIdCard(lang) },
          { name: 'tapu-belgesi.png', label: 'Tapu', canvas: createMockDeed(lang) },
          { name: 'urun-fotografi.png', label: 'Ürün', canvas: createMockProductPhoto(lang) },
          { name: 'kira-sozlesmesi.png', label: 'Sözleşme', canvas: createMockContractPage(lang) },
        ];

  return specs.map((item, idx) => {
    const thumbUrl = item.canvas.toDataURL('image/jpeg', 0.72);
    return {
      id: `demo-${idx}-${Date.now()}`,
      name: item.name,
      label: item.label,
      width: item.canvas.width,
      height: item.canvas.height,
      sourceCanvas: item.canvas,
      thumbUrl,
      originalBytes: Math.round(thumbUrl.length * 0.75) * 3,
    };
  });
}

export { buildWatermarkedFilename };
