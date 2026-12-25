import { useRef } from 'react';
import {
  Archive,
  Building2,
  CheckCircle2,
  Image as ImageIcon,
  ShieldAlert,
  SlidersHorizontal,
  Store,
  X,
} from 'lucide-react';
import type { Dict, Lang } from '../i18n';
import {
  formatBytes,
  getPresetSettings,
  type PlacementMode,
  type PresetId,
  type WatermarkSettings,
} from '../utils/watermarkMath';

interface ControlPanelProps {
  lang: Lang;
  t: Dict;
  settings: WatermarkSettings;
  onChange: (next: WatermarkSettings) => void;
  onExportZip: () => void;
  isExporting: boolean;
  totalCount: number;
  lastZipInfo: { filename: string; bytes: number; count: number } | null;
  logoName: string | null;
  onLogoUpload: (file: File) => void;
  onLogoClear: () => void;
}

const COLOR_SWATCHES = ['#ef4444', '#f59e0b', '#ffffff', '#10b981', '#0ea5e9', '#18181b'];

export function ControlPanel({
  lang,
  t,
  settings,
  onChange,
  onExportZip,
  isExporting,
  totalCount,
  lastZipInfo,
  logoName,
  onLogoUpload,
  onLogoClear,
}: ControlPanelProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const presets: {
    id: PresetId;
    label: string;
    sub: string;
    testid: string;
    icon: typeof ShieldAlert;
    accent: string;
  }[] = [
    {
      id: 'security',
      label: t.presetSecurity,
      sub: t.presetSecuritySub,
      testid: 'preset-security',
      icon: ShieldAlert,
      accent: 'text-rose-400',
    },
    {
      id: 'realestate',
      label: t.presetRealEstate,
      sub: t.presetRealEstateSub,
      testid: 'preset-realestate',
      icon: Building2,
      accent: 'text-sky-400',
    },
    {
      id: 'product',
      label: t.presetProduct,
      sub: t.presetProductSub,
      testid: 'preset-product',
      icon: Store,
      accent: 'text-amber-400',
    },
  ];

  const placements: { id: PlacementMode; label: string; testid: string }[] = [
    { id: 'tile', label: t.placeTile, testid: 'place-tile' },
    { id: 'center', label: t.placeCenter, testid: 'place-center' },
    { id: 'corner', label: t.placeCorner, testid: 'place-corner' },
  ];

  return (
    <aside className="flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#111216] p-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#f4f4f5]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
          <span>{t.panelTitle}</span>
        </div>
        <span className="font-mono text-[11px] font-semibold text-emerald-400">
          {totalCount} {t.statsFiles}
        </span>
      </div>

      {/* 3 Security Presets */}
      <div>
        <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#a1a1aa]">
          {t.presetsLabel}
        </div>
        <div className="flex flex-col gap-1.5">
          {presets.map((p) => {
            const active = settings.preset === p.id;
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                type="button"
                data-testid={p.testid}
                onClick={() => onChange(getPresetSettings(p.id, lang))}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition ${
                  active
                    ? 'border-amber-400/70 bg-amber-500/12 text-[#f4f4f5]'
                    : 'border-white/10 bg-[#171920] text-[#a1a1aa] hover:border-white/20 hover:text-[#f4f4f5]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${p.accent}`} />
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[11px] font-bold">{p.label}</div>
                  <div className="truncate font-mono text-[9.5px] text-[#71717a]">{p.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Text Input */}
      <div>
        <label
          htmlFor="wm-text-input"
          className="mb-1 block font-mono text-[10px] font-semibold tracking-wider text-[#a1a1aa]"
        >
          {t.textLabel}
        </label>
        <input
          id="wm-text-input"
          data-testid="input-stamp-text"
          type="text"
          value={settings.text}
          onChange={(e) => onChange({ ...settings, text: e.target.value })}
          placeholder={t.textPlaceholder}
          className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#f4f4f5] outline-none transition focus:border-amber-400/70"
        />
      </div>

      {/* Placement Mode */}
      <div>
        <div className="mb-1 font-mono text-[10px] font-semibold tracking-wider text-[#a1a1aa]">
          {t.placementLabel}
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#09090b] p-1">
          {placements.map((pl) => {
            const active = settings.placement === pl.id;
            return (
              <button
                key={pl.id}
                type="button"
                data-testid={pl.testid}
                onClick={() => onChange({ ...settings, placement: pl.id })}
                className={`rounded-lg py-1 text-[11px] font-bold transition ${
                  active ? 'bg-amber-400 text-[#09090b]' : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                }`}
              >
                {pl.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2x2 Compact Sliders */}
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-2 rounded-xl border border-white/10 bg-[#171920] p-2.5">
        <div>
          <div className="mb-0.5 flex items-center justify-between text-[10.5px]">
            <span className="font-semibold text-[#f4f4f5]">{t.opacityLabel}</span>
            <span className="font-mono font-bold text-amber-300" data-testid="val-opacity">
              {Math.round(settings.opacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            data-testid="slider-opacity"
            min={10}
            max={100}
            step={2}
            value={Math.round(settings.opacity * 100)}
            onChange={(e) => onChange({ ...settings, opacity: Number(e.target.value) / 100 })}
            className="h-1.5 w-full cursor-pointer accent-amber-400"
          />
        </div>

        <div>
          <div className="mb-0.5 flex items-center justify-between text-[10.5px]">
            <span className="font-semibold text-[#f4f4f5]">{t.angleLabel}</span>
            <span className="font-mono font-bold text-amber-300" data-testid="val-angle">
              {settings.angleDeg}°
            </span>
          </div>
          <input
            type="range"
            data-testid="slider-angle"
            min={-45}
            max={45}
            step={1}
            value={settings.angleDeg}
            onChange={(e) => onChange({ ...settings, angleDeg: Number(e.target.value) })}
            className="h-1.5 w-full cursor-pointer accent-amber-400"
          />
        </div>

        <div>
          <div className="mb-0.5 flex items-center justify-between text-[10.5px]">
            <span className="font-semibold text-[#f4f4f5]">{t.sizeLabel}</span>
            <span className="font-mono font-bold text-emerald-400" data-testid="val-size">
              {settings.fontSize}px
            </span>
          </div>
          <input
            type="range"
            data-testid="slider-size"
            min={14}
            max={64}
            step={2}
            value={settings.fontSize}
            onChange={(e) => onChange({ ...settings, fontSize: Number(e.target.value) })}
            className="h-1.5 w-full cursor-pointer accent-emerald-400"
          />
        </div>

        <div className={settings.placement !== 'tile' ? 'opacity-40' : ''}>
          <div className="mb-0.5 flex items-center justify-between text-[10.5px]">
            <span className="font-semibold text-[#f4f4f5]">{t.densityLabel}</span>
            <span className="font-mono font-bold text-emerald-400" data-testid="val-density">
              {settings.density}/5
            </span>
          </div>
          <input
            type="range"
            data-testid="slider-density"
            min={1}
            max={5}
            step={1}
            disabled={settings.placement !== 'tile'}
            value={settings.density}
            onChange={(e) => onChange({ ...settings, density: Number(e.target.value) })}
            className="h-1.5 w-full cursor-pointer accent-emerald-400 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Color Swatches + Optional PNG Logo */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#171920] px-2.5 py-2">
        <div className="flex items-center gap-1.5">
          {COLOR_SWATCHES.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`Color ${hex}`}
              onClick={() => onChange({ ...settings, color: hex })}
              className={`h-5 w-5 rounded-full border transition ${
                settings.color.toLowerCase() === hex
                  ? 'scale-110 border-amber-400 ring-2 ring-amber-400/40'
                  : 'border-white/25 hover:scale-105'
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
          <input
            type="color"
            aria-label={t.colorLabel}
            value={settings.color}
            onChange={(e) => onChange({ ...settings, color: e.target.value })}
            className="h-5 w-5 cursor-pointer rounded border border-white/20 bg-transparent p-0"
          />
        </div>

        <div className="flex items-center gap-1">
          <input
            ref={logoInputRef}
            type="file"
            accept="image/png,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onLogoUpload(f);
              e.target.value = '';
            }}
          />
          {logoName ? (
            <button
              type="button"
              data-testid="btn-logo-clear"
              onClick={onLogoClear}
              className="flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-300 hover:border-rose-400/50 hover:text-rose-300"
            >
              <span>{t.logoLoaded}</span>
              <X className="h-3 w-3" />
            </button>
          ) : (
            <button
              type="button"
              data-testid="btn-logo-upload"
              onClick={() => logoInputRef.current?.click()}
              className="flex items-center gap-1 rounded-md border border-white/15 bg-[#09090b] px-2 py-1 text-[10.5px] font-semibold text-[#d4d4d8] transition hover:border-amber-400/50 hover:text-amber-300"
            >
              <ImageIcon className="h-3 w-3" />
              <span>{t.logoUpload}</span>
            </button>
          )}
        </div>
      </div>

      {/* Export Batch ZIP Button + 0-Byte Proof */}
      <div className="mt-auto space-y-2 pt-0.5">
        <button
          type="button"
          data-testid="btn-export-zip"
          disabled={totalCount === 0 || isExporting}
          onClick={onExportZip}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold text-[#05140e] shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Archive className="h-4 w-4" />
          <span>
            {isExporting ? t.exportingBtn : `${t.exportBatchBtn} (${totalCount})`}
          </span>
        </button>

        {lastZipInfo && (
          <div
            data-testid="result-ready-banner"
            className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-2 text-[11px] font-semibold text-emerald-300"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t.readyBanner}</span>
            </div>
            <span className="shrink-0 font-mono text-[10px] text-amber-300">
              {formatBytes(lastZipInfo.bytes)}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
