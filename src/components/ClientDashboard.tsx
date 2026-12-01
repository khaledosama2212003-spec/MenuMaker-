import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Lock,
  MessageCircle,
  Pencil,
  Plus,
  Power,
  QrCode,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  Language,
  MenuData,
  MenuTemplate,
  RestaurantTypeId,
  TrashedMenuItem,
} from '../types/menu';
import { getCopy } from '../utils/i18n';
import { MENU_THEMES } from '../utils/themes';
import {
  READY_TEMPLATES,
  RESTAURANT_TYPES,
  getPresetByType,
} from '../utils/restaurantPresets';
import {
  checkMenuLinkHealth,
  getSellerWhatsapp,
  getTrashDaysRemaining,
  setOwnerPassword,
  setSellerWhatsapp,
} from '../utils/shortLink';
import { LanguageSwitch } from './LanguageSwitch';
import { CustomerMenuView } from './CustomerMenuView';

interface ClientDashboardProps {
  clients: MenuData[];
  trashedMenus: TrashedMenuItem[];
  deleteSuccessMsg: string | null;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenEditor: (clientId: string) => void;
  onCreateFromType: (typeId: RestaurantTypeId) => void;
  onCreateFromTemplate: (template: MenuTemplate) => void;
  onDuplicateClient: (clientId: string) => void;
  onToggleClientActive: (clientId: string) => void;
  onDeleteClients: (clientIds: string[]) => void;
  onRestoreFromTrash: (clientId: string) => void;
  onPermanentDelete: (clientId: string) => void;
  onFixClientLink: (clientId: string) => {
    shortUrl: string;
    testUrl: string;
    repaired: boolean;
  };
  onOpenClientQr: (client: MenuData) => void;
  onLockOwner: () => void;
}

type DashboardTab = 'clients' | 'templates' | 'pricing';

export function ClientDashboard({
  clients,
  trashedMenus,
  deleteSuccessMsg,
  lang,
  onChangeLang,
  onOpenEditor,
  onCreateFromType,
  onCreateFromTemplate,
  onDuplicateClient,
  onToggleClientActive,
  onDeleteClients,
  onRestoreFromTrash,
  onPermanentDelete,
  onFixClientLink,
  onOpenClientQr,
  onLockOwner,
}: ClientDashboardProps) {
  const copy = getCopy(lang);
  const isRtl = lang === 'ar';

  const [activeTab, setActiveTab] = useState<DashboardTab>('clients');
  const [showTrashView, setShowTrashView] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[] | null>(null);

  const [showTypePicker, setShowTypePicker] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<MenuTemplate | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fixingNoticeId, setFixingNoticeId] = useState<string | null>(null);

  const [sellerWa, setSellerWa] = useState(getSellerWhatsapp);
  const [newOwnerPw, setNewOwnerPw] = useState('');
  const [pwSaved, setPwSaved] = useState(false);

  const filteredClients = clients.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.restaurantNameAr.toLowerCase().includes(q) ||
      c.restaurantNameEn.toLowerCase().includes(q) ||
      (c.shortCode || '').toLowerCase().includes(q)
    );
  });

  const allFilteredKeys = filteredClients.map((c) => c.id || c.shortCode || '');
  const isAllSelected =
    allFilteredKeys.length > 0 &&
    allFilteredKeys.every((key) => selectedIds.includes(key));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(allFilteredKeys);
    }
  };

  const toggleSelectOne = (key: string) => {
    setSelectedIds((prev) =>
      prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]
    );
  };

  const handleCopyVerifiedShort = async (client: MenuData) => {
    const clientKey = client.id || client.shortCode || '';
    const result = onFixClientLink(clientKey);
    if (result.repaired) {
      setFixingNoticeId(clientKey);
      setTimeout(() => setFixingNoticeId(null), 3000);
    }
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopiedId(clientKey);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore
    }
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteIds || pendingDeleteIds.length === 0) return;
    onDeleteClients(pendingDeleteIds);
    setSelectedIds((prev) => prev.filter((id) => !pendingDeleteIds.includes(id)));
    setPendingDeleteIds(null);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOwnerPw.trim()) return;
    setOwnerPassword(newOwnerPw.trim());
    setNewOwnerPw('');
    setPwSaved(true);
    setTimeout(() => setPwSaved(false), 2000);
  };

  const handleSellerWaChange = (val: string) => {
    setSellerWa(val);
    setSellerWhatsapp(val);
  };

  const buildPlanWhatsAppHref = (planKey: 'Basic' | 'Pro' | 'Premium') => {
    const digitsOnly = sellerWa.replace(/\D/g, '');
    let waNum = digitsOnly;
    if (waNum.startsWith('0') && waNum.length === 11) {
      waNum = `20${waNum.slice(1)}`;
    }
    const msg =
      lang === 'ar'
        ? `السلام عليكم، أريد باقة ${
            planKey === 'Basic'
              ? 'الأساسية (500 جنيه)'
              : planKey === 'Pro'
              ? 'الاحترافية (1000 جنيه)'
              : 'المميزة (2000 جنيه)'
          } لمطعمي — I want the ${planKey} Plan for my restaurant`
        : `I want the ${planKey} Plan for my restaurant`;
    return `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
  };

  const templateGroups: Array<{
    key: MenuTemplate['group'];
    label: string;
  }> = [
    { key: 'restaurants', label: copy.groupRestaurants },
    { key: 'cafes', label: copy.groupCafes },
    { key: 'fast-food', label: copy.groupFastFood },
    { key: 'sweets', label: copy.groupSweets },
  ];

  const pricingPlans = [
    {
      key: 'Basic' as const,
      nameAr: 'أساسي',
      nameEn: 'Basic',
      price: '500',
      featuresAr: ['منيو واحد', 'حتى 20 صنف', 'لغة واحدة'],
      featuresEn: ['1 Menu', '20 Items', '1 Language'],
      featured: false,
    },
    {
      key: 'Pro' as const,
      nameAr: 'احترافي',
      nameEn: 'Pro',
      price: '1000',
      featuresAr: [
        'منيو واحد',
        'أصناف غير محدودة',
        'لغتين (عربي + إنجليزي)',
        'رمز QR للطباعة',
        'اختيار ألوان المنيو',
      ],
      featuresEn: [
        '1 Menu',
        'Unlimited Items',
        '2 Languages (AR + EN)',
        'QR Code',
        'Color Choice',
      ],
      featured: true,
    },
    {
      key: 'Premium' as const,
      nameAr: 'مميز',
      nameEn: 'Premium',
      price: '2000',
      featuresAr: [
        '3 منيوهات',
        'أصناف غير محدودة',
        'لغتين (عربي + إنجليزي)',
        'رمز QR للطباعة',
        'تحسين الصور تلقائياً',
        'دعم فني أولوية قصوى',
      ],
      featuresEn: [
        '3 Menus',
        'Unlimited Items',
        '2 Languages (AR + EN)',
        'QR Code',
        'Auto Image Fix',
        'Priority Support',
      ],
      featured: false,
    },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-slate-100 flex flex-col ${
        isRtl ? 'font-ar' : 'font-en'
      }`}
    >
      {/* Top 3-Zone Navigation Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <span className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          {copy.appName}
        </span>

        <nav className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('clients')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'clients'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {copy.navClients}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'templates'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {copy.navTemplates}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pricing')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'pricing'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {copy.navPricing}
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <LanguageSwitch lang={lang} onChange={onChangeLang} />
          <button
            type="button"
            onClick={onLockOwner}
            title={copy.lockSessionBtn}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{copy.lockSessionBtn}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* TAB 1: MULTI-CLIENT DASHBOARD + TRASH */}
        {activeTab === 'clients' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {copy.dashboardTitle}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {copy.dashboardSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowTrashView((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    showTrashView
                      ? 'bg-red-600 border-red-600 text-white'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>
                    {copy.trashTabLabel} ({trashedMenus.length})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowTypePicker(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>{copy.createNewClientBtn}</span>
                </button>
              </div>
            </div>

            {deleteSuccessMsg && (
              <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-extrabold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{deleteSuccessMsg}</span>
              </div>
            )}

            {showTrashView ? (
              /* 7-DAY TRASH PANEL */
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-red-600" />
                    <span>{copy.trashTabLabel}</span>
                  </h2>
                </div>

                {trashedMenus.length === 0 ? (
                  <div className="p-10 text-center text-sm font-semibold text-slate-500">
                    {copy.trashEmptyMsg}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {trashedMenus.map((entry) => {
                      const m = entry.menu;
                      const key = m.id || m.shortCode || '';
                      const daysLeft = getTrashDaysRemaining(entry.deletedAt);
                      return (
                        <div
                          key={key}
                          className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70"
                        >
                          <div className="min-w-0">
                            <p className="font-extrabold text-slate-900 text-sm">
                              {isRtl ? m.restaurantNameAr : m.restaurantNameEn}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                              /#/m/{m.shortCode} · {daysLeft} {copy.daysLeftSuffix}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onRestoreFromTrash(key)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                              <span>{copy.restoreBtn}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onPermanentDelete(key)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{copy.deleteForeverBtn}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Search + Select All + Bulk Delete Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[240px] max-w-md">
                    <Search
                      className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${
                        isRtl ? 'right-3.5' : 'left-3.5'
                      }`}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={copy.searchPlaceholder}
                      className={`w-full h-11 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                        isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                      />
                      <span>{copy.selectAllLabel}</span>
                    </label>

                    {selectedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteIds(selectedIds)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {copy.deleteSelectedBtn} ({selectedIds.length})
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Clients Table */}
                <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-start border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                          <th className="py-3.5 px-3 w-10 text-center">
                            <input
                              type="checkbox"
                              checked={isAllSelected}
                              onChange={toggleSelectAll}
                              aria-label={copy.selectAllLabel}
                              className="w-4 h-4 accent-slate-900 cursor-pointer"
                            />
                          </th>
                          <th className="py-3.5 px-4 text-start">{copy.colRestaurant}</th>
                          <th className="py-3.5 px-4 text-start">{copy.colType}</th>
                          <th className="py-3.5 px-4 text-start">{copy.colLink}</th>
                          <th className="py-3.5 px-4 text-start">{copy.colDate}</th>
                          <th className="py-3.5 px-4 text-start">{copy.colStatus}</th>
                          <th className="py-3.5 px-4 text-end">{copy.colActions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {filteredClients.map((client) => {
                          const code = client.shortCode || 'menu';
                          const health = checkMenuLinkHealth(client, clients);
                          const preset = getPresetByType(
                            client.restaurantType || 'restaurant'
                          );
                          const isActive = client.isActive !== false;
                          const clientKey = client.id || code;
                          const isChecked = selectedIds.includes(clientKey);

                          return (
                            <tr
                              key={clientKey}
                              className="hover:bg-slate-50/80 transition-colors"
                            >
                              <td className="py-3.5 px-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleSelectOne(clientKey)}
                                  className="w-4 h-4 accent-slate-900 cursor-pointer"
                                />
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  {client.logo ? (
                                    <img
                                      src={client.logo}
                                      alt={client.restaurantNameEn}
                                      className="w-10 h-10 rounded-xl object-contain border border-slate-200 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center shrink-0">
                                      {(isRtl
                                        ? client.restaurantNameAr || client.restaurantNameEn
                                        : client.restaurantNameEn || client.restaurantNameAr
                                      ).slice(0, 1)}
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="font-bold text-slate-900 truncate max-w-[190px]">
                                      {isRtl
                                        ? client.restaurantNameAr || client.restaurantNameEn
                                        : client.restaurantNameEn || client.restaurantNameAr}
                                    </div>
                                    <div className="text-xs text-slate-500 tabular-nums">
                                      {client.phone}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 text-xs font-semibold text-slate-700 whitespace-nowrap">
                                {isRtl ? preset.labelAr : preset.labelEn}
                              </td>

                              {/* Link Health Check Column */}
                              <td className="py-3.5 px-4">
                                <div className="space-y-1">
                                  <div
                                    dir="ltr"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800"
                                  >
                                    <span
                                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                        health.healthy ? 'bg-emerald-500' : 'bg-red-500'
                                      }`}
                                    />
                                    <span className="truncate max-w-[175px]">
                                      {health.shortUrl.replace(/^https?:\/\//, '')}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyVerifiedShort(client)}
                                      title={copy.copyCorrectLinkBtn}
                                      className="p-1 rounded-md hover:bg-slate-200 text-slate-600 cursor-pointer"
                                    >
                                      {copiedId === clientKey ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <a
                                      href={health.testUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => {
                                        const fixed = onFixClientLink(clientKey);
                                        e.currentTarget.href = fixed.testUrl;
                                      }}
                                      title={copy.testMenuLinkBtn}
                                      className="p-1 rounded-md hover:bg-slate-200 text-slate-600"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`text-[11px] font-bold ${
                                        health.healthy
                                          ? 'text-emerald-700'
                                          : 'text-red-600'
                                      }`}
                                    >
                                      {health.healthy
                                        ? copy.linkWorksLabel
                                        : copy.linkBrokenLabel}
                                    </span>

                                    {!health.healthy && (
                                      <button
                                        type="button"
                                        onClick={() => onFixClientLink(clientKey)}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer"
                                      >
                                        <Wrench className="w-3 h-3" />
                                        <span>{copy.fixLinkBtn}</span>
                                      </button>
                                    )}

                                    {fixingNoticeId === clientKey && (
                                      <span className="text-[10px] font-bold text-red-600">
                                        {copy.linkBrokenFixingMsg}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                                {client.createdAt || '2026-12-01'}
                              </td>

                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span
                                  className={`text-xs font-extrabold ${
                                    isActive ? 'text-emerald-700' : 'text-red-600'
                                  }`}
                                >
                                  {isActive ? copy.statusActive : copy.statusExpired}
                                </span>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => onOpenEditor(clientKey)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    <Pencil className="w-3 h-3 shrink-0" />
                                    <span>{copy.openEditorBtn}</span>
                                  </button>

                                  {client.showQrCode === true && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenClientQr(client)}
                                      title={copy.qrModalTitle}
                                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                                    >
                                      <QrCode className="w-4 h-4" />
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => onDuplicateClient(clientKey)}
                                    title={copy.duplicateBtn}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    <Copy className="w-3 h-3 shrink-0" />
                                    <span>{copy.duplicateBtn}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onToggleClientActive(clientKey)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap ${
                                      isActive
                                        ? 'border-amber-200 text-amber-800 hover:bg-amber-50'
                                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                    }`}
                                  >
                                    <Power className="w-3 h-3 shrink-0" />
                                    <span>
                                      {isActive ? copy.deactivateBtn : copy.activateBtn}
                                    </span>
                                  </button>

                                  {/* FEATURE 1: RED Delete Menu Button */}
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteIds([clientKey])}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    <Trash2 className="w-3 h-3 shrink-0" />
                                    <span>{copy.deleteMenuBtn}</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* Owner Password Update Card */}
            <form
              onSubmit={handleSavePassword}
              className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-slate-600 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-slate-800">
                  {copy.changePasswordLabel}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  dir="ltr"
                  value={newOwnerPw}
                  onChange={(e) => setNewOwnerPw(e.target.value)}
                  placeholder={copy.ownerPasswordPlaceholder}
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  {pwSaved ? copy.passwordSaved : copy.savePasswordBtn}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: 12 READY TEMPLATES */}
        {activeTab === 'templates' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {copy.templatesTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{copy.templatesSubtitle}</p>
            </div>

            {templateGroups.map((grp) => {
              const items = READY_TEMPLATES.filter((t) => t.group === grp.key);
              return (
                <section key={grp.key} className="space-y-4">
                  <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-200 pb-2">
                    {grp.label}
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {items.map((tpl) => {
                      const tTheme = MENU_THEMES[tpl.theme];
                      return (
                        <div
                          key={tpl.id}
                          className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between shadow-xs"
                        >
                          <div>
                            <div
                              className="p-5 border-b"
                              style={{
                                backgroundColor: tTheme.canvasBg,
                                borderColor: tTheme.borderColor,
                              }}
                            >
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span
                                  className="w-7 h-7 rounded-lg border border-black/15 flex items-center justify-center"
                                  style={{ backgroundColor: tTheme.swatchPrimary }}
                                >
                                  <span
                                    className="w-3.5 h-3.5 rounded-full"
                                    style={{ backgroundColor: tTheme.swatchSecondary }}
                                  />
                                </span>
                                <span
                                  className="text-xs font-bold"
                                  style={{ color: tTheme.accentBg }}
                                >
                                  {tpl.categories.length}{' '}
                                  {isRtl ? 'أقسام جاهزة' : 'Categories'}
                                </span>
                              </div>

                              <h3
                                className="text-lg font-extrabold"
                                style={{ color: tTheme.textPrimary }}
                              >
                                {isRtl ? tpl.nameAr : tpl.nameEn}
                              </h3>
                              <p
                                className="mt-1 text-xs leading-relaxed"
                                style={{ color: tTheme.textSecondary }}
                              >
                                {isRtl ? tpl.subtitleAr : tpl.subtitleEn}
                              </p>
                            </div>

                            <div className="p-4 text-xs text-slate-600 space-y-1">
                              {tpl.categories.map((cat) => (
                                <div
                                  key={cat.id}
                                  className="flex items-center justify-between"
                                >
                                  <span className="font-semibold text-slate-800">
                                    {isRtl ? cat.nameAr : cat.nameEn}
                                  </span>
                                  <span className="tabular-nums text-slate-400">
                                    {cat.items.length} {copy.dishesCount}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="p-4 pt-0 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewTemplate(tpl)}
                              className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span>{copy.previewTemplateBtn}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onCreateFromTemplate(tpl)}
                              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <Sparkles className="w-3.5 h-3.5 shrink-0" />
                              <span>{copy.useTemplateBtn}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* TAB 3: PRICING PLANS INSIDE THE TOOL */}
        {activeTab === 'pricing' && (
          <div className="space-y-7">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {copy.pricingTitle}
                </h1>
                <p className="mt-1 text-sm text-slate-600">{copy.pricingSubtitle}</p>
              </div>

              <div className="w-full md:w-72">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {copy.sellerWhatsappLabel}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={sellerWa}
                  onChange={(e) => handleSellerWaChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pricingPlans.map((plan) => (
                <div
                  key={plan.key}
                  className={`rounded-2xl p-6 flex flex-col justify-between border transition-shadow ${
                    plan.featured
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xl'
                      : 'bg-white text-slate-900 border-slate-200 shadow-xs'
                  }`}
                >
                  <div>
                    <h2 className="text-xl font-extrabold">
                      {isRtl ? plan.nameAr : plan.nameEn}
                    </h2>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-4xl font-extrabold tabular-nums">
                        {plan.price}
                      </span>
                      <span
                        className={`text-sm font-bold ${
                          plan.featured ? 'text-amber-400' : 'text-slate-500'
                        }`}
                      >
                        {copy.currency}
                      </span>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-sm">
                      {(isRtl ? plan.featuresAr : plan.featuresEn).map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <Check
                            className={`w-4 h-4 shrink-0 ${
                              plan.featured ? 'text-amber-400' : 'text-emerald-600'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={buildPlanWhatsAppHref(plan.key)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-8 w-full py-3.5 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                      plan.featured
                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{copy.orderPlanWhatsapp}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* FEATURE 1: Delete Confirmation Popup */}
      {pendingDeleteIds && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={() => setPendingDeleteIds(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 text-red-600">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {pendingDeleteIds.length > 1
                  ? copy.deleteBulkConfirmTitle
                  : copy.deleteConfirmTitle}
              </h2>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteIds(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold cursor-pointer"
              >
                {copy.yesDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Restaurant Type Selector (12 Types) for New Client */}
      {showTypePicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={() => setShowTypePicker(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {copy.newClientModalTitle}
                </h2>
                <p className="text-xs text-slate-500">{copy.chooseTypeStep}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowTypePicker(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
              {RESTAURANT_TYPES.map((rt) => {
                const rtTheme = MENU_THEMES[rt.defaultTheme];
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => {
                      setShowTypePicker(false);
                      onCreateFromType(rt.id);
                    }}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-900 hover:bg-slate-50 text-start transition-all cursor-pointer flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="w-6 h-6 rounded-lg border border-black/15 flex items-center justify-center"
                        style={{ backgroundColor: rtTheme.swatchPrimary }}
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: rtTheme.swatchSecondary }}
                        />
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {rt.categories.length} {isRtl ? 'أقسام' : 'cats'}
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-slate-900">
                      {isRtl ? rt.labelAr : rt.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Preview Template before choosing */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] rounded-2xl bg-white overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                {isRtl ? previewTemplate.nameAr : previewTemplate.nameEn}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const tpl = previewTemplate;
                    setPreviewTemplate(null);
                    onCreateFromTemplate(tpl);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  {copy.useTemplateBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <CustomerMenuView
                menu={{
                  restaurantNameAr: previewTemplate.nameAr,
                  restaurantNameEn: previewTemplate.nameEn,
                  phone: '01012345678',
                  logo: '',
                  theme: previewTemplate.theme,
                  menuLanguageMode: 'both',
                  allowCustomerColorChoice: false,
                  showQrCode: false,
                  categories: previewTemplate.categories,
                }}
                lang={lang}
                onChangeLang={onChangeLang}
                shortCode={`preview-${previewTemplate.id}`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
