import { useCallback, useEffect, useMemo, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import {
  Language,
  MenuData,
  MenuTemplate,
  RestaurantTypeId,
  TrashedMenuItem,
} from './types/menu';
import { DEFAULT_MENU } from './data/defaultMenu';
import { getCopy } from './utils/i18n';
import { getPresetByType } from './utils/restaurantPresets';
import {
  buildLocalTestMenuLink,
  buildShortMenuLink,
  checkMenuLinkHealth,
  clearDraftAutosave,
  extractShortCodeFromLocation,
  isOwnerSessionUnlocked,
  isShortCodeDeleted,
  loadClientMenus,
  loadDraftAutosave,
  loadMenuFromRegistry,
  loadTrashMenus,
  markCodesDeleted,
  purgeLiveMenuData,
  repairMenuLink,
  saveClientMenus,
  saveDraftAutosave,
  saveMenuToRegistry,
  saveTrashMenus,
  setOwnerSessionUnlocked,
  slugifyClientCode,
  unmarkCodeDeleted,
} from './utils/shortLink';
import { ControlPanel } from './components/ControlPanel';
import { MenuPreview } from './components/MenuPreview';
import { QrModal } from './components/QrModal';
import { DesignImagesModal } from './components/DesignImagesModal';
import { CustomerMenuView } from './components/CustomerMenuView';
import { OwnerAuthGate } from './components/OwnerAuthGate';
import { ClientDashboard } from './components/ClientDashboard';

const LANG_STORAGE_KEY = 'menu_maker_lang_v1';

function getInitialLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'ar';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [customerShortCode, setCustomerShortCode] = useState<string | null>(
    extractShortCodeFromLocation
  );

  const [ownerUnlocked, setOwnerUnlocked] = useState<boolean>(isOwnerSessionUnlocked);
  const [clients, setClients] = useState<MenuData[]>(() => loadClientMenus(DEFAULT_MENU));
  const [trashedMenus, setTrashedMenus] = useState<TrashedMenuItem[]>(() =>
    loadTrashMenus()
  );
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState<string | null>(null);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);

  // Separate draftMenu from published clients (only updated on Confirm Edits)
  const [draftMenu, setDraftMenu] = useState<MenuData | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [justSavedSuccess, setJustSavedSuccess] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showLeaveWarning, setShowLeaveWarning] = useState(false);

  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor');
  const [qrTargetMenu, setQrTargetMenu] = useState<MenuData | null>(null);
  const [designModalOpen, setDesignModalOpen] = useState(false);

  const copy = getCopy(lang);

  // Listen to hash changes so #/m/abc123 works seamlessly
  useEffect(() => {
    const handleHashChange = () => {
      setCustomerShortCode(extractShortCodeFromLocation());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sync HTML lang/dir attributes and persist language choice
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  // Persist published client menus & trash lists
  useEffect(() => {
    if (customerShortCode) return;
    saveClientMenus(clients);
  }, [clients, customerShortCode]);

  useEffect(() => {
    if (customerShortCode) return;
    saveTrashMenus(trashedMenus);
  }, [trashedMenus, customerShortCode]);

  // Auto-save work-in-progress draft every 10 seconds
  useEffect(() => {
    if (!activeClientId || !draftMenu || !hasUnsavedChanges) return;
    const timer = window.setInterval(() => {
      saveDraftAutosave(activeClientId, draftMenu);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [activeClientId, draftMenu, hasUnsavedChanges]);

  // Warn owner if closing tab with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges && activeClientId) {
        e.preventDefault();
        e.returnValue = copy.unsavedModalTitle;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, activeClientId, copy.unsavedModalTitle]);

  const openClientInEditor = useCallback(
    (clientKey: string, listOverride?: MenuData[]) => {
      const sourceList = listOverride || clients;
      const found = sourceList.find((c) => (c.id || c.shortCode) === clientKey);
      if (!found) return;
      const autosaved = loadDraftAutosave(clientKey);
      setActiveClientId(clientKey);
      setDraftMenu(autosaved || found);
      setHasUnsavedChanges(!!autosaved);
      setValidationError(null);
      setJustSavedSuccess(false);
    },
    [clients]
  );

  // Confirm Edits: validates Main Phone + WhatsApp, saves to localStorage & registry, refreshes live link
  const handleConfirmEdits = useCallback((): MenuData | null => {
    if (!draftMenu || !activeClientId) return null;

    if (!draftMenu.phone.trim()) {
      setValidationError(copy.mainPhoneRequiredError);
      return null;
    }
    if (!(draftMenu.whatsappPhone || '').trim()) {
      setValidationError(copy.whatsappRequiredError);
      return null;
    }

    setValidationError(null);
    const existingOtherCodes = clients
      .filter((c) => (c.id || c.shortCode) !== activeClientId)
      .map((c) => c.shortCode || '');

    const langMode = draftMenu.menuLanguageMode || 'both';
    const seedName =
      draftMenu.restaurantNameEn.trim() ||
      (langMode === 'ar' ? 'menu' : draftMenu.restaurantNameAr.trim() || 'menu');

    let finalCode = (draftMenu.shortCode || '').trim();
    if (!finalCode || isShortCodeDeleted(finalCode)) {
      finalCode = slugifyClientCode(seedName, existingOtherCodes);
    }

    const publishedRecord: MenuData = {
      ...draftMenu,
      shortCode: finalCode,
      keepOriginalLogo: draftMenu.keepOriginalLogo !== false,
      allowCustomerColorChoice: draftMenu.allowCustomerColorChoice === true,
      showQrCode: draftMenu.showQrCode === true,
      menuLanguageMode: langMode,
    };

    unmarkCodeDeleted(finalCode);
    setClients((prev) =>
      prev.map((c) =>
        (c.id || c.shortCode) === activeClientId ? publishedRecord : c
      )
    );
    saveMenuToRegistry(finalCode, publishedRecord);
    clearDraftAutosave(activeClientId);
    setDraftMenu(publishedRecord);
    setHasUnsavedChanges(false);
    setJustSavedSuccess(true);
    window.setTimeout(() => setJustSavedSuccess(false), 3200);
    return publishedRecord;
  }, [
    draftMenu,
    activeClientId,
    clients,
    copy.mainPhoneRequiredError,
    copy.whatsappRequiredError,
  ]);

  // FEATURE 4: Verify & Repair link for currently edited menu
  const handleVerifyAndRepairDraftLink = useCallback((): {
    shortUrl: string;
    testUrl: string;
    repaired: boolean;
  } => {
    const target = draftMenu || clients[0] || DEFAULT_MENU;
    const result = repairMenuLink(target, clients);
    if (result.wasRepaired && draftMenu) {
      setDraftMenu(result.repairedMenu);
      setClients((prev) =>
        prev.map((c) =>
          (c.id || c.shortCode) === activeClientId
            ? { ...c, shortCode: result.repairedMenu.shortCode }
            : c
        )
      );
    }
    return {
      shortUrl: result.shortUrl,
      testUrl: result.testUrl,
      repaired: result.wasRepaired,
    };
  }, [draftMenu, clients, activeClientId]);

  // FEATURE 4: Repair a client menu link directly from Dashboard
  const handleRepairClientLink = useCallback(
    (clientKey: string) => {
      const target = clients.find((c) => (c.id || c.shortCode) === clientKey);
      if (!target) {
        return {
          shortUrl: buildShortMenuLink('menu'),
          testUrl: buildLocalTestMenuLink('menu'),
          repaired: false,
        };
      }
      const result = repairMenuLink(target, clients);
      if (result.wasRepaired) {
        setClients((prev) =>
          prev.map((c) =>
            (c.id || c.shortCode) === clientKey ? result.repairedMenu : c
          )
        );
      }
      return {
        shortUrl: result.shortUrl,
        testUrl: result.testUrl,
        repaired: result.wasRepaired,
      };
    },
    [clients]
  );

  // FEATURE 1: Delete Menu(s) completely from active links/QR/photos & move backup to 7-day Trash
  const handleDeleteClients = useCallback(
    (clientKeys: string[]) => {
      if (clientKeys.length === 0) return;
      const toDelete = clients.filter((c) =>
        clientKeys.includes(c.id || c.shortCode || '')
      );
      if (toDelete.length === 0) return;

      const deletedCodes: string[] = [];
      const newTrashEntries: TrashedMenuItem[] = toDelete.map((m) => {
        if (m.shortCode) deletedCodes.push(m.shortCode);
        purgeLiveMenuData(m);
        return { menu: m, deletedAt: Date.now() };
      });

      markCodesDeleted(deletedCodes);
      setClients((prev) =>
        prev.filter((c) => !clientKeys.includes(c.id || c.shortCode || ''))
      );
      setTrashedMenus((prev) => [...newTrashEntries, ...prev]);

      if (activeClientId && clientKeys.includes(activeClientId)) {
        setActiveClientId(null);
        setDraftMenu(null);
        setHasUnsavedChanges(false);
      }

      setDeleteSuccessMsg(copy.menuDeletedSuccess);
      window.setTimeout(() => setDeleteSuccessMsg(null), 3200);
    },
    [clients, activeClientId, copy.menuDeletedSuccess]
  );

  const handleRestoreFromTrash = useCallback(
    (clientKey: string) => {
      const found = trashedMenus.find(
        (t) => (t.menu.id || t.menu.shortCode || '') === clientKey
      );
      if (!found) return;
      const restored = found.menu;
      const existingCodes = clients.map((c) => c.shortCode || '');
      let restoredCode = restored.shortCode || '';
      if (!restoredCode || existingCodes.includes(restoredCode)) {
        restoredCode = slugifyClientCode(
          restored.restaurantNameEn || 'menu',
          existingCodes
        );
      }
      const nextMenu: MenuData = { ...restored, shortCode: restoredCode };
      unmarkCodeDeleted(restoredCode);
      saveMenuToRegistry(restoredCode, nextMenu);

      setClients((prev) => [nextMenu, ...prev]);
      setTrashedMenus((prev) =>
        prev.filter((t) => (t.menu.id || t.menu.shortCode || '') !== clientKey)
      );
    },
    [trashedMenus, clients]
  );

  const handlePermanentDelete = useCallback((clientKey: string) => {
    setTrashedMenus((prev) =>
      prev.filter((t) => (t.menu.id || t.menu.shortCode || '') !== clientKey)
    );
  }, []);

  // STRICT CUSTOMER VIEW MODE: triggered on #/m/code (or ?m=code / /m/code)
  const customerMenu = useMemo(() => {
    if (!customerShortCode) return null;
    if (isShortCodeDeleted(customerShortCode)) return null;
    const fromRegistry = loadMenuFromRegistry(customerShortCode);
    if (fromRegistry) return fromRegistry;
    const matched = clients.find((c) => c.shortCode === customerShortCode);
    return matched || null;
  }, [customerShortCode, clients]);

  if (customerShortCode) {
    if (!customerMenu || customerMenu.isActive === false) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50 text-slate-900 font-ar"
        >
          <UtensilsCrossed className="w-12 h-12 text-slate-400 mb-4" />
          <h1 className="text-2xl font-extrabold mb-2">المنيو ده مش متاح</h1>
          <p className="text-sm font-semibold text-slate-500 font-en">
            This menu is not available
          </p>
        </div>
      );
    }

    return (
      <CustomerMenuView
        menu={customerMenu}
        lang={lang}
        onChangeLang={setLang}
        shortCode={customerShortCode}
      />
    );
  }

  // OWNER PASSWORD GATE
  if (!ownerUnlocked) {
    return (
      <OwnerAuthGate
        lang={lang}
        onChangeLang={setLang}
        onUnlocked={() => setOwnerUnlocked(true)}
      />
    );
  }

  const updateDraftMenu = (updater: (prev: MenuData) => MenuData) => {
    setDraftMenu((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setHasUnsavedChanges(true);
    setValidationError(null);
  };

  const handleCreateFromType = (typeId: RestaurantTypeId) => {
    const preset = getPresetByType(typeId);
    const existingCodes = clients.map((c) => c.shortCode || '');
    const code = slugifyClientCode(preset.defaultNameEn, existingCodes);
    const newClient: MenuData = {
      id: `client-${Date.now()}`,
      shortCode: code,
      restaurantType: typeId,
      restaurantNameAr: preset.defaultNameAr,
      restaurantNameEn: preset.defaultNameEn,
      menuLanguageMode: 'both',
      phone: '01012345678',
      whatsappPhone: '01012345678',
      logo: '',
      keepOriginalLogo: true,
      theme: preset.defaultTheme,
      allowCustomerColorChoice: false,
      showQrCode: false,
      categories: preset.categories.map((cat) => ({
        ...cat,
        items: cat.items.map((it) => ({ ...it })),
      })),
      createdAt: new Date().toISOString().slice(0, 10),
      isActive: true,
    };
    const nextList = [newClient, ...clients];
    setClients(nextList);
    openClientInEditor(newClient.id!, nextList);
  };

  const handleCreateFromTemplate = (template: MenuTemplate) => {
    const existingCodes = clients.map((c) => c.shortCode || '');
    const code = slugifyClientCode(template.nameEn, existingCodes);
    const newClient: MenuData = {
      id: `client-${Date.now()}`,
      shortCode: code,
      restaurantType: template.restaurantType,
      restaurantNameAr: template.nameAr,
      restaurantNameEn: template.nameEn,
      menuLanguageMode: 'both',
      phone: '01012345678',
      whatsappPhone: '01012345678',
      logo: '',
      keepOriginalLogo: true,
      theme: template.theme,
      allowCustomerColorChoice: false,
      showQrCode: false,
      categories: template.categories.map((cat) => ({
        ...cat,
        items: cat.items.map((it) => ({ ...it })),
      })),
      createdAt: new Date().toISOString().slice(0, 10),
      isActive: true,
    };
    const nextList = [newClient, ...clients];
    setClients(nextList);
    openClientInEditor(newClient.id!, nextList);
  };

  const handleDuplicateClient = (clientKey: string) => {
    const source = clients.find((c) => (c.id || c.shortCode) === clientKey);
    if (!source) return;
    const existingCodes = clients.map((c) => c.shortCode || '');
    const code = slugifyClientCode(source.restaurantNameEn, existingCodes);
    const copyMenu: MenuData = {
      ...source,
      id: `client-${Date.now()}`,
      shortCode: code,
      restaurantNameAr: `${source.restaurantNameAr} (نسخة)`,
      restaurantNameEn: `${source.restaurantNameEn} Copy`,
      createdAt: new Date().toISOString().slice(0, 10),
      isActive: true,
      categories: source.categories.map((cat) => ({
        ...cat,
        items: cat.items.map((it) => ({ ...it })),
      })),
    };
    setClients((prev) => [copyMenu, ...prev]);
  };

  const handleToggleClientActive = (clientKey: string) => {
    setClients((prev) =>
      prev.map((c) =>
        (c.id || c.shortCode) === clientKey
          ? { ...c, isActive: c.isActive === false }
          : c
      )
    );
  };

  const handleLockOwner = () => {
    setOwnerSessionUnlocked(false);
    setOwnerUnlocked(false);
  };

  const handleAttemptBackToDashboard = () => {
    if (hasUnsavedChanges) {
      setShowLeaveWarning(true);
    } else {
      setActiveClientId(null);
      setDraftMenu(null);
    }
  };

  // Multi-Client Seller Dashboard View
  if (!activeClientId || !draftMenu) {
    return (
      <>
        <ClientDashboard
          clients={clients}
          trashedMenus={trashedMenus}
          deleteSuccessMsg={deleteSuccessMsg}
          lang={lang}
          onChangeLang={setLang}
          onOpenEditor={(clientKey) => openClientInEditor(clientKey)}
          onCreateFromType={handleCreateFromType}
          onCreateFromTemplate={handleCreateFromTemplate}
          onDuplicateClient={handleDuplicateClient}
          onToggleClientActive={handleToggleClientActive}
          onDeleteClients={handleDeleteClients}
          onRestoreFromTrash={handleRestoreFromTrash}
          onPermanentDelete={handlePermanentDelete}
          onFixClientLink={handleRepairClientLink}
          onOpenClientQr={(client) => {
            if (client.showQrCode === true) setQrTargetMenu(client);
          }}
          onLockOwner={handleLockOwner}
        />

        {qrTargetMenu && qrTargetMenu.showQrCode === true && (
          <QrModal
            isOpen={!!qrTargetMenu}
            onClose={() => setQrTargetMenu(null)}
            shortLinkUrl={buildShortMenuLink(
              qrTargetMenu.shortCode || 'menu',
              qrTargetMenu.customDomain
            )}
            testTabUrl={buildLocalTestMenuLink(qrTargetMenu.shortCode || 'menu')}
            menu={qrTargetMenu}
            lang={lang}
          />
        )}
      </>
    );
  }

  // Client Studio Editor + Live Preview
  const activeCode = draftMenu.shortCode || 'menu';
  const shortLinkUrl = buildShortMenuLink(activeCode, draftMenu.customDomain);
  const testLinkUrl = buildLocalTestMenuLink(activeCode);
  const draftHealth = checkMenuLinkHealth(draftMenu, clients);

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col lg:flex-row bg-slate-100 ${
        lang === 'ar' ? 'font-ar' : 'font-en'
      }`}
    >
      {/* Mobile Switcher */}
      <div className="no-print lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="font-extrabold text-base text-slate-900 truncate">
          {copy.appName}
        </span>
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setMobileTab('editor')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              mobileTab === 'editor'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            {copy.tabEditor}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              mobileTab === 'preview'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            {copy.tabPreview}
          </button>
        </div>
      </div>

      {/* PART 1 - CONTROL PANEL */}
      <div className={mobileTab === 'editor' ? 'block' : 'hidden lg:block'}>
        <ControlPanel
          menu={draftMenu}
          lang={lang}
          shortLinkUrl={shortLinkUrl}
          testLinkUrl={testLinkUrl}
          isLinkHealthy={draftHealth.healthy}
          hasUnsavedChanges={hasUnsavedChanges}
          justSavedSuccess={justSavedSuccess}
          validationError={validationError}
          onChangeLang={setLang}
          onChangeMenu={updateDraftMenu}
          onConfirmEdits={handleConfirmEdits}
          onVerifyAndRepairLink={handleVerifyAndRepairDraftLink}
          onBackToDashboard={handleAttemptBackToDashboard}
          onOpenDesignImages={() => setDesignModalOpen(true)}
          onGenerateQr={() => {
            if (draftMenu.showQrCode !== true) return;
            const published = handleConfirmEdits();
            if (published) setQrTargetMenu(published);
          }}
        />
      </div>

      {/* PART 2 - LIVE MENU PREVIEW */}
      <div className={mobileTab === 'preview' ? 'flex-1 flex' : 'hidden lg:flex lg:flex-1'}>
        <MenuPreview
          menu={draftMenu}
          lang={lang}
          shortLinkUrl={shortLinkUrl}
          testLinkUrl={testLinkUrl}
          onChangeLang={setLang}
          onOpenDesignImages={() => setDesignModalOpen(true)}
          onVerifyAndRepairLink={handleVerifyAndRepairDraftLink}
        />
      </div>

      {/* Unsaved Changes Warning Modal */}
      {showLeaveWarning && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setShowLeaveWarning(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-extrabold text-slate-900">
              {copy.unsavedModalTitle}
            </h2>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  clearDraftAutosave(activeClientId);
                  setHasUnsavedChanges(false);
                  setShowLeaveWarning(false);
                  setActiveClientId(null);
                  setDraftMenu(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
              >
                {copy.discardAndLeaveBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  const published = handleConfirmEdits();
                  if (published) {
                    setShowLeaveWarning(false);
                    setActiveClientId(null);
                    setDraftMenu(null);
                  } else {
                    setShowLeaveWarning(false);
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold cursor-pointer"
              >
                {copy.saveAndLeaveBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional QR Code Modal (only opens if showQrCode is ON) */}
      {qrTargetMenu && qrTargetMenu.showQrCode === true && (
        <QrModal
          isOpen={!!qrTargetMenu}
          onClose={() => setQrTargetMenu(null)}
          shortLinkUrl={buildShortMenuLink(
            qrTargetMenu.shortCode || 'menu',
            qrTargetMenu.customDomain
          )}
          testTabUrl={buildLocalTestMenuLink(qrTargetMenu.shortCode || 'menu')}
          menu={qrTargetMenu}
          lang={lang}
        />
      )}

      {/* Design Menu as Images Modal */}
      <DesignImagesModal
        isOpen={designModalOpen}
        onClose={() => setDesignModalOpen(false)}
        menu={draftMenu}
        lang={lang}
      />
    </div>
  );
}
