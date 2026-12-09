"use client";

import React, { useState } from "react";
import {
  HighlightItem,
  OFFICIAL_INSTAGRAM_BIO,
  ReelItem,
  ReelStatus,
  SOLUTIONS,
  SolutionKey,
} from "@/lib/grid-data";
import { Copy, Check, Plus, CheckSquare, Square } from "lucide-react";

interface ContentSectionProps {
  reels: ReelItem[];
  highlights: HighlightItem[];
  onChangeReelStatus: (id: string, status: ReelStatus) => void;
  onAddReel: (reel: ReelItem) => void;
  onToggleHighlight: (id: string) => void;
  onNotify: (msg: string) => void;
}

const STATUS_META: Record<ReelStatus, { label: string; style: string }> = {
  guion: {
    label: "Guion listo",
    style: "bg-elevated text-ink-secondary border-subtle",
  },
  grabado: {
    label: "Grabado",
    style: "bg-sky-500/15 text-sky-300 border-sky-500/35",
  },
  editado: {
    label: "Editado",
    style: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  },
  publicado: {
    label: "Publicado",
    style: "bg-brand/15 text-brand border-brand/45",
  },
};

export function ContentSection({
  reels,
  highlights,
  onChangeReelStatus,
  onAddReel,
  onToggleHighlight,
  onNotify,
}: ContentSectionProps) {
  const [copiedBio, setCopiedBio] = useState(false);
  const [copiedReelId, setCopiedReelId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSol, setNewSol] = useState<SolutionKey>("eleventa");
  const [newHook, setNewHook] = useState("");
  const [newDemo, setNewDemo] = useState("");
  const [newCta, setNewCta] = useState("");
  const [newKeyword, setNewKeyword] = useState("ELEVENTA");

  function copyBio() {
    navigator.clipboard.writeText(OFFICIAL_INSTAGRAM_BIO);
    setCopiedBio(true);
    onNotify("Bio oficial copiada al portapapeles");
    setTimeout(() => setCopiedBio(false), 2000);
  }

  function copyReelScript(r: ReelItem) {
    const text = `Reel #${r.number}: ${r.title}\n\nGancho (0–3s): ${r.hook}\n\nDemostración (3–22s): ${r.demo}\n\nLlamado a la acción: ${r.cta}`;
    navigator.clipboard.writeText(text);
    setCopiedReelId(r.id);
    onNotify(`Guion del Reel #${r.number} copiado`);
    setTimeout(() => setCopiedReelId(null), 2000);
  }

  function handleCreateReel(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newHook.trim()) return;
    onAddReel({
      id: `reel-${Date.now()}`,
      number: reels.length + 1,
      title: newTitle.trim(),
      solution: newSol,
      hook: newHook.trim(),
      demo: newDemo.trim(),
      cta:
        newCta.trim() ||
        `Comenta ${newKeyword} y agenda un diagnóstico gratis.`,
      keyword: newKeyword.trim().toUpperCase() || "INFO",
      status: "guion",
    });
    setNewTitle("");
    setNewHook("");
    setNewDemo("");
    setNewCta("");
    setShowNewForm(false);
  }

  return (
    <div className="space-y-6">
      {/* Top Row: Official Bio + 4 Highlights Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="bio-heading"
          className="lg:col-span-6 rounded-2xl bg-surface p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 id="bio-heading" className="text-base font-semibold text-ink">
                  Bio oficial de Instagram (@gridmx_)
                </h3>
                <p className="text-xs text-ink-muted">
                  Posicionamiento de Consultoría Tecnológica listo para pegar.
                </p>
              </div>
              <button
                type="button"
                onClick={copyBio}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-xs font-semibold text-black hover:bg-brand-strong transition-colors"
              >
                {copiedBio ? (
                  <>
                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Copiada</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Copiar Bio</span>
                  </>
                )}
              </button>
            </div>

            <pre className="mt-4 whitespace-pre-wrap rounded-[10px] border border-transparent bg-elevated p-4 font-sans text-sm leading-relaxed text-ink">
              {OFFICIAL_INSTAGRAM_BIO}
            </pre>
          </div>

          <p className="mt-3 text-xs text-ink-muted">
            Foto de perfil recomendada: usa{" "}
            <strong className="text-ink">gridmx-avatar-oficial.jpg</strong>{" "}
            (solo el isotipo G con &gt;_ sin texto pequeño).
          </p>
        </section>

        <section
          aria-labelledby="highlights-heading"
          className="lg:col-span-6 rounded-2xl bg-surface p-5"
        >
          <h3
            id="highlights-heading"
            className="text-base font-semibold text-ink"
          >
            Las 4 Historias Destacadas (Highlights)
          </h3>
          <p className="text-xs text-ink-muted">
            Elimina destacadas antiguas de formateo o PCs y deja únicamente
            estas cuatro:
          </p>

          <div className="mt-4 space-y-2.5">
            {highlights.map((hl) => (
              <button
                key={hl.id}
                type="button"
                aria-pressed={hl.done}
                onClick={() => onToggleHighlight(hl.id)}
                className="flex min-h-12 w-full items-start gap-3 rounded-[12px] bg-elevated p-3 text-left hover:border-strong transition-colors"
              >
                {hl.done ? (
                  <CheckSquare
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  />
                ) : (
                  <Square
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                  />
                )}
                <div className="min-w-0">
                  <span
                    className={`text-sm font-semibold ${
                      hl.done ? "line-through text-ink-muted" : "text-ink"
                    }`}
                  >
                    {hl.name}
                  </span>
                  <p className="text-xs text-ink-muted">{hl.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Reels Studio */}
      <section aria-labelledby="reels-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="reels-heading" className="text-lg font-bold text-ink">
              Guiones de Reels (25 a 35 segundos desde tu escritorio)
            </h3>
            <p className="text-xs text-ink-muted">
              Graba pantalla real del sistema funcionando. Nunca empieces con
              “Hola, somos Grid.mx”; abre directo con el problema.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showNewForm}
            onClick={() => setShowNewForm(!showNewForm)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-subtle bg-surface px-3.5 py-2 text-sm font-medium text-ink hover:border-brand/60 transition-colors"
          >
            <Plus aria-hidden="true" className="h-4 w-4 text-brand" />
            <span>Nuevo guion de Reel</span>
          </button>
        </div>

        {showNewForm && (
          <form
            onSubmit={handleCreateReel}
            className="rounded-2xl bg-surface ring-1 ring-brand/30 p-5 space-y-3.5"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="new-reel-title"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Título interno del Reel *
                </label>
                <input
                  id="new-reel-title"
                  type="text"
                  required
                  autoComplete="off"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej. Corte de caja exacto en 10 segundos…"
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="new-reel-solution"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Solución
                </label>
                <select
                  id="new-reel-solution"
                  value={newSol}
                  onChange={(e) => setNewSol(e.target.value as SolutionKey)}
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                >
                  <option value="eleventa">Auditor Eleventa</option>
                  <option value="pos">Grid POS</option>
                  <option value="gym">GymDesk</option>
                  <option value="medida">Sistema a la Medida</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="new-reel-hook"
                className="block text-xs font-medium text-ink-secondary"
              >
                Gancho verbal y visual (0 a 3 seg) *
              </label>
              <input
                id="new-reel-hook"
                type="text"
                required
                autoComplete="off"
                value={newHook}
                onChange={(e) => setNewHook(e.target.value)}
                placeholder="Pregunta o dolor directo del dueño de negocio…"
                className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label
                htmlFor="new-reel-demo"
                className="block text-xs font-medium text-ink-secondary"
              >
                Demostración en pantalla (3 a 22 seg)
              </label>
              <textarea
                id="new-reel-demo"
                rows={2}
                value={newDemo}
                onChange={(e) => setNewDemo(e.target.value)}
                placeholder="Qué vas a mostrar en tu monitor o celular…"
                className="mt-1 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="new-reel-cta"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Llamado a la acción (22 a 30 seg)
                </label>
                <input
                  id="new-reel-cta"
                  type="text"
                  autoComplete="off"
                  value={newCta}
                  onChange={(e) => setNewCta(e.target.value)}
                  placeholder="Comenta POS y agendamos un diagnóstico gratis…"
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="new-reel-keyword"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Palabra clave DM
                </label>
                <input
                  id="new-reel-keyword"
                  type="text"
                  spellCheck={false}
                  autoComplete="off"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-[10px] border border-transparent bg-elevated px-3 py-2 text-sm text-ink font-mono-num"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="min-h-10 rounded-[12px] bg-elevated px-4 py-2 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-10 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-black hover:bg-brand-strong"
              >
                Guardar guion
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {reels.map((reel) => {
            const sol = SOLUTIONS[reel.solution];
            const st = STATUS_META[reel.status];
            return (
              <article
                key={reel.id}
                className="flex flex-col justify-between rounded-2xl bg-surface p-5 space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-elevated border border-subtle px-2 py-0.5 text-xs font-semibold text-ink-secondary font-mono-num">
                        Reel #{reel.number}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${sol.badgeClass}`}
                      >
                        {sol.shortLabel}
                      </span>
                    </div>

                    <div>
                      <label
                        htmlFor={`reel-status-${reel.id}`}
                        className="sr-only"
                      >
                        Estado de producción del Reel #{reel.number}
                      </label>
                      <select
                        id={`reel-status-${reel.id}`}
                        value={reel.status}
                        onChange={(e) =>
                          onChangeReelStatus(
                            reel.id,
                            e.target.value as ReelStatus
                          )
                        }
                        className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-semibold ${st.style}`}
                      >
                        <option value="guion" className="bg-canvas text-ink">
                          Guion listo
                        </option>
                        <option value="grabado" className="bg-canvas text-ink">
                          Grabado
                        </option>
                        <option value="editado" className="bg-canvas text-ink">
                          Editado
                        </option>
                        <option value="publicado" className="bg-canvas text-ink">
                          Publicado
                        </option>
                      </select>
                    </div>
                  </div>

                  <h4 className="text-base font-bold text-ink">{reel.title}</h4>

                  <div className="space-y-2 rounded-[10px] border border-transparent bg-elevated p-3.5 text-xs leading-relaxed">
                    <p>
                      <strong className="text-brand">Gancho (0–3s): </strong>
                      <span className="text-ink">{reel.hook}</span>
                    </p>
                    <p>
                      <strong className="text-ink-secondary">
                        Pantalla (3–22s):{" "}
                      </strong>
                      <span className="text-ink-muted">{reel.demo}</span>
                    </p>
                    <p>
                      <strong className="text-ink-secondary">
                        Cierre (22–30s):{" "}
                      </strong>
                      <span className="text-ink">{reel.cta}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-ink-muted">
                    Palabra clave:{" "}
                    <strong className="font-mono-num text-brand">
                      {reel.keyword}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyReelScript(reel)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-[12px] bg-elevated px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-strong hover:text-ink transition-colors"
                  >
                    {copiedReelId === reel.id ? (
                      <>
                        <Check
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-brand"
                        />
                        <span>Guion copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Copiar guion</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
