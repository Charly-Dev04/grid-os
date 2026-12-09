"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Lead,
  LeadStage,
  SOLUTIONS,
  STAGES,
  SolutionKey,
  buildWhatsAppUrl,
  formatMXN,
} from "@/lib/grid-data";
import {
  Plus,
  MessageCircle,
  FileText,
  Pencil,
  Trash2,
  Search,
  LayoutGrid,
  List,
  X,
} from "lucide-react";

interface CrmSectionProps {
  leads: Lead[];
  onAddOrUpdateLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onChangeStage: (id: string, stage: LeadStage) => void;
  onStartQuoteForLead: (lead: Lead) => void;
  onAdvanceLeadOnContact: (leadId: string) => void;
  openModalSignal: number;
}

const EMPTY_FORM: Omit<Lead, "id" | "createdAt"> = {
  businessName: "",
  contactName: "",
  phone: "",
  city: "Tehuacán",
  solution: "eleventa",
  stage: "por_contactar",
  estimatedValue: SOLUTIONS.eleventa.defaultPrice,
  notes: "",
  nextFollowUp: "2026-12-09",
};

export function CrmSection({
  leads,
  onAddOrUpdateLead,
  onDeleteLead,
  onChangeStage,
  onStartQuoteForLead,
  onAdvanceLeadOnContact,
  openModalSignal,
}: CrmSectionProps) {
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [mobileStage, setMobileStage] = useState<LeadStage>("por_contactar");
  const [filterSolution, setFilterSolution] = useState<SolutionKey | "all">(
    "all"
  );
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const businessInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (openModalSignal > 0) {
      setEditingId(null);
      setForm({
        ...EMPTY_FORM,
        nextFollowUp: new Date().toISOString().slice(0, 10),
      });
      setIsModalOpen(true);
    }
  }, [openModalSignal]);

  // Close modal with Escape key & manage body scroll
  useEffect(() => {
    if (!isModalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsModalOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const filteredLeads = leads.filter((l) => {
    const matchesSol =
      filterSolution === "all" || l.solution === filterSolution;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      l.businessName.toLowerCase().includes(q) ||
      l.contactName.toLowerCase().includes(q) ||
      l.notes.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q);
    return matchesSol && matchesQuery;
  });

  function handleOpenNew() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      nextFollowUp: new Date().toISOString().slice(0, 10),
    });
    setIsModalOpen(true);
  }

  function handleOpenEdit(lead: Lead) {
    setEditingId(lead.id);
    setForm({
      businessName: lead.businessName,
      contactName: lead.contactName,
      phone: lead.phone,
      city: lead.city,
      solution: lead.solution,
      stage: lead.stage,
      estimatedValue: lead.estimatedValue,
      notes: lead.notes,
      nextFollowUp: lead.nextFollowUp,
    });
    setIsModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.businessName.trim()) {
      businessInputRef.current?.focus();
      return;
    }
    const existing = leads.find((l) => l.id === editingId);
    onAddOrUpdateLead({
      id: editingId || `lead-${Date.now()}`,
      createdAt: existing?.createdAt || new Date().toISOString().slice(0, 10),
      ...form,
      businessName: form.businessName.trim(),
    });
    setMobileStage(form.stage);
    setIsModalOpen(false);
  }

  function renderLeadCard(lead: Lead) {
    const sol = SOLUTIONS[lead.solution];
    const isConfirmingDelete = confirmDeleteId === lead.id;

    return (
      <article
        key={lead.id}
        className="rounded-[14px] bg-elevated p-3.5 space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-block rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${sol.badgeClass}`}
          >
            {sol.shortLabel}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={`Editar prospecto ${lead.businessName}`}
              onClick={() => handleOpenEdit(lead)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface hover:text-ink transition-colors"
            >
              <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Eliminar prospecto ${lead.businessName}`}
              onClick={() =>
                setConfirmDeleteId(isConfirmingDelete ? null : lead.id)
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-red-500/15 hover:text-red-400 transition-colors"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {isConfirmingDelete && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-md border border-red-500/40 bg-red-950/40 px-2.5 py-2 text-xs"
          >
            <span className="text-red-200 font-medium">¿Eliminar?</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded px-2 py-1 text-ink-secondary hover:bg-surface"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteLead(lead.id);
                  setConfirmDeleteId(null);
                }}
                className="rounded bg-red-500 px-2.5 py-1 font-semibold text-white hover:bg-red-600"
              >
                Sí, borrar
              </button>
            </div>
          </div>
        )}

        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-ink leading-snug break-words">
            {lead.businessName}
          </h4>
          <p className="mt-0.5 text-xs text-ink-muted break-words">
            {lead.contactName || "Contacto general"} · {lead.city}
          </p>
        </div>

        {lead.notes && (
          <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed break-words">
            {lead.notes}
          </p>
        )}

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <span className="font-semibold text-brand font-mono-num">
            {formatMXN(lead.estimatedValue)}
          </span>
          {lead.phone && (
            <span className="text-ink-muted font-mono-num">{lead.phone}</span>
          )}
        </div>

        <div>
          <label htmlFor={`stage-${lead.id}`} className="sr-only">
            Cambiar etapa de {lead.businessName}
          </label>
          <select
            id={`stage-${lead.id}`}
            name="stage"
            value={lead.stage}
            onChange={(e) => {
              const nextStage = e.target.value as LeadStage;
              onChangeStage(lead.id, nextStage);
              setMobileStage(nextStage);
            }}
            className="min-h-10 w-full rounded-[10px] border border-subtle bg-surface px-2.5 py-1.5 text-xs text-ink-secondary"
          >
            {STAGES.map((s) => (
              <option key={s.key} value={s.key}>
                Etapa: {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <a
            href={buildWhatsAppUrl(lead)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Enviar mensaje de WhatsApp a ${lead.businessName}`}
            onClick={() => onAdvanceLeadOnContact(lead.id)}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md bg-brand/15 border border-brand/45 px-2.5 py-2 text-xs font-semibold text-brand hover:bg-brand hover:text-black transition-colors"
          >
            <MessageCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            aria-label={`Generar cotización para ${lead.businessName}`}
            onClick={() => onStartQuoteForLead(lead)}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-subtle bg-surface px-2.5 py-2 text-xs font-medium text-ink-secondary hover:border-strong hover:text-ink transition-colors"
          >
            <FileText aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>Cotizar</span>
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="crm-search" className="sr-only">
              Buscar prospecto por nombre, contacto o ciudad
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted"
            />
            <input
              id="crm-search"
              name="crm-search"
              type="search"
              autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar negocio, contacto o nota…"
              className="min-h-10 w-full rounded-[10px] border border-transparent bg-elevated py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted"
            />
          </div>

          <div>
            <label htmlFor="crm-solution-filter" className="sr-only">
              Filtrar por solución
            </label>
            <select
              id="crm-solution-filter"
              name="crm-solution-filter"
              value={filterSolution}
              onChange={(e) =>
                setFilterSolution(e.target.value as SolutionKey | "all")
              }
              className="min-h-10 w-full sm:w-auto rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink-secondary"
            >
              <option value="all">Todas las soluciones</option>
              <option value="eleventa">Auditor Eleventa</option>
              <option value="pos">Grid POS</option>
              <option value="gym">GymDesk</option>
              <option value="medida">Sistema a la Medida</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          <div
            role="group"
            aria-label="Modo de visualización"
            className="inline-flex rounded-[10px] bg-canvas p-1"
          >
            <button
              type="button"
              aria-pressed={viewMode === "kanban"}
              onClick={() => setViewMode("kanban")}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "kanban"
                  ? "bg-elevated text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Tablero</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "table"
                  ? "bg-elevated text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <List aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Lista</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenNew}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-black hover:bg-brand-strong transition-colors"
          >
            <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Nuevo prospecto</span>
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === "kanban" ? (
        <>
          {/* Mobile Horizontal Stage Selector (< md) so iPhone users don't scroll 5 stacked columns */}
          <div className="md:hidden space-y-3">
            <div
              role="tablist"
              aria-label="Etapas del embudo comercial"
              className="flex gap-2 overflow-x-auto pb-1"
            >
              {STAGES.map((st) => {
                const count = filteredLeads.filter(
                  (l) => l.stage === st.key
                ).length;
                const selected = mobileStage === st.key;
                return (
                  <button
                    key={st.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setMobileStage(st.key)}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? "border-brand bg-brand/15 text-brand"
                        : "border-subtle bg-surface text-ink-muted"
                    }`}
                  >
                    <span>{st.label}</span>
                    <span className="rounded bg-canvas px-1.5 py-0.5 font-mono-num text-ink-secondary">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {(() => {
              const stageObj =
                STAGES.find((s) => s.key === mobileStage) || STAGES[0];
              const mobileLeads = filteredLeads.filter(
                (l) => l.stage === stageObj.key
              );
              const mobileSum = mobileLeads.reduce(
                (acc, l) => acc + (l.estimatedValue || 0),
                0
              );
              return (
                <div className="rounded-2xl bg-surface p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-subtle pb-2.5">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">
                        {stageObj.label}
                      </h3>
                      <p className="text-xs text-ink-muted">{stageObj.hint}</p>
                    </div>
                    <span className="text-xs font-semibold text-brand font-mono-num">
                      {formatMXN(mobileSum)}
                    </span>
                  </div>

                  {mobileLeads.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-subtle py-8 text-center text-xs text-ink-muted">
                      No hay prospectos en {stageObj.label.toLowerCase()}.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mobileLeads.map((lead) => renderLeadCard(lead))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Tablet & Desktop Multi-Column Kanban (md+) */}
          <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-5 gap-4">
            {STAGES.map((stage) => {
              const colLeads = filteredLeads.filter(
                (l) => l.stage === stage.key
              );
              const colSum = colLeads.reduce(
                (acc, l) => acc + (l.estimatedValue || 0),
                0
              );
              return (
                <section
                  key={stage.key}
                  aria-label={`Etapa ${stage.label}`}
                  className="flex flex-col rounded-2xl bg-surface p-3.5"
                >
                  <div className="flex items-center justify-between border-b border-subtle pb-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            stage.key === "cliente"
                              ? "bg-brand"
                              : "bg-ink-muted"
                          }`}
                        />
                        <h3 className="truncate text-sm font-semibold text-ink">
                          {stage.label}
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {stage.hint}
                      </p>
                    </div>
                    <span className="rounded-md bg-elevated border border-subtle px-2 py-0.5 text-xs font-semibold text-ink-secondary font-mono-num shrink-0">
                      {colLeads.length}
                    </span>
                  </div>

                  <div className="mt-2 text-xs text-ink-muted font-mono-num">
                    Total: {formatMXN(colSum)}
                  </div>

                  <div className="mt-3 flex-1 space-y-3">
                    {colLeads.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-subtle py-8 text-center text-xs text-ink-muted">
                        Sin prospectos aquí
                      </div>
                    ) : (
                      colLeads.map((lead) => renderLeadCard(lead))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        /* Accessible Responsive Table View */
        <div className="overflow-x-auto rounded-2xl bg-surface">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-subtle bg-elevated text-xs text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Negocio
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Solución
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Etapa
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Valor est.
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  WhatsApp
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-ink-muted"
                  >
                    No se encontraron prospectos con los filtros actuales.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const sol = SOLUTIONS[lead.solution];
                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-elevated/60 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-ink">
                          {lead.businessName}
                        </div>
                        <div className="text-xs text-ink-muted">
                          {lead.contactName || "Sin contacto"} · {lead.city}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${sol.badgeClass}`}
                        >
                          {sol.shortLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <label
                          htmlFor={`table-stage-${lead.id}`}
                          className="sr-only"
                        >
                          Etapa de {lead.businessName}
                        </label>
                        <select
                          id={`table-stage-${lead.id}`}
                          value={lead.stage}
                          onChange={(e) =>
                            onChangeStage(lead.id, e.target.value as LeadStage)
                          }
                          className="min-h-9 rounded-[10px] border border-transparent bg-elevated px-2.5 py-1 text-xs text-ink-secondary"
                        >
                          {STAGES.map((s) => (
                            <option key={s.key} value={s.key}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 font-semibold text-brand font-mono-num">
                        {formatMXN(lead.estimatedValue)}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs text-ink-secondary">
                        {lead.phone || "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={buildWhatsAppUrl(lead)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => onAdvanceLeadOnContact(lead.id)}
                            className="inline-flex min-h-9 items-center rounded-md bg-brand/15 border border-brand/45 px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand hover:text-black transition-colors"
                          >
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => onStartQuoteForLead(lead)}
                            className="inline-flex min-h-9 items-center rounded-md border border-subtle bg-elevated px-2.5 py-1 text-xs text-ink-secondary hover:text-ink"
                          >
                            Cotizar
                          </button>
                          <button
                            type="button"
                            aria-label={`Editar ${lead.businessName}`}
                            onClick={() => handleOpenEdit(lead)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-muted hover:bg-elevated hover:text-ink"
                          >
                            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Accessible Add/Edit Lead Dialog */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto overscroll-contain"
        >
          <div className="w-full max-w-lg rounded-xl border border-strong bg-surface p-5 sm:p-6 shadow-2xl my-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="lead-modal-title" className="text-lg font-bold text-ink">
                  {editingId
                    ? "Editar prospecto"
                    : "Nuevo prospecto para Grid.mx"}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  El mensaje de WhatsApp se adaptará automáticamente a la
                  solución elegida.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar ventana"
                onClick={() => setIsModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[12px] bg-elevated text-ink-muted hover:text-ink"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-business"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Nombre del negocio *
                  </label>
                  <input
                    ref={businessInputRef}
                    id="lead-business"
                    name="businessName"
                    type="text"
                    required
                    autoComplete="off"
                    value={form.businessName}
                    onChange={(e) =>
                      setForm({ ...form, businessName: e.target.value })
                    }
                    placeholder="Ej. Abarrotes La Central…"
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lead-contact"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Encargado o dueño
                  </label>
                  <input
                    id="lead-contact"
                    name="contactName"
                    type="text"
                    autoComplete="off"
                    value={form.contactName}
                    onChange={(e) =>
                      setForm({ ...form, contactName: e.target.value })
                    }
                    placeholder="Ej. Sr. Gerardo…"
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-phone"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    WhatsApp (10 dígitos)
                  </label>
                  <input
                    id="lead-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="2381234567…"
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink font-mono-num placeholder:text-ink-muted"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lead-city"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Ciudad
                  </label>
                  <input
                    id="lead-city"
                    name="city"
                    type="text"
                    autoComplete="off"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="lead-solution"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Solución recomendada
                  </label>
                  <select
                    id="lead-solution"
                    name="solution"
                    value={form.solution}
                    onChange={(e) => {
                      const key = e.target.value as SolutionKey;
                      setForm({
                        ...form,
                        solution: key,
                        estimatedValue: SOLUTIONS[key].defaultPrice,
                      });
                    }}
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                  >
                    <option value="eleventa">
                      Auditor de Inventario (Eleventa)
                    </option>
                    <option value="pos">Grid POS (Offline-First)</option>
                    <option value="gym">GymDesk (Gimnasios)</option>
                    <option value="medida">Sistema a la Medida</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="lead-value"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Valor estimado (MXN)
                  </label>
                  <input
                    id="lead-value"
                    name="estimatedValue"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={form.estimatedValue}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        estimatedValue: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink font-mono-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-stage-select"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Etapa actual
                  </label>
                  <select
                    id="lead-stage-select"
                    name="stage"
                    value={form.stage}
                    onChange={(e) =>
                      setForm({ ...form, stage: e.target.value as LeadStage })
                    }
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                  >
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="lead-followup"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Próximo seguimiento
                  </label>
                  <input
                    id="lead-followup"
                    name="nextFollowUp"
                    type="date"
                    value={form.nextFollowUp}
                    onChange={(e) =>
                      setForm({ ...form, nextFollowUp: e.target.value })
                    }
                    className="mt-1 min-h-11 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink font-mono-num"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lead-notes"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Notas del diagnóstico o dolor detectado
                </label>
                <textarea
                  id="lead-notes"
                  name="notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ej. Tienen 2 cajas y pierden un domingo entero contando inventario…"
                  className="mt-1 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-11 rounded-[12px] bg-elevated px-4 py-2 text-sm font-medium text-ink-secondary hover:text-ink"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-11 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-black hover:bg-brand-strong transition-colors"
                >
                  {editingId ? "Guardar cambios" : "Guardar prospecto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
