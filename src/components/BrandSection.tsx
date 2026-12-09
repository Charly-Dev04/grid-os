"use client";

import React, { useState } from "react";
import { BRAND_COLORS } from "@/lib/grid-data";
import {
  Download,
  Copy,
  Check,
  FileText,
  ShieldCheck,
  Ban,
} from "lucide-react";

interface BrandSectionProps {
  onNotify: (msg: string) => void;
}

export function BrandSection({ onNotify }: BrandSectionProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  function handleCopyHex(hex: string, name: string) {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    onNotify(`Color ${name} (${hex}) copiado`);
    setTimeout(() => setCopiedHex(null), 1800);
  }

  return (
    <div className="space-y-6">
      {/* Manual PDF Banner */}
      <section className="flex flex-col gap-4 rounded-2xl bg-surface ring-1 ring-brand/30 p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-ink">
            Manual de Identidad de Marca — Grid.mx (PDF oficial)
          </h3>
          <p className="text-sm text-ink-muted">
            Documento de 3 páginas con posicionamiento de Consultoría
            Tecnológica, soluciones, logos, paleta y reglas visuales.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="/brand/MANUAL-DE-MARCA-GRIDMX.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-elevated px-4 py-2.5 text-sm font-medium text-ink hover:border-brand/60 transition-colors"
          >
            <FileText aria-hidden="true" className="h-4 w-4 text-brand" />
            <span>Abrir PDF</span>
          </a>
          <a
            href="/brand/MANUAL-DE-MARCA-GRIDMX.pdf"
            download="MANUAL-DE-MARCA-GRIDMX.pdf"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-black hover:bg-brand-strong transition-colors"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            <span>Descargar Manual</span>
          </a>
        </div>
      </section>

      {/* Official Logos */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-ink">
                Avatar oficial (1:1)
              </h4>
              <p className="text-xs text-ink-muted">
                Foto de perfil para Instagram (@gridmx_), WhatsApp Business y
                Favicon.
              </p>
            </div>
            <a
              href="/brand/gridmx-avatar-oficial.jpg"
              download="gridmx-avatar-oficial.jpg"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[12px] bg-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-brand/60 transition-colors"
            >
              <Download
                aria-hidden="true"
                className="h-3.5 w-3.5 text-brand"
              />
              <span>Descargar</span>
            </a>
          </div>
          <div className="flex h-52 items-center justify-center rounded-[10px] border border-transparent bg-canvas p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/gridmx-avatar-oficial.jpg"
              alt="Avatar oficial cuadrado de Grid.mx"
              width={176}
              height={176}
              loading="lazy"
              className="max-h-44 w-auto rounded-lg object-contain"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-ink">
                Logo horizontal oficial (16:9)
              </h4>
              <p className="text-xs text-ink-muted">
                Encabezado de cotizaciones, sitio web gridmx.net, presentaciones
                y contratos.
              </p>
            </div>
            <a
              href="/brand/gridmx-horizontal-oficial.jpg"
              download="gridmx-horizontal-oficial.jpg"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[12px] bg-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-brand/60 transition-colors"
            >
              <Download
                aria-hidden="true"
                className="h-3.5 w-3.5 text-brand"
              />
              <span>Descargar</span>
            </a>
          </div>
          <div className="flex h-52 items-center justify-center rounded-[10px] border border-transparent bg-canvas p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/gridmx-horizontal-oficial.jpg"
              alt="Logo horizontal oficial de Grid.mx"
              width={312}
              height={176}
              loading="lazy"
              className="max-h-44 w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      </section>

      {/* Color Swatches */}
      <section className="rounded-2xl bg-surface p-5">
        <h4 className="text-base font-semibold text-ink">
          Paleta de color oficial (clic para copiar HEX)
        </h4>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {BRAND_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              aria-label={`Copiar código de color ${c.name} ${c.hex}`}
              onClick={() => handleCopyHex(c.hex, c.name)}
              className="group overflow-hidden rounded-xl border border-subtle bg-canvas text-left hover:border-brand/60 transition-colors"
            >
              <div
                className="h-16 w-full border-b border-subtle"
                style={{ backgroundColor: c.hex }}
              />
              <div className="p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    {c.name}
                  </span>
                  {copiedHex === c.hex ? (
                    <Check
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-brand"
                    />
                  ) : (
                    <Copy
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-ink-muted group-hover:text-ink"
                    />
                  )}
                </div>
                <p className="text-xs font-mono-num text-brand">{c.hex}</p>
                <p className="text-xs text-ink-muted leading-snug">{c.usage}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Positioning Guardrails */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-surface p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-brand">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Qué SÍ comunica públicamente Grid.mx</span>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-ink-secondary">
            <li>• Diagnósticos tecnológicos para negocios y PyMEs.</li>
            <li>• Auditorías de inventario en minutos para tiendas Eleventa.</li>
            <li>• Puntos de venta que no se caen cuando falla el internet.</li>
            <li>• Control de membresías y vencimientos en gimnasios.</li>
            <li>• Sistemas a la medida respaldados por operación real (OLT).</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-surface p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-400">
            <Ban aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Qué queda fuera de la marca pública</span>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-ink-secondary">
            <li>• Formateo, limpieza o reparación de laptops domésticas.</li>
            <li>• Armado de PCs gamer en el feed de @gridmx_.</li>
            <li>• Páginas web genéricas baratas peleadas por precio.</li>
            <li>
              • Pantallas internas o datos confidenciales de OLT Envíos.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
