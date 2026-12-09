"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  GridOSState,
  INITIAL_STATE,
  Lead,
  LeadStage,
  ReelItem,
  ReelStatus,
  STORAGE_KEY,
  SavedQuote,
} from "@/lib/grid-data";
import {
  getSupabase,
  isCloudConfigured,
  pullState,
  pushState,
  sendMagicLink,
  signOut,
} from "@/lib/cloud";
import { OverviewSection } from "@/components/OverviewSection";
import { CrmSection } from "@/components/CrmSection";
import { QuoteSection } from "@/components/QuoteSection";
import { ContentSection } from "@/components/ContentSection";
import { BrandSection } from "@/components/BrandSection";
import {
  LayoutDashboard,
  Users,
  FileText,
  Clapperboard,
  Palette,
  Download,
  Upload,
  CheckCircle2,
  Cloud,
  CloudOff,
  X,
  LogOut,
} from "lucide-react";

type TabKey = "overview" | "crm" | "quotes" | "content" | "brand";
type SyncStatus = "local" | "signed-out" | "syncing" | "synced" | "error";

const VALID_TABS: TabKey[] = ["overview", "crm", "quotes", "content", "brand"];
const DEMO_LEAD_IDS = new Set(["lead-1", "lead-2", "lead-3", "lead-4"]);

const NAV_ITEMS: {
  key: TabKey;
  label: string;
  mobileLabel: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}[] = [
  {
    key: "overview",
    label: "Resumen",
    mobileLabel: "Resumen",
    subtitle: "Tu ritmo de la semana y lo que toca mover hoy",
    icon: LayoutDashboard,
  },
  {
    key: "crm",
    label: "Prospectos",
    mobileLabel: "Prospectos",
    subtitle: "Embudo comercial y mensajes de WhatsApp",
    icon: Users,
  },
  {
    key: "quotes",
    label: "Cotizador",
    mobileLabel: "Cotizar",
    subtitle: "Propuestas formales en PDF con tu marca",
    icon: FileText,
  },
  {
    key: "content",
    label: "Contenido",
    mobileLabel: "Reels",
    subtitle: "Guiones, Bio y Destacadas de @gridmx_",
    icon: Clapperboard,
  },
  {
    key: "brand",
    label: "Marca",
    mobileLabel: "Marca",
    subtitle: "Logos oficiales, manual y paleta",
    icon: Palette,
  },
];

export default function GridOSPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [state, setState] = useState<GridOSState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [openLeadModalSignal, setOpenLeadModalSignal] = useState(0);
  const [prefillQuoteLead, setPrefillQuoteLead] = useState<Lead | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isCloudConfigured ? "signed-out" : "local"
  );
  const [accountOpen, setAccountOpen] = useState(false);
  const [email, setEmail] = useState("carlosolaya.dev@gmail.com");
  const [linkSent, setLinkSent] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remoteLoadedRef = useRef(false);
  const skipNextPushRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2800);
  }, []);

  const switchTab = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState({}, "", url.toString());
    window.scrollTo({ top: 0 });
  }, []);

  // Local hydration + deep link
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as TabKey | null;
      if (tabParam && VALID_TABS.includes(tabParam)) setActiveTab(tabParam);

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GridOSState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          leads: Array.isArray(parsed.leads) ? parsed.leads : prev.leads,
          reels: Array.isArray(parsed.reels) ? parsed.reels : prev.reels,
          highlights: Array.isArray(parsed.highlights)
            ? parsed.highlights
            : prev.highlights,
          quotes: Array.isArray(parsed.quotes) ? parsed.quotes : prev.quotes,
        }));
      }
    } catch {
      // keep initial state
    } finally {
      setHydrated(true);
    }
  }, []);

  // Cloud session
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Pull remote once per sign-in
  useEffect(() => {
    if (!session || !hydrated || remoteLoadedRef.current) return;
    remoteLoadedRef.current = true;
    setSyncStatus("syncing");
    pullState(session.user.id).then(async (remote) => {
      if (remote && Array.isArray(remote.leads)) {
        const cleanedLeads = remote.leads.filter(
          (l) => !DEMO_LEAD_IDS.has(l.id)
        );
        const hadDemoLeads = cleanedLeads.length !== remote.leads.length;
        const cleanedRemote: GridOSState = hadDemoLeads
          ? {
              ...remote,
              leads: cleanedLeads,
              weeklyOutreachCount:
                cleanedLeads.length === 0 && remote.weeklyOutreachCount === 4
                  ? 0
                  : remote.weeklyOutreachCount,
            }
          : remote;

        if (!hadDemoLeads) {
          skipNextPushRef.current = true;
        }
        setState(cleanedRemote);
        setSyncStatus("synced");
        notify("Datos sincronizados desde la nube");
      } else {
        const err = await pushState(session.user.id, state);
        setSyncStatus(err ? "error" : "synced");
        if (!err) notify("Tu oficina ya está respaldada en la nube");
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, hydrated]);

  useEffect(() => {
    if (!session) {
      remoteLoadedRef.current = false;
      if (isCloudConfigured) setSyncStatus("signed-out");
    }
  }, [session]);

  // Persist locally + debounce cloud push
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    if (session && remoteLoadedRef.current) {
      if (skipNextPushRef.current) {
        skipNextPushRef.current = false;
        return;
      }
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      setSyncStatus("syncing");
      pushTimerRef.current = setTimeout(async () => {
        const err = await pushState(session.user.id, state);
        setSyncStatus(err ? "error" : "synced");
      }, 900);
    }
  }, [state, hydrated, session]);

  // Close account sheet with Escape
  useEffect(() => {
    if (!accountOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAccountOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [accountOpen]);

  function handleIncrementOutreach(delta: number) {
    setState((prev) => ({
      ...prev,
      weeklyOutreachCount: Math.max(0, prev.weeklyOutreachCount + delta),
    }));
    if (delta > 0) notify("Mensaje registrado en tu meta semanal");
  }

  function handleAddOrUpdateLead(lead: Lead) {
    const exists = state.leads.some((l) => l.id === lead.id);
    setState((prev) => ({
      ...prev,
      leads: exists
        ? prev.leads.map((l) => (l.id === lead.id ? lead : l))
        : [lead, ...prev.leads],
    }));
    notify(exists ? `Actualizado: ${lead.businessName}` : `Agregado: ${lead.businessName}`);
  }

  function handleDeleteLead(id: string) {
    const target = state.leads.find((l) => l.id === id);
    setState((prev) => ({ ...prev, leads: prev.leads.filter((l) => l.id !== id) }));
    if (target) notify(`Eliminado: ${target.businessName}`);
  }

  function handleChangeStage(id: string, stage: LeadStage) {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, stage } : l)),
    }));
    notify("Etapa actualizada");
  }

  function handleAdvanceLeadOnContact(leadId: string) {
    const target = state.leads.find((l) => l.id === leadId);
    if (!target || target.stage !== "por_contactar") return;
    setState((prev) => ({
      ...prev,
      weeklyOutreachCount: prev.weeklyOutreachCount + 1,
      leads: prev.leads.map((l) =>
        l.id === leadId ? { ...l, stage: "video_enviado" } : l
      ),
    }));
    notify(`${target.businessName} → Video enviado (+1 a tu meta)`);
  }

  function handleStartQuoteForLead(lead: Lead) {
    setPrefillQuoteLead(lead);
    switchTab("quotes");
    notify(`Cotizador listo para ${lead.businessName}`);
  }

  function handleSaveQuote(quote: SavedQuote) {
    setState((prev) => ({ ...prev, quotes: [quote, ...prev.quotes] }));
    notify(`Cotización ${quote.folio} guardada`);
  }

  function handleDeleteQuote(id: string) {
    setState((prev) => ({ ...prev, quotes: prev.quotes.filter((q) => q.id !== id) }));
    notify("Cotización eliminada");
  }

  function handleChangeReelStatus(id: string, status: ReelStatus) {
    setState((prev) => ({
      ...prev,
      reels: prev.reels.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
    notify("Estado del Reel actualizado");
  }

  function handleAddReel(reel: ReelItem) {
    setState((prev) => ({ ...prev, reels: [...prev.reels, reel] }));
    notify(`Guion agregado: ${reel.title}`);
  }

  function handleToggleHighlight(id: string) {
    setState((prev) => ({
      ...prev,
      highlights: prev.highlights.map((h) =>
        h.id === id ? { ...h, done: !h.done } : h
      ),
    }));
  }

  function handleExportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grid-os-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Respaldo descargado");
  }

  function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as GridOSState;
        if (parsed && Array.isArray(parsed.leads)) {
          setState(parsed);
          notify("Respaldo restaurado");
        } else {
          notify("Ese archivo no es un respaldo de Grid OS");
        }
      } catch {
        notify("No se pudo leer el archivo; revisa que sea un JSON válido");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  async function handleSendLink(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const err = await sendMagicLink(email.trim());
    if (err) setAuthError(err);
    else setLinkSent(true);
  }

  const currentNav = NAV_ITEMS.find((n) => n.key === activeTab) || NAV_ITEMS[0];

  const syncMeta: Record<SyncStatus, { label: string; dot: string }> = {
    local: { label: "Guardado en este dispositivo", dot: "bg-ink-muted" },
    "signed-out": { label: "Inicia sesión para sincronizar", dot: "bg-amber-400" },
    syncing: { label: "Sincronizando…", dot: "bg-sky-400" },
    synced: { label: "Sincronizado en la nube", dot: "bg-brand" },
    error: { label: "Error al sincronizar", dot: "bg-red-400" },
  };

  return (
    <div className="min-h-dvh bg-canvas lg:flex">
      <a
        href="#main-content"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-black"
      >
        Saltar al contenido principal
      </a>

      {/* Sidebar — fixed in place on desktop, never scrolls with content */}
      <aside
        aria-label="Navegación lateral"
        className="no-print hidden lg:flex lg:sticky lg:top-0 lg:h-dvh lg:w-[260px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-subtle bg-sidebar px-4 py-5"
      >
        <div className="space-y-7">
          <div className="flex items-center gap-3 px-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/gridmx-avatar-oficial.jpg"
              alt="Isotipo de Grid.mx"
              width={38}
              height={38}
              className="h-[38px] w-[38px] rounded-[10px] object-cover"
            />
            <div className="min-w-0">
              <p className="text-[17px] font-semibold leading-tight text-ink" translate="no">
                Grid <span className="text-brand">OS</span>
              </p>
              <p className="truncate text-xs text-ink-muted">Consultoría Tecnológica</p>
            </div>
          </div>

          <nav aria-label="Módulos principales" className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => switchTab(item.key)}
                  className={`flex min-h-11 w-full items-center justify-between rounded-[10px] px-3 text-[15px] ${
                    isActive
                      ? "bg-brand text-black font-semibold"
                      : "text-ink-secondary hover:bg-fill hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon aria-hidden={true} className="h-[18px] w-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.key === "crm" && (
                    <span
                      aria-label={`${state.leads.length} prospectos`}
                      className={`font-mono-num text-[13px] ${
                        isActive ? "text-black/70" : "text-ink-muted"
                      }`}
                    >
                      {state.leads.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="flex w-full items-center gap-3 rounded-[12px] bg-surface px-3 py-3 text-left hover:bg-elevated"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-elevated text-[13px] font-semibold text-ink">
            CO
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold text-ink">
              Ing. Carlos Olaya
            </span>
            <span className="flex items-center gap-1.5 text-xs text-ink-muted">
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${syncMeta[syncStatus].dot}`} />
              <span className="truncate">{syncMeta[syncStatus].label}</span>
            </span>
          </span>
        </button>
      </aside>

      {/* Main column */}
      <div className="min-w-0 flex-1 overflow-x-clip safe-main-pad">
        {/* Translucent navigation bar */}
        <header className="no-print ios-material safe-top sticky top-0 z-30 border-b border-subtle">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2.5 sm:px-8">
            <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/gridmx-avatar-oficial.jpg"
                alt=""
                aria-hidden="true"
                width={28}
                height={28}
                className="h-7 w-7 rounded-[8px] object-cover"
              />
              <span className="text-[15px] font-semibold text-ink" translate="no">
                Grid <span className="text-brand">OS</span>
              </span>
            </div>
            <p className="hidden text-[13px] text-ink-muted lg:block">{currentNav.subtitle}</p>

            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                aria-label="Seleccionar respaldo JSON"
                onChange={handleImportBackup}
                className="hidden"
              />
              <button
                type="button"
                aria-label="Importar respaldo"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-brand hover:bg-fill"
              >
                <Upload aria-hidden="true" className="h-4 w-4" />
                <span className="hidden sm:inline">Importar</span>
              </button>
              <button
                type="button"
                aria-label="Descargar respaldo"
                onClick={handleExportBackup}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-brand hover:bg-fill"
              >
                <Download aria-hidden="true" className="h-4 w-4" />
                <span className="hidden sm:inline">Respaldar</span>
              </button>
              <button
                type="button"
                aria-label={`Cuenta y sincronización: ${syncMeta[syncStatus].label}`}
                onClick={() => setAccountOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-brand hover:bg-fill lg:hidden"
              >
                {syncStatus === "synced" || syncStatus === "syncing" ? (
                  <Cloud aria-hidden="true" className="h-[18px] w-[18px]" />
                ) : (
                  <CloudOff aria-hidden="true" className="h-[18px] w-[18px]" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Toast */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="no-print pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)+3.75rem)] z-50 flex justify-center px-4"
        >
          {toastMessage && (
            <div className="ios-material pointer-events-auto flex items-center gap-2 rounded-full border border-subtle px-4 py-2.5 text-[13px] font-medium text-ink shadow-2xl">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" />
              <span>{toastMessage}</span>
            </div>
          )}
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1320px] px-4 pb-8 pt-5 sm:px-8 focus:outline-none"
        >
          {/* iOS Large Title */}
          <div className="no-print mb-6">
            <h1 className="text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
              {currentNav.label}
            </h1>
            <p className="mt-1 text-[15px] text-ink-muted lg:hidden">{currentNav.subtitle}</p>
          </div>

          {activeTab === "overview" && (
            <OverviewSection
              state={state}
              onIncrementOutreach={handleIncrementOutreach}
              onOpenNewLead={() => {
                switchTab("crm");
                setOpenLeadModalSignal((n) => n + 1);
              }}
              onStartQuoteForLead={handleStartQuoteForLead}
              onAdvanceLeadOnContact={handleAdvanceLeadOnContact}
              onNavigate={(tab) => switchTab(tab)}
            />
          )}
          {activeTab === "crm" && (
            <CrmSection
              leads={state.leads}
              onAddOrUpdateLead={handleAddOrUpdateLead}
              onDeleteLead={handleDeleteLead}
              onChangeStage={handleChangeStage}
              onStartQuoteForLead={handleStartQuoteForLead}
              onAdvanceLeadOnContact={handleAdvanceLeadOnContact}
              openModalSignal={openLeadModalSignal}
            />
          )}
          {activeTab === "quotes" && (
            <QuoteSection
              quotes={state.quotes}
              prefillLead={prefillQuoteLead}
              onSaveQuote={handleSaveQuote}
              onDeleteQuote={handleDeleteQuote}
            />
          )}
          {activeTab === "content" && (
            <ContentSection
              reels={state.reels}
              highlights={state.highlights}
              onChangeReelStatus={handleChangeReelStatus}
              onAddReel={handleAddReel}
              onToggleHighlight={handleToggleHighlight}
              onNotify={notify}
            />
          )}
          {activeTab === "brand" && <BrandSection onNotify={notify} />}
        </main>
      </div>

      {/* iOS Tab Bar (mobile) */}
      <nav
        aria-label="Navegación principal"
        className="no-print ios-material safe-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-subtle pt-1.5 lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-current={isActive ? "page" : undefined}
              onClick={() => switchTab(item.key)}
              className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium ${
                isActive ? "text-brand" : "text-ink-muted"
              }`}
            >
              <Icon aria-hidden={true} className="h-[22px] w-[22px]" />
              <span className="max-w-full truncate">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Account / Sync sheet */}
      {accountOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-title"
          onClick={(e) => e.target === e.currentTarget && setAccountOpen(false)}
          className="no-print fixed inset-0 z-[70] flex items-end justify-center overscroll-contain bg-black/60 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-[22px] bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:rounded-[22px]">
            <div aria-hidden="true" className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-strong sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="account-title" className="text-[20px] font-semibold text-ink">
                  Cuenta y sincronización
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-muted">
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${syncMeta[syncStatus].dot}`} />
                  {syncMeta[syncStatus].label}
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setAccountOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-elevated text-ink-secondary hover:text-ink"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              {!isCloudConfigured ? (
                <div className="rounded-[14px] bg-elevated p-4 text-[14px] leading-relaxed text-ink-secondary">
                  La sincronización en la nube aún no está conectada. Tus datos se guardan en este
                  dispositivo; usa <strong className="text-ink">Respaldar</strong> para llevarlos a otro.
                </div>
              ) : session ? (
                <div className="space-y-3">
                  <div className="rounded-[14px] bg-elevated p-4">
                    <p className="text-[13px] text-ink-muted">Sesión iniciada como</p>
                    <p className="mt-0.5 break-all text-[15px] font-medium text-ink">
                      {session.user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                      notify("Sesión cerrada; los datos siguen en este dispositivo");
                    }}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-elevated text-[15px] font-medium text-red-400 hover:bg-fill"
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4" />
                    Cerrar sesión
                  </button>
                </div>
              ) : linkSent ? (
                <div className="rounded-[14px] bg-elevated p-4 text-[14px] leading-relaxed text-ink-secondary">
                  Te enviamos un enlace a <strong className="text-ink">{email}</strong>. Ábrelo en
                  este dispositivo para iniciar sesión.
                </div>
              ) : (
                <form onSubmit={handleSendLink} className="space-y-3">
                  <div>
                    <label htmlFor="auth-email" className="block text-[13px] text-ink-muted">
                      Correo
                    </label>
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 min-h-11 w-full rounded-[12px] border border-subtle bg-canvas px-3.5 text-ink"
                    />
                  </div>
                  {authError && (
                    <p role="alert" className="text-[13px] text-red-400">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="min-h-11 w-full rounded-[12px] bg-brand text-[15px] font-semibold text-black hover:bg-brand-strong"
                  >
                    Enviar enlace de acceso
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
