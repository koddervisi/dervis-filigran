import { Download, ShieldCheck, Sparkles, Stamp, Trash2 } from 'lucide-react';
import type { Dict, Lang } from '../i18n';

interface TopBarProps {
  lang: Lang;
  t: Dict;
  onLangChange: (lang: Lang) => void;
  onLoadDemo: () => void;
  onClear: () => void;
  onDownloadZip: () => void;
  hasItems: boolean;
  isExporting: boolean;
}

export function TopBar({
  lang,
  t,
  onLangChange,
  onLoadDemo,
  onClear,
  onDownloadZip,
  hasItems,
  isExporting,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] border-b border-white/10 bg-[#09090b]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-300">
            <Stamp className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold text-[#f4f4f5]">{t.appName}</div>
            <div className="text-[11px] text-[#a1a1aa]">{t.appSubtitle}</div>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300 md:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{t.privacyBadge}</span>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-xs"
          >
            <button
              type="button"
              data-testid="lang-tr"
              aria-pressed={lang === 'tr'}
              onClick={() => onLangChange('tr')}
              className={`rounded-md px-2 py-1 font-semibold transition ${
                lang === 'tr' ? 'bg-emerald-500/20 text-emerald-300' : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
              }`}
            >
              TR
            </button>
            <button
              type="button"
              data-testid="lang-en"
              aria-pressed={lang === 'en'}
              onClick={() => onLangChange('en')}
              className={`rounded-md px-2 py-1 font-semibold transition ${
                lang === 'en' ? 'bg-emerald-500/20 text-emerald-300' : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            data-testid="btn-demo"
            onClick={onLoadDemo}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.demoBtn}</span>
          </button>

          {hasItems && (
            <button
              type="button"
              data-testid="btn-clear"
              onClick={onClear}
              title={t.clearAll}
              className="flex items-center justify-center rounded-lg border border-white/10 bg-[#111216] p-1.5 text-[#a1a1aa] transition hover:border-rose-500/40 hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            data-testid="btn-top-download"
            disabled={!hasItems || isExporting}
            onClick={onDownloadZip}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-[#05140e] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.downloadZip}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
