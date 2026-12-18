"use client";

import React, { useEffect, useState } from "react";
import {
  Lead,
  QuoteItem,
  SOLUTIONS,
  SavedQuote,
  SolutionKey,
  formatMXN,
} from "@/lib/grid-data";
import {
  Printer,
  Plus,
  Trash2,
  Save,
  FolderOpen,
  Eye,
  SlidersHorizontal,
} from "lucide-react";

interface QuoteSectionProps {
  quotes: SavedQuote[];
  prefillLead: Lead | null;
  onSaveQuote: (quote: SavedQuote) => void;
  onDeleteQuote: (id: string) => void;
}

function makeItemsFromPreset(key: SolutionKey): QuoteItem[] {
  return SOLUTIONS[key].defaultItems.map((item, idx) => ({
    id: `item-${idx + 1}`,
    ...item,
  }));
}

export function QuoteSection({
  quotes,
  prefillLead,
  onSaveQuote,
  onDeleteQuote,
}: QuoteSectionProps) {
  const nextNumber = String(quotes.length + 1).padStart(3, "0");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [folio, setFolio] = useState(`COT-2026-${nextNumber}`);
  const [clientBusiness, setClientBusiness] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [solution, setSolution] = useState<SolutionKey>("eleventa");
  const [deliveryTime, setDeliveryTime] = useState(
    SOLUTIONS.eleventa.defaultDelivery
  );
  const [validDays, setValidDays] = useState(10);
  const [notes, setNotes] = useState(
    "50% de anticipo para agendar instalación y 50% contra entrega funcionando en sitio o vía remota. Incluye capacitación práctica y soporte directo post-implementación."
  );
  const [items, setItems] = useState<QuoteItem[]>(() =>
    makeItemsFromPreset("eleventa")
  );
  const [todayFormatted, setTodayFormatted] = useState("Diciembre 2026");
  const [confirmDeleteQuoteId, setConfirmDeleteQuoteId] = useState<
    string | null
  >(null);

  useEffect(() => {
    setTodayFormatted(
      new Intl.DateTimeFormat("es-MX", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(new Date())
    );
  }, []);

  useEffect(() => {
    if (prefillLead) {
      setClientBusiness(prefillLead.businessName);
      setClientContact(prefillLead.contactName || "Propietario / Gerencia");
      setSolution(prefillLead.solution);
      setDeliveryTime(SOLUTIONS[prefillLead.solution].defaultDelivery);
      setItems(
        SOLUTIONS[prefillLead.solution].defaultItems.map((item, idx) => ({
          id: `item-${Date.now()}-${idx}`,
          ...item,
        }))
      );
      setFolio(`COT-2026-${String(quotes.length + 1).padStart(3, "0")}`);
    }
  }, [prefillLead, quotes.length]);

  const total = items.reduce((sum, i) => sum + (Number(i.price) || 0), 0);

  function handleSolutionChange(nextKey: SolutionKey) {
    setSolution(nextKey);
    setDeliveryTime(SOLUTIONS[nextKey].defaultDelivery);
    setItems(
      SOLUTIONS[nextKey].defaultItems.map((item, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        ...item,
      }))
    );
  }

  function handleItemChange(
    id: string,
    field: keyof Omit<QuoteItem, "id">,
    value: string | number
  ) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: value } : it))
    );
  }

  function handleAddItem() {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        concept: "Módulo o servicio adicional",
        detail: "Descripción del entregable incluido en la implementación.",
        price: 1000,
      },
    ]);
  }

  function handleRemoveItem(id: string) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function handleSaveCurrent() {
    const record: SavedQuote = {
      id: `quote-${Date.now()}`,
      folio,
      clientBusiness,
      clientContact,
      solution,
      deliveryTime,
      validDays,
      notes,
      items,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onSaveQuote(record);
  }

  function handleLoadQuote(q: SavedQuote) {
    setFolio(q.folio);
    setClientBusiness(q.clientBusiness);
    setClientContact(q.clientContact);
    setSolution(q.solution);
    setDeliveryTime(q.deliveryTime);
    setValidDays(q.validDays);
    setNotes(q.notes);
    setItems(q.items);
  }

  return (
    <div className="space-y-4">
      {/* Mobile / Tablet Pane Switcher (< xl) */}
      <div
        role="tablist"
        aria-label="Modo del cotizador"
        className="no-print grid grid-cols-2 gap-2 rounded-2xl bg-surface p-1.5 xl:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "edit"}
          onClick={() => setMobilePane("edit")}
          className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-colors ${
            mobilePane === "edit"
              ? "bg-elevated text-ink border border-strong"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Editar propuesta</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "preview"}
          onClick={() => setMobilePane("preview")}
          className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-colors ${
            mobilePane === "preview"
              ? "bg-elevated text-brand border border-brand/40"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Eye aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Vista previa PDF ({formatMXN(total)})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Editor (hidden when printing) */}
        <div
          className={`no-print xl:col-span-5 space-y-5 ${
            mobilePane === "preview" ? "hidden xl:block" : "block"
          }`}
        >
          <div className="rounded-2xl bg-surface p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Configurar propuesta comercial
              </h3>
              <p className="text-xs text-ink-muted">
                Selecciona una plantilla base para cargar entregables y ajusta
                montos según el diagnóstico.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="quote-folio"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Folio
                </label>
                <input
                  id="quote-folio"
                  name="folio"
                  type="text"
                  spellCheck={false}
                  autoComplete="off"
                  value={folio}
                  onChange={(e) => setFolio(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink font-mono-num"
                />
              </div>
              <div>
                <label
                  htmlFor="quote-solution"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Plantilla de solución
                </label>
                <select
                  id="quote-solution"
                  name="solution"
                  value={solution}
                  onChange={(e) =>
                    handleSolutionChange(e.target.value as SolutionKey)
                  }
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                >
                  <option value="eleventa">Auditor Eleventa</option>
                  <option value="pos">Grid POS (Offline-First)</option>
                  <option value="gym">GymDesk (Gimnasios)</option>
                  <option value="medida">Sistema a la Medida</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="quote-client"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Empresa o comercio
                </label>
                <input
                  id="quote-client"
                  name="clientBusiness"
                  type="text"
                  autoComplete="off"
                  value={clientBusiness}
                  onChange={(e) => setClientBusiness(e.target.value)}
                  placeholder="Ej. Ferretería San Lorenzo…"
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="quote-contact"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Dirigido a
                </label>
                <input
                  id="quote-contact"
                  name="clientContact"
                  type="text"
                  autoComplete="off"
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  placeholder="Ej. Ing. Arturo…"
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="quote-delivery"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Tiempo de entrega
                </label>
                <input
                  id="quote-delivery"
                  name="deliveryTime"
                  type="text"
                  autoComplete="off"
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="quote-validity"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Vigencia (días)
                </label>
                <input
                  id="quote-validity"
                  name="validDays"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={validDays}
                  onChange={(e) => setValidDays(Number(e.target.value) || 7)}
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink font-mono-num"
                />
              </div>
            </div>

            {/* Line items */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-secondary">
                  Conceptos incluidos ({items.length})
                </span>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Agregar concepto</span>
                </button>
              </div>

              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-[10px] border border-transparent bg-elevated p-3 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-full">
                      <label
                        htmlFor={`item-concept-${item.id}`}
                        className="sr-only"
                      >
                        Título del concepto #{idx + 1}
                      </label>
                      <input
                        id={`item-concept-${item.id}`}
                        type="text"
                        value={item.concept}
                        onChange={(e) =>
                          handleItemChange(item.id, "concept", e.target.value)
                        }
                        className="w-full rounded px-1 py-0.5 bg-transparent text-xs font-semibold text-ink"
                        placeholder="Título del concepto…"
                      />
                    </div>
                    {items.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Quitar concepto ${item.concept}`}
                        onClick={() => handleRemoveItem(item.id)}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-ink-muted hover:bg-red-500/15 hover:text-red-400"
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`item-detail-${item.id}`}
                      className="sr-only"
                    >
                      Detalle del concepto #{idx + 1}
                    </label>
                    <textarea
                      id={`item-detail-${item.id}`}
                      rows={2}
                      value={item.detail}
                      onChange={(e) =>
                        handleItemChange(item.id, "detail", e.target.value)
                      }
                      className="w-full rounded border border-subtle bg-surface p-2 text-xs text-ink-secondary"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <label
                      htmlFor={`item-price-${item.id}`}
                      className="text-xs text-ink-muted"
                    >
                      Monto MXN:
                    </label>
                    <input
                      id={`item-price-${item.id}`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={item.price}
                      onChange={(e) =>
                        handleItemChange(
                          item.id,
                          "price",
                          Number(e.target.value) || 0
                        )
                      }
                      className="min-h-9 w-32 rounded border border-subtle bg-surface px-2.5 py-1 text-right text-xs font-semibold text-brand font-mono-num"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="quote-notes"
                className="block text-xs font-medium text-ink-secondary"
              >
                Condiciones comerciales
              </label>
              <textarea
                id="quote-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-xs text-ink-secondary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-black hover:bg-brand-strong transition-colors"
              >
                <Printer aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Imprimir / Guardar PDF</span>
              </button>
              <button
                type="button"
                onClick={handleSaveCurrent}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] bg-elevated px-4 py-2.5 text-sm font-medium text-ink hover:border-brand/60 transition-colors"
              >
                <Save aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Guardar en historial</span>
              </button>
            </div>
          </div>

          {/* Saved Quotes History */}
          {quotes.length > 0 && (
            <div className="rounded-2xl bg-surface p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <FolderOpen
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-brand"
                />
                <span>Cotizaciones guardadas ({quotes.length})</span>
              </div>
              <div className="mt-3 divide-y divide-subtle">
                {quotes.map((q) => {
                  const qSum = q.items.reduce((a, b) => a + (b.price || 0), 0);
                  const isConfirming = confirmDeleteQuoteId === q.id;
                  return (
                    <div
                      key={q.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => handleLoadQuote(q)}
                          className="font-semibold text-ink hover:text-brand text-left break-words"
                        >
                          {q.folio} · {q.clientBusiness}
                        </button>
                        <p className="text-ink-muted font-mono-num">
                          {formatMXN(qSum)} · {q.createdAt}
                        </p>
                      </div>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteQuoteId(null)}
                            className="rounded px-2 py-1 text-ink-secondary hover:bg-elevated"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteQuote(q.id);
                              setConfirmDeleteQuoteId(null);
                            }}
                            className="rounded bg-red-500 px-2 py-1 font-semibold text-white hover:bg-red-600"
                          >
                            Borrar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Eliminar cotización ${q.folio}`}
                          onClick={() => setConfirmDeleteQuoteId(q.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-red-500/15 hover:text-red-400"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Live Branded A4 Sheet (always visible on print via #quote-print-sheet CSS) */}
        <div
          className={`xl:col-span-7 ${
            mobilePane === "edit" ? "hidden xl:block" : "block"
          }`}
        >
          <div
            id="quote-print-sheet"
            className="rounded-xl border border-subtle bg-canvas p-6 sm:p-10 text-ink"
          >
            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-subtle pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/gridmx-horizontal-oficial.jpg"
                  alt="Grid.mx Consultoría Tecnológica"
                  width={220}
                  height={56}
                  className="h-14 w-auto rounded-lg border border-subtle object-contain"
                />
                <p className="text-xs text-ink-muted">
                  Consultoría Tecnológica y Software para Negocios
                </p>
              </div>

              <div className="sm:text-right space-y-1">
                <span className="inline-block rounded-md border border-brand/40 bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand font-mono-num">
                  {folio}
                </span>
                <p className="text-xs text-ink-muted">{todayFormatted}</p>
                <p className="text-xs text-ink-muted">
                  Vigencia: {validDays} días naturales
                </p>
              </div>
            </div>

            {/* Client & Scope Summary */}
            <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl bg-surface p-5 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">Preparado para</p>
                <p className="mt-1 text-base font-bold text-ink break-words">
                  {clientBusiness || "Nombre del comercio"}
                </p>
                <p className="text-xs text-ink-secondary break-words">
                  {clientContact || "Atención a Dirección / Gerencia"}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-ink-muted">Solución propuesta</p>
                <p className="mt-1 text-sm font-semibold text-brand">
                  {SOLUTIONS[solution].label}
                </p>
                <p className="text-xs text-ink-secondary">
                  Entrega estimada: {deliveryTime}
                </p>
              </div>
            </div>

            {/* Deliverables Table */}
            <div className="mt-6 overflow-x-auto rounded-xl border border-subtle">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-subtle bg-surface text-xs text-ink-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Concepto y entregables
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right font-medium w-36"
                    >
                      Inversión
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle bg-canvas">
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-ink break-words">
                          {it.concept}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted leading-relaxed break-words">
                          {it.detail}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-right align-top font-semibold text-ink font-mono-num whitespace-nowrap">
                        {formatMXN(it.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-subtle bg-surface">
                  <tr>
                    <td className="px-4 py-4 text-right text-sm font-semibold text-ink-secondary">
                      Inversión total (MXN)
                    </td>
                    <td className="px-4 py-4 text-right text-lg font-bold text-brand font-mono-num whitespace-nowrap">
                      {formatMXN(total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Commercial Terms */}
            <div className="mt-6 rounded-2xl bg-surface p-4">
              <p className="text-xs font-semibold text-ink">
                Condiciones y garantía de implementación
              </p>
              <p className="mt-1.5 text-xs text-ink-muted leading-relaxed break-words">
                {notes}
              </p>
            </div>

            {/* Signature Footer */}
            <div className="mt-8 flex flex-col gap-3 border-t border-subtle pt-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-ink">
                  Ing. Carlos Olaya Gutiérrez
                </p>
                <p>Co-Fundador · Grid.mx Consultoría Tecnológica</p>
                <p className="text-[11px] text-ink-muted">Dirección: Ing. Carlos Olaya, Ing. Óscar Landeta &amp; Asociados</p>
              </div>
              <div className="sm:text-right font-mono-num">
                <p>gridmx.net · @gridmx_</p>
                <p>Tehuacán, Puebla, México</p>
              </div>
            </div>
          </div>

          {/* Mobile Print Button under preview */}
          <div className="no-print mt-4 xl:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-black hover:bg-brand-strong transition-colors"
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              <span>Imprimir / Guardar PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
