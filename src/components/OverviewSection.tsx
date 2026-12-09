"use client";

import React from "react";
import {
  GridOSState,
  Lead,
  SOLUTIONS,
  STAGES,
  buildWhatsAppUrl,
  formatMXN,
} from "@/lib/grid-data";
import {
  MessageCircle,
  FileText,
  Plus,
  Minus,
  CheckCircle2,
  Video,
  Target,
} from "lucide-react";

interface OverviewSectionProps {
  state: GridOSState;
  onIncrementOutreach: (delta: number) => void;
  onOpenNewLead: () => void;
  onStartQuoteForLead: (lead: Lead) => void;
  onAdvanceLeadOnContact: (leadId: string) => void;
  onNavigate: (tab: "crm" | "quotes" | "content" | "brand") => void;
}

export function OverviewSection({
  state,
  onIncrementOutreach,
  onOpenNewLead,
  onStartQuoteForLead,
  onAdvanceLeadOnContact,
  onNavigate,
}: OverviewSectionProps) {
  const closedLeads = state.leads.filter((l) => l.stage === "cliente");
  const activeLeads = state.leads.filter((l) => l.stage !== "cliente");

  const closedRevenue = closedLeads.reduce(
    (acc, l) => acc + (l.estimatedValue || 0),
    0
  );
  const pipelineValue = activeLeads.reduce(
    (acc, l) => acc + (l.estimatedValue || 0),
    0
  );
  const publishedReels = state.reels.filter(
    (r) => r.status === "publicado"
  ).length;

  const progressPct = Math.min(
    100,
    Math.round(
      (state.weeklyOutreachCount / Math.max(1, state.weeklyOutreachGoal)) * 100
    )
  );

  const priorityLeads = activeLeads.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Primary operational rhythm block */}
      <section
        aria-labelledby="weekly-goal-heading"
        className="rounded-2xl bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2">
            <div className="flex items-center gap-2 text-sm text-brand font-semibold">
              <Target aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Meta semanal de prospección remota</span>
            </div>
            <h2
              id="weekly-goal-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-ink text-balance"
            >
              <span className="font-mono-num">{state.weeklyOutreachCount}</span>{" "}
              de{" "}
              <span className="font-mono-num">{state.weeklyOutreachGoal}</span>{" "}
              negocios contactados esta semana
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Enviar 10 mensajes diarios por WhatsApp o Instagram a tiendas con
              Eleventa, abarroteras y gimnasios mantiene el embudo activo sin
              salir a tocar puertas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              aria-label="Restar un mensaje enviado"
              disabled={state.weeklyOutreachCount === 0}
              onClick={() => onIncrementOutreach(-1)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[12px] bg-elevated px-3 py-2 text-sm font-medium text-ink-secondary hover:border-strong hover:text-ink disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <Minus aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onIncrementOutreach(1)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-black hover:bg-brand-strong transition-colors"
            >
              <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Registrar mensaje enviado</span>
            </button>
            <button
              type="button"
              onClick={onOpenNewLead}
              className="inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-elevated px-4 py-2.5 text-sm font-medium text-ink hover:border-brand/60 transition-colors"
            >
              <span>Agregar prospecto</span>
            </button>
          </div>
        </div>

        <div className="mt-5">
          <div
            role="progressbar"
            aria-label="Avance de mensajes semanales"
            aria-valuenow={state.weeklyOutreachCount}
            aria-valuemin={0}
            aria-valuemax={state.weeklyOutreachGoal}
            className="h-3 w-full overflow-hidden rounded-full bg-canvas border border-subtle"
          >
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="font-mono-num">{progressPct}% completado</span>
            <span className="font-mono-num">
              Faltan{" "}
              {Math.max(0, state.weeklyOutreachGoal - state.weeklyOutreachCount)}{" "}
              mensajes para cumplir la meta semanal
            </span>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section
        aria-label="Indicadores comerciales"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-2xl bg-surface p-5">
          <p className="text-sm text-ink-muted">Pipeline activo en negociación</p>
          <p className="mt-2 text-2xl font-bold text-ink font-mono-num">
            {formatMXN(pipelineValue)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {activeLeads.length}{" "}
            {activeLeads.length === 1
              ? "prospecto abierto"
              : "prospectos abiertos"}
          </p>
        </div>

        <div className="rounded-2xl bg-surface p-5">
          <p className="text-sm text-ink-muted">Proyectos cerrados</p>
          <p className="mt-2 text-2xl font-bold text-brand font-mono-num">
            {formatMXN(closedRevenue)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {closedLeads.length}{" "}
            {closedLeads.length === 1 ? "cliente activo" : "clientes activos"}
          </p>
        </div>

        <div className="rounded-2xl bg-surface p-5">
          <p className="text-sm text-ink-muted">Cotizaciones guardadas</p>
          <p className="mt-2 text-2xl font-bold text-ink font-mono-num">
            {state.quotes.length}
          </p>
          <button
            type="button"
            onClick={() => onNavigate("quotes")}
            className="mt-1.5 inline-flex min-h-8 items-center text-xs font-medium text-brand hover:underline"
          >
            Abrir cotizador PDF
          </button>
        </div>

        <div className="rounded-2xl bg-surface p-5">
          <p className="text-sm text-ink-muted">Reels publicados (@gridmx_)</p>
          <p className="mt-2 text-2xl font-bold text-ink font-mono-num">
            {publishedReels} / {state.reels.length}
          </p>
          <button
            type="button"
            onClick={() => onNavigate("content")}
            className="mt-1.5 inline-flex min-h-8 items-center text-xs font-medium text-brand hover:underline"
          >
            Ver guiones listos para grabar
          </button>
        </div>
      </section>

      {/* Two-column operational workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Priority Leads */}
        <section
          aria-labelledby="priority-leads-heading"
          className="xl:col-span-2 rounded-2xl bg-surface p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle pb-4">
            <div>
              <h3
                id="priority-leads-heading"
                className="text-base font-semibold text-ink"
              >
                Siguientes prospectos para mover hoy
              </h3>
              <p className="text-xs text-ink-muted">
                Abre WhatsApp con el mensaje adaptado a su giro o genera su
                cotización formal en un clic.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("crm")}
              className="inline-flex min-h-9 items-center text-sm font-medium text-brand hover:underline"
            >
              Ver todo el CRM
            </button>
          </div>

          {priorityLeads.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-ink-muted">
                No tienes prospectos pendientes por contactar en este momento.
              </p>
              <button
                type="button"
                onClick={onOpenNewLead}
                className="mt-3 inline-flex min-h-11 items-center rounded-full bg-brand px-4 py-2 text-sm font-semibold text-black hover:bg-brand-strong transition-colors"
              >
                Agregar nuevo prospecto
              </button>
            </div>
          ) : (
            <div className="divide-y divide-subtle">
              {priorityLeads.map((lead) => {
                const sol = SOLUTIONS[lead.solution];
                const stageObj = STAGES.find((s) => s.key === lead.stage);
                return (
                  <div
                    key={lead.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink break-words">
                          {lead.businessName}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${sol.badgeClass}`}
                        >
                          {sol.shortLabel}
                        </span>
                        <span className="rounded-md bg-elevated border border-subtle px-2 py-0.5 text-xs text-ink-secondary whitespace-nowrap">
                          {stageObj?.label}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted break-words">
                        {lead.contactName || "Contacto general"} ·{" "}
                        <span className="font-mono-num text-ink-secondary">
                          {formatMXN(lead.estimatedValue)}
                        </span>
                        {lead.notes ? ` — ${lead.notes}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={buildWhatsAppUrl(lead)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Enviar WhatsApp a ${lead.businessName}`}
                        onClick={() => onAdvanceLeadOnContact(lead.id)}
                        className="inline-flex min-h-10 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full bg-brand/15 border border-brand/45 px-3.5 py-2 text-xs font-semibold text-brand hover:bg-brand hover:text-black transition-colors"
                      >
                        <MessageCircle
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        aria-label={`Crear cotización para ${lead.businessName}`}
                        onClick={() => onStartQuoteForLead(lead)}
                        className="inline-flex min-h-10 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-[12px] bg-elevated px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-strong hover:text-ink transition-colors"
                      >
                        <FileText
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        <span>Cotizar</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Funnel & Positioning Discipline */}
        <section className="space-y-4">
          <div className="rounded-2xl bg-surface p-5">
            <h3 className="text-base font-semibold text-ink">
              Estado del embudo
            </h3>
            <div className="mt-4 space-y-2.5">
              {STAGES.map((st) => {
                const matching = state.leads.filter((l) => l.stage === st.key);
                const sum = matching.reduce(
                  (acc, item) => acc + (item.estimatedValue || 0),
                  0
                );
                return (
                  <div
                    key={st.key}
                    className="flex items-center justify-between rounded-[12px] bg-elevated px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          st.key === "cliente" ? "bg-brand" : "bg-ink-muted"
                        }`}
                      />
                      <span className="truncate text-ink-secondary">
                        {st.label}
                      </span>
                    </div>
                    <div className="text-right font-mono-num shrink-0 pl-2">
                      <span className="font-semibold text-ink">
                        {matching.length}
                      </span>
                      <span className="ml-2 text-xs text-ink-muted">
                        ({formatMXN(sum)})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <CheckCircle2
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-brand"
              />
              <span>Regla comercial de Grid.mx</span>
            </div>
            <p className="mt-2 text-xs text-ink-muted leading-relaxed">
              Toda prospección ofrece un{" "}
              <strong className="text-ink">
                diagnóstico gratuito de 10 minutos
              </strong>{" "}
              o un video real de 40 segundos. Nunca envíes precios en frío antes
              de mostrar el sistema resolviendo su problema.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("content")}
              className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-brand hover:underline"
            >
              <Video aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Revisar guiones de demostración</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
