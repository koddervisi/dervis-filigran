export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  demoBtn: string;
  clearAll: string;
  downloadZip: string;
  heroTitleA: string;
  heroTitleAccent: string;
  heroSub: string;
  dropTitle: string;
  dropSub: string;
  selectFiles: string;
  loadDemoHero: string;
  privacyFoot: string;
  panelTitle: string;
  statsFiles: string;
  presetsLabel: string;
  presetSecurity: string;
  presetSecuritySub: string;
  presetRealEstate: string;
  presetRealEstateSub: string;
  presetProduct: string;
  presetProductSub: string;
  textLabel: string;
  textPlaceholder: string;
  placementLabel: string;
  placeTile: string;
  placeCenter: string;
  placeCorner: string;
  opacityLabel: string;
  angleLabel: string;
  sizeLabel: string;
  densityLabel: string;
  colorLabel: string;
  logoLabel: string;
  logoUpload: string;
  logoLoaded: string;
  logoClear: string;
  exportBatchBtn: string;
  exportingBtn: string;
  downloadSingle: string;
  addMore: string;
  readyBanner: string;
  zeroBytesProof: string;
  zipFilename: string;
  livePreviewBadge: string;
  stampedBadge: string;
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş Filigran',
    appSubtitle: 'Güvenlik Damgası & Toplu Filigran',
    privacyBadge: '0 Byte Sunucuya Gider · %100 Yerel',
    demoBtn: 'Örnek Belgeler',
    clearAll: 'Tümünü Temizle',
    downloadZip: 'ZIP İndir',
    heroTitleA: 'Kimlik, Belge ve Fotoğraflara',
    heroTitleAccent: 'Anında Güvenlik Damgası',
    heroSub:
      'E-devlet, kira veya kredi başvurusuna kimlik fotokopisi atmadan önce çapraz tarihli koruma damgası bas. 0 byte sunucuya gider, üyelik ve limit yok.',
    dropTitle: 'Belgeleri veya fotoğrafları buraya sürükle',
    dropSub: 'JPG · PNG · WebP · Sınırsız Toplu Damgalama & ZIP',
    selectFiles: 'Görsel Seç',
    loadDemoHero: 'Örnek Belgelerle Dene (4 Belge)',
    privacyFoot: 'Canvas 2D + JSZip %100 tarayıcında çalışır · Hiçbir belge internete çıkmaz',
    panelTitle: 'Damga Ayarları',
    statsFiles: 'belge',
    presetsLabel: 'TEK TIK GÜVENLİK ŞABLONLARI',
    presetSecurity: 'Kimlik / Başvuru Damgası',
    presetSecuritySub: 'Çapraz tarihli resmi koruma',
    presetRealEstate: 'Emlak / İlan Koruma',
    presetRealEstateSub: 'İzinsiz kopyalamaya karşı',
    presetProduct: 'Ürün / Mağaza Logosu',
    presetProductSub: 'Köşe marka imzası',
    textLabel: 'DAMGA METNİ',
    textPlaceholder: 'SADECE RESMİ BAŞVURU İÇİNDİR · 25.12.2026',
    placementLabel: 'YERLEŞİM',
    placeTile: 'Çapraz',
    placeCenter: 'Merkez',
    placeCorner: 'Köşe',
    opacityLabel: 'Opaklık',
    angleLabel: 'Açı',
    sizeLabel: 'Boyut',
    densityLabel: 'Sıklık',
    colorLabel: 'Renk',
    logoLabel: 'PNG Logo',
    logoUpload: 'Logo Ekle',
    logoLoaded: 'Logo Aktif',
    logoClear: 'Kaldır',
    exportBatchBtn: 'Toplu Damgala & ZIP İndir',
    exportingBtn: 'ZIP Hazırlanıyor...',
    downloadSingle: 'Tek İndir',
    addMore: 'Ekle',
    readyBanner: 'Toplu ZIP indirildi — 0 Byte ağ trafiği!',
    zeroBytesProof: '0 Byte Sunucuya Gönderildi',
    zipFilename: 'dervis-filigran-toplu.zip',
    livePreviewBadge: 'CANLI ÖNİZLEME',
    stampedBadge: 'DAMGALI',
  },
  en: {
    appName: 'Derviş Watermark',
    appSubtitle: 'Security Stamp & Batch Watermark',
    privacyBadge: '0 Bytes Uploaded · 100% Local',
    demoBtn: 'Load Demo',
    clearAll: 'Clear All',
    downloadZip: 'Download ZIP',
    heroTitleA: 'Diagonal Security Stamps for',
    heroTitleAccent: 'IDs, Docs & Batch Photos',
    heroSub:
      'Stamp ID copies, deeds, contracts, and store photos with dated diagonal protection before sharing. 100% browser-only, zero uploads, zero subscriptions.',
    dropTitle: 'Drop documents or photos here',
    dropSub: 'JPG · PNG · WebP · Unlimited Batch Stamping & ZIP',
    selectFiles: 'Select Images',
    loadDemoHero: 'Load Demo Batch (4 Docs)',
    privacyFoot: 'Canvas 2D + JSZip runs 100% locally · Documents never leave your browser',
    panelTitle: 'Stamp Controls',
    statsFiles: 'files',
    presetsLabel: '1-CLICK SECURITY PRESETS',
    presetSecurity: 'ID / Application Security Stamp',
    presetSecuritySub: 'Dated diagonal official guard',
    presetRealEstate: 'Real Estate / Listing Guard',
    presetRealEstateSub: 'Anti-scrape tiled overlay',
    presetProduct: 'Product / Store Logo',
    presetProductSub: 'Clean corner brand mark',
    textLabel: 'STAMP TEXT',
    textPlaceholder: 'FOR OFFICIAL APPLICATION ONLY · 25.12.2026',
    placementLabel: 'PLACEMENT',
    placeTile: 'Diagonal',
    placeCenter: 'Center',
    placeCorner: 'Corner',
    opacityLabel: 'Opacity',
    angleLabel: 'Angle',
    sizeLabel: 'Size',
    densityLabel: 'Density',
    colorLabel: 'Color',
    logoLabel: 'PNG Logo',
    logoUpload: 'Add Logo',
    logoLoaded: 'Logo Active',
    logoClear: 'Clear',
    exportBatchBtn: 'Stamp All & Download ZIP',
    exportingBtn: 'Building ZIP...',
    downloadSingle: 'Save One',
    addMore: 'Add',
    readyBanner: 'Batch ZIP downloaded — 0 Bytes sent!',
    zeroBytesProof: '0 Bytes Sent to Server',
    zipFilename: 'dervis-watermark-batch.zip',
    livePreviewBadge: 'LIVE PREVIEW',
    stampedBadge: 'STAMPED',
  },
};

export function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'tr';
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang')?.toLowerCase();
  if (q === 'en' || q === 'tr') return q;
  try {
    const saved = localStorage.getItem('dervis-filigran-lang');
    if (saved === 'en' || saved === 'tr') return saved;
  } catch {
    // ignore storage errors
  }
  return 'tr';
}
