import { Palette, RotateCcw } from 'lucide-react';
import {
  Language,
  MenuData,
  SelectiveColorPartKey,
  TemplateColors,
} from '../types/menu';
import {
  SELECTIVE_COLOR_PARTS,
  SELECTIVE_QUICK_PRESETS,
  SelectiveQuickPreset,
  applyShadeToHex,
  computePartColorValue,
  getDefaultPartColorValue,
  normalizeHex6,
  parseHexWithAlpha,
  resolvePartMetaForEditor,
} from '../utils/colorUtils';

interface SelectivePartColorsEditorProps {
  menu: MenuData;
  colors: TemplateColors;
  lang: Language;
  activePart: SelectiveColorPartKey | null;
  onSelectPart: (part: SelectiveColorPartKey) => void;
  onChangeColors: (nextColors: TemplateColors) => void;
}

export function SelectivePartColorsEditor({
  menu,
  colors,
  lang,
  activePart,
  onSelectPart,
  onChangeColors,
}: SelectivePartColorsEditorProps) {
  const isRtl = lang === 'ar';

  const handleColorPickerChange = (
    partKey: SelectiveColorPartKey,
    newBaseHex: string
  ) => {
    onSelectPart(partKey);
    const meta = resolvePartMetaForEditor(partKey, colors, menu);
    const cleanBase = normalizeHex6(newBaseHex);
    const nextValue = computePartColorValue(partKey, cleanBase, meta.shade);

    onChangeColors({
      ...colors,
      [partKey]: nextValue,
      paletteId: 'custom',
      partMeta: {
        ...(colors.partMeta || {}),
        [partKey]: {
          base: cleanBase,
          shade: meta.shade,
        },
      },
    });
  };

  const handleSliderChange = (
    partKey: SelectiveColorPartKey,
    nextShadePct: number
  ) => {
    onSelectPart(partKey);
    const meta = resolvePartMetaForEditor(partKey, colors, menu);
    const nextValue = computePartColorValue(partKey, meta.base, nextShadePct);

    onChangeColors({
      ...colors,
      [partKey]: nextValue,
      paletteId: 'custom',
      partMeta: {
        ...(colors.partMeta || {}),
        [partKey]: {
          base: meta.base,
          shade: nextShadePct,
        },
      },
    });
  };

  const handleResetPart = (partKey: SelectiveColorPartKey) => {
    onSelectPart(partKey);
    const nextColors: TemplateColors = { ...colors };
    delete nextColors[partKey];
    if (nextColors.partMeta) {
      const nextMeta = { ...nextColors.partMeta };
      delete nextMeta[partKey];
      nextColors.partMeta = nextMeta;
    }
    onChangeColors(nextColors);
  };

  const handleApplyQuickPreset = (preset: SelectiveQuickPreset) => {
    const nextMeta = { ...(colors.partMeta || {}) };
    SELECTIVE_COLOR_PARTS.forEach(({ key }) => {
      const val = preset.colors[key];
      if (key === 'heroOverlay') {
        const { hex6, alphaPct } = parseHexWithAlpha(val, '#000000', 50);
        nextMeta[key] = { base: hex6, shade: alphaPct };
      } else {
        nextMeta[key] = { base: normalizeHex6(val), shade: 50 };
      }
    });

    onChangeColors({
      ...colors,
      ...preset.colors,
      paletteId: `preset-${preset.id}`,
      partMeta: nextMeta,
    });
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4"
    >
      {/* Section Header */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Palette className="w-4 h-4 text-amber-600 shrink-0" />
            <span>تخصيص ألوان الأجزاء - Customize Each Part Separately</span>
          </h3>
        </div>
        <p className="text-[11px] text-slate-500">
          {isRtl
            ? 'اضغط على أي جزء لتحديده في المعاينة بإطار متقطع، وعدّل لونه ودرجته بشكل مستقل بدون التأثير على باقي المنيو.'
            : 'Click any part to highlight it with a dashed border in the mobile preview, then adjust its color & shade independently.'}
        </p>
      </div>

      {/* 3 Quick Presets at Top */}
      <div className="space-y-1.5">
        <span className="block text-[11px] font-bold text-slate-600">
          {isRtl ? 'قوالب ألوان سريعة:' : 'Quick Presets:'}
        </span>
        <div className="grid grid-cols-3 gap-2">
          {SELECTIVE_QUICK_PRESETS.map((preset) => {
            const isActive = colors.paletteId === `preset-${preset.id}`;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyQuickPreset(preset)}
                className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/20 shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: preset.swatchBg }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: preset.swatchMain }}
                  />
                </span>
                <span className="truncate">{preset.labelAr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 11 Granular Parts List */}
      <div className="space-y-2.5">
        {SELECTIVE_COLOR_PARTS.map((part) => {
          const isSelected = activePart === part.key;
          const customVal = colors[part.key];
          const defaultVal = getDefaultPartColorValue(part.key, menu, colors);
          const effectiveVal = customVal || defaultVal;
          const meta = resolvePartMetaForEditor(part.key, colors, menu);
          const isCustomized = Boolean(customVal);

          const lightGradientStop =
            part.sliderMode === 'opacity'
              ? `${meta.base}00`
              : applyShadeToHex(meta.base, 0);
          const darkGradientStop =
            part.sliderMode === 'opacity'
              ? `${meta.base}FF`
              : applyShadeToHex(meta.base, 100);

          return (
            <div
              key={part.key}
              onClick={() => onSelectPart(part.key)}
              className={`rounded-xl border p-3 space-y-2.5 transition-all cursor-pointer ${
                isSelected
                  ? 'border-amber-500 bg-amber-50/40 ring-2 ring-amber-400/30'
                  : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
              }`}
            >
              {/* Top Row: Part Label + Swatch + Hex + Picker */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-6 h-6 rounded-lg border border-black/20 shadow-xs shrink-0"
                    style={{ backgroundColor: effectiveVal }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {isRtl ? part.labelAr : part.labelEn}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {isRtl ? part.labelEn : part.labelAr}
                    </div>
                  </div>
                </div>

                <div
                  className="flex items-center gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span
                    dir="ltr"
                    className="text-[11px] font-mono font-bold text-slate-600 tabular-nums uppercase"
                  >
                    {effectiveVal}
                  </span>
                  <input
                    type="color"
                    aria-label={isRtl ? part.labelAr : part.labelEn}
                    value={meta.base}
                    onChange={(e) =>
                      handleColorPickerChange(part.key, e.target.value)
                    }
                    className="w-8 h-8 rounded-lg border border-slate-300 bg-white p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Shade / Opacity Slider (0% - 100%) + Reset Button */}
              <div
                className="space-y-1.5 pt-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                  <span>{isRtl ? part.sliderLabelAr : part.sliderLabelEn}</span>
                  <span dir="ltr" className="tabular-nums font-mono text-slate-700">
                    {meta.shade}%
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex-1 relative flex items-center">
                    <div
                      className="w-full h-2.5 rounded-full border border-slate-300 pointer-events-none"
                      style={{
                        background:
                          part.sliderMode === 'opacity'
                            ? `linear-gradient(to right, ${lightGradientStop}, ${darkGradientStop})`
                            : `linear-gradient(to right, ${lightGradientStop}, ${meta.base}, ${darkGradientStop})`,
                      }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      dir="ltr"
                      aria-label={`${isRtl ? part.labelAr : part.labelEn} ${
                        part.sliderMode === 'opacity' ? 'opacity' : 'shade'
                      }`}
                      value={meta.shade}
                      onChange={(e) =>
                        handleSliderChange(part.key, Number(e.target.value))
                      }
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div
                      className="w-4 h-4 rounded-full bg-white border-2 border-slate-900 shadow-sm pointer-events-none absolute -translate-x-1/2"
                      style={{ left: `${meta.shade}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={!isCustomized}
                    onClick={() => handleResetPart(part.key)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold whitespace-nowrap transition-colors ${
                      isCustomized
                        ? 'border-slate-300 bg-white hover:bg-slate-100 text-slate-800 cursor-pointer'
                        : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <RotateCcw className="w-3 h-3 shrink-0" />
                    <span>ارجع للون الافتراضي</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
