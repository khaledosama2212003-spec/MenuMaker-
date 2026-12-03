import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Eye, MousePointerClick, RefreshCw, TrendingUp } from 'lucide-react';
import { Language, MenuAnalyticsSummary, MenuData } from '../types/menu';
import { apiFetchMenuAnalytics } from '../utils/apiClient';

interface MenuAnalyticsPanelProps {
  menu: MenuData;
  lang: Language;
}

export function MenuAnalyticsPanel({ menu, lang }: MenuAnalyticsPanelProps) {
  const isRtl = lang === 'ar';
  const menuKey = menu.shortCode || menu.id || '';

  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<MenuAnalyticsSummary | null>(null);

  const loadAnalytics = useCallback(async () => {
    if (!menuKey) return;
    setLoading(true);
    try {
      const data = await apiFetchMenuAnalytics(menuKey);
      if (data) setSummary(data);
    } finally {
      setLoading(false);
    }
  }, [menuKey]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const dishStats = useMemo(() => {
    const rawMap = summary?.itemClicks || {};
    const catalogLookup = new Map<string, { nameAr: string; nameEn: string }>();
    for (const cat of menu.categories) {
      for (const item of cat.items) {
        catalogLookup.set(item.id, {
          nameAr: item.nameAr || item.nameEn,
          nameEn: item.nameEn || item.nameAr,
        });
      }
    }

    const list = Object.values(rawMap)
      .map((stat) => {
        const current = catalogLookup.get(stat.itemId);
        return {
          ...stat,
          nameAr: current?.nameAr || stat.nameAr || stat.nameEn,
          nameEn: current?.nameEn || stat.nameEn || stat.nameAr,
        };
      })
      .filter((s) => s.clicks > 0)
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 8);

    const maxClicks = list.reduce((m, s) => Math.max(m, s.clicks), 1);
    return { list, maxClicks };
  }, [summary, menu.categories]);

  const dailyBars = useMemo(() => {
    const daily = summary?.dailyViews || {};
    const days: Array<{ key: string; label: string; count: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        key: iso,
        label: iso.slice(5),
        count: Number(daily[iso] || 0),
      });
    }
    const maxDay = days.reduce((m, d) => Math.max(m, d.count), 1);
    return { days, maxDay };
  }, [summary]);

  const totalViews = summary?.totalViews ?? 0;
  const totalClicks = summary?.totalItemClicks ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-slate-900 shrink-0" />
          <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
            {isRtl ? 'تحليلات المنيو والأصناف الأكثر طلباً' : 'Menu & Dish Click Analytics'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => void loadAnalytics()}
          disabled={loading}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-700 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>{isRtl ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-white border border-slate-200 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Eye className="w-3.5 h-3.5 text-slate-700" />
            <span>{isRtl ? 'إجمالي مشاهدات المنيو' : 'Total Menu Views'}</span>
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
            {totalViews}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <MousePointerClick className="w-3.5 h-3.5 text-amber-600" />
            <span>{isRtl ? 'إجمالي نقرات الأصناف' : 'Total Item Clicks'}</span>
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
            {totalClicks}
          </p>
        </div>
      </div>

      {/* 7-Day Menu Views Bar Chart */}
      <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
          <span>{isRtl ? 'المشاهدات خلال آخر 7 أيام' : 'Last 7 Days Views'}</span>
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
        </div>
        <div className="grid grid-cols-7 gap-1.5 items-end h-20 pt-2" dir="ltr">
          {dailyBars.days.map((d) => {
            const pct = d.count > 0 ? Math.max(14, Math.round((d.count / dailyBars.maxDay) * 100)) : 6;
            return (
              <div key={d.key} className="flex flex-col items-center justify-end h-full gap-1">
                <span className="text-[9px] font-bold text-slate-500 tabular-nums leading-none">
                  {d.count}
                </span>
                <div className="w-full flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      d.count > 0 ? 'bg-slate-900' : 'bg-slate-200'
                    }`}
                    style={{ height: `${pct}%` }}
                    title={`${d.key}: ${d.count}`}
                  />
                </div>
                <span className="text-[9px] font-semibold text-slate-400 tabular-nums leading-none">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Performing Dishes Horizontal Bar Chart */}
      <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2.5">
        <h4 className="text-[11px] font-extrabold text-slate-800">
          {isRtl ? 'الأصناف الأكثر تفاعلاً ونقراً' : 'Top Performing Dishes'}
        </h4>

        {dishStats.list.length === 0 ? (
          <p className="text-xs text-slate-500 py-3 text-center">
            {isRtl
              ? 'لا توجد نقرات مسجلة على الأصناف بعد — ستظهر تلقائياً عند تصفح العملاء للمنيو.'
              : 'No dish clicks recorded yet. Stats appear automatically as guests browse.'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {dishStats.list.map((dish, idx) => {
              const widthPct = Math.max(
                8,
                Math.round((dish.clicks / dishStats.maxClicks) * 100)
              );
              const sharePct =
                totalClicks > 0 ? Math.round((dish.clicks / totalClicks) * 100) : 0;
              const title = isRtl
                ? dish.nameAr || dish.nameEn
                : dish.nameEn || dish.nameAr;
              return (
                <div key={dish.itemId} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-800 truncate">
                      <span className="text-slate-400 tabular-nums me-1">
                        {idx + 1}.
                      </span>
                      {title}
                    </span>
                    <span className="font-extrabold text-slate-900 tabular-nums shrink-0 text-[11px]">
                      {dish.clicks} ({sharePct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
