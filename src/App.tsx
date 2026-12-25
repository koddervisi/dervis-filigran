import { useRef, useState } from 'react';
import JSZip from 'jszip';
import { ShieldCheck, Sparkles, Upload } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { PreviewStage } from './components/PreviewStage';
import { TopBar } from './components/TopBar';
import { detectInitialLang, I18N, type Lang } from './i18n';
import {
  buildWatermarkedFilename,
  decodeImageFile,
  generateDemoDocumentBatch,
  loadImage,
  renderWatermarkedBlob,
  type DocumentItem,
} from './utils/watermarkEngine';
import { getPresetSettings, type WatermarkSettings } from './utils/watermarkMath';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [settings, setSettings] = useState<WatermarkSettings>(() =>
    getPresetSettings('security', detectInitialLang()),
  );
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [lastZipInfo, setLastZipInfo] = useState<{
    filename: string;
    bytes: number;
    count: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const t = I18N[lang];

  const handleLangChange = (next: Lang) => {
    const prevPresetText = getPresetSettings(settings.preset, lang).text;
    setLang(next);
    if (settings.text === prevPresetText) {
      setSettings((s) => ({ ...s, text: getPresetSettings(s.preset, next).text }));
    }
    try {
      localStorage.setItem('dervis-filigran-lang', next);
    } catch {
      // ignore
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  const handleLoadDemo = () => {
    const demo = generateDemoDocumentBatch(lang);
    setItems(demo);
    setActiveId(demo[0]?.id ?? '');
    setLastZipInfo(null);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming: DocumentItem[] = [];
    for (let i = 0; i < fileList.length; i++) {
      try {
        incoming.push(await decodeImageFile(fileList[i]));
      } catch {
        // skip unsupported files
      }
    }
    if (incoming.length > 0) {
      setItems((prev) => [...prev, ...incoming]);
      setActiveId((prev) => prev || incoming[0].id);
      setLastZipInfo(null);
    }
  };

  const handleLogoUpload = async (file: File) => {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      setLogoImg(img);
      setLogoName(file.name);
    } catch {
      // ignore invalid logo
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const handleDownloadSingle = async (item: DocumentItem) => {
    const { blob } = await renderWatermarkedBlob(item.sourceCanvas, settings, logoImg);
    triggerDownload(blob, buildWatermarkedFilename(item.name));
  };

  const handleExportZip = async () => {
    if (items.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      for (const item of items) {
        const { blob } = await renderWatermarkedBlob(item.sourceCanvas, settings, logoImg);
        let outName = buildWatermarkedFilename(item.name);
        let n = 1;
        while (used.has(outName)) {
          const dot = outName.lastIndexOf('.');
          outName = `${outName.slice(0, dot)}-${n}${outName.slice(dot)}`;
          n++;
        }
        used.add(outName);
        zip.file(outName, blob);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(zipBlob, t.zipFilename);
      setLastZipInfo({
        filename: t.zipFilename,
        bytes: zipBlob.size,
        count: items.length,
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="studio-grid-bg flex min-h-screen flex-col">
      <TopBar
        lang={lang}
        t={t}
        onLangChange={handleLangChange}
        onLoadDemo={handleLoadDemo}
        onClear={() => {
          setItems([]);
          setActiveId('');
          setLastZipInfo(null);
        }}
        onDownloadZip={handleExportZip}
        hasItems={items.length > 0}
        isExporting={isExporting}
      />

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-3">
        {items.length === 0 ? (
          <div className="my-auto flex flex-col items-center text-center">
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-[#f4f4f5] sm:text-4xl">
              {t.heroTitleA}{' '}
              <span className="text-amber-400">{t.heroTitleAccent}</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-[#a1a1aa] sm:text-base">{t.heroSub}</p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`mt-6 flex w-full max-w-2xl flex-col items-center rounded-2xl border-2 border-dashed p-8 transition ${
                dragActive
                  ? 'border-amber-400 bg-amber-500/10'
                  : 'border-white/15 bg-[#111216]/90 hover:border-amber-400/50'
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/35 bg-amber-500/15 text-amber-300">
                <Upload className="h-7 w-7" />
              </div>
              <div className="mt-4 text-base font-bold text-[#f4f4f5]">{t.dropTitle}</div>
              <div className="mt-1 font-mono text-xs text-[#a1a1aa]">{t.dropSub}</div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  data-testid="btn-select-files"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#05140e] transition hover:bg-emerald-400"
                >
                  {t.selectFiles}
                </button>
                <button
                  type="button"
                  data-testid="btn-hero-demo"
                  onClick={handleLoadDemo}
                  className="flex items-center gap-2 rounded-xl border border-amber-500/45 bg-amber-500/15 px-5 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t.loadDemoHero}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 font-mono text-xs text-[#a1a1aa]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{t.privacyFoot}</span>
            </div>
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-[1fr_300px]">
            <PreviewStage
              t={t}
              items={items}
              activeId={activeId}
              settings={settings}
              logoImg={logoImg}
              onSelect={setActiveId}
              onDownloadOne={handleDownloadSingle}
              onAddMoreClick={() => fileInputRef.current?.click()}
            />
            <ControlPanel
              lang={lang}
              t={t}
              settings={settings}
              onChange={(next) => {
                setSettings(next);
                setLastZipInfo(null);
              }}
              onExportZip={handleExportZip}
              isExporting={isExporting}
              totalCount={items.length}
              lastZipInfo={lastZipInfo}
              logoName={logoName}
              onLogoUpload={handleLogoUpload}
              onLogoClear={() => {
                setLogoImg(null);
                setLogoName(null);
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}
