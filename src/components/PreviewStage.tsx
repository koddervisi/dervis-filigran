import { useEffect, useRef } from 'react';
import { CheckCircle2, Download, Plus, ShieldCheck } from 'lucide-react';
import type { Dict } from '../i18n';
import { drawWatermarkOnCanvas, type DocumentItem } from '../utils/watermarkEngine';
import type { WatermarkSettings } from '../utils/watermarkMath';

interface PreviewStageProps {
  t: Dict;
  items: DocumentItem[];
  activeId: string;
  settings: WatermarkSettings;
  logoImg: HTMLImageElement | null;
  onSelect: (id: string) => void;
  onDownloadOne: (item: DocumentItem) => void;
  onAddMoreClick: () => void;
}

export function PreviewStage({
  t,
  items,
  activeId,
  settings,
  logoImg,
  onSelect,
  onDownloadOne,
  onAddMoreClick,
}: PreviewStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeItem = items.find((x) => x.id === activeId) ?? items[0];

  useEffect(() => {
    if (!activeItem || !canvasRef.current) return;
    drawWatermarkOnCanvas(activeItem.sourceCanvas, canvasRef.current, settings, logoImg);
  }, [activeItem, settings, logoImg]);

  if (!activeItem) return null;

  return (
    <section className="flex h-full max-h-[692px] flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#111216] p-3">
      {/* Stage Top Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t.livePreviewBadge}
          </span>
          <span className="truncate font-mono text-xs font-semibold text-[#f4f4f5]" data-testid="active-doc-name">
            {activeItem.name}
          </span>
          <span className="hidden font-mono text-[11px] text-[#71717a] sm:inline">
            {activeItem.width}×{activeItem.height}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1 rounded-md border border-white/10 bg-[#09090b] px-2 py-1 font-mono text-[10px] text-emerald-300 lg:inline-flex">
            <ShieldCheck className="h-3 w-3" />
            0 B
          </span>
          <button
            type="button"
            data-testid="btn-download-single"
            onClick={() => onDownloadOne(activeItem)}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171920] px-2.5 py-1 text-xs font-semibold text-[#f4f4f5] transition hover:border-amber-400/50 hover:text-amber-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.downloadSingle}</span>
          </button>
        </div>
      </div>

      {/* Main Live Watermark Canvas */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090b] p-2.5">
        <canvas
          ref={canvasRef}
          data-testid="preview-canvas"
          className="max-h-full max-w-full rounded-lg shadow-2xl ring-1 ring-white/10"
        />
      </div>

      {/* Compact Batch Thumbnail Strip */}
      <div className="grid grid-cols-5 gap-2 pt-0.5">
        {items.slice(0, 4).map((item, idx) => {
          const selected = item.id === activeItem.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`thumb-${idx}`}
              onClick={() => onSelect(item.id)}
              className={`group relative overflow-hidden rounded-xl border p-1 text-left transition ${
                selected
                  ? 'border-amber-400/80 bg-amber-500/12 ring-1 ring-amber-400/40'
                  : 'border-white/10 bg-[#171920] hover:border-white/25'
              }`}
            >
              <div className="relative h-[66px] w-full overflow-hidden rounded-lg bg-[#09090b]">
                <img src={item.thumbUrl} alt={item.name} className="h-full w-full object-cover" />
                <span className="absolute right-1 top-1 inline-flex items-center gap-0.5 rounded bg-[#09090b]/85 px-1 py-0.5 font-mono text-[8px] font-bold text-emerald-300">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  {t.stampedBadge}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between px-0.5">
                <span className="truncate text-[10px] font-semibold text-[#f4f4f5]">{item.label}</span>
                <span className="font-mono text-[9px] text-[#71717a]">#{idx + 1}</span>
              </div>
            </button>
          );
        })}

        <button
          type="button"
          data-testid="btn-add-more"
          onClick={onAddMoreClick}
          className="flex h-[94px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 text-[#a1a1aa] transition hover:border-emerald-400/60 hover:text-emerald-300"
        >
          <Plus className="h-5 w-5" />
          <span className="text-[11px] font-semibold">
            {items.length > 4 ? `+${items.length - 4}` : t.addMore}
          </span>
        </button>
      </div>
    </section>
  );
}
