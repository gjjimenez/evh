"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { Slice } from "./AportacionesPie";

// Highcharts y su módulo 3D tocan el DOM → cargar solo en cliente (sin SSR).
const AportacionesPie = dynamic(() => import("./AportacionesPie"), {
  ssr: false,
});

interface Aporte {
  nombre: string;
  monto: number;
  /** Toneladas CO2-e compensadas (calculadas en el servidor desde el monto). */
  toneladas: number;
  logoUrl?: string;
}

/** Textos ya traducidos (resueltos en el servidor desde i18n) — server-first. */
interface ChartLabels {
  title: string;
  subtitle: string;
  /** Unidad de medida mostrada bajo el subtítulo (ej. "Toneladas"). */
  unitLabel: string;
  unit: string;
  loading: string;
  loadError: string;
  empty: string;
}

// Colores por aportante (azul primero, como en la gráfica de referencia).
const APORTANTE_COLORS = [
  "#589bd1",
  "#e87c33",
  "#70AD47",
  "#FFC000",
  "#A5A5A5",
  "#9E480E",
  "#264478",
  "#5B9BD5",
];

const fmtToneladas = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 2,
});

export function ToneladasChart({
  prog = "EVH",
  year,
  labels,
}: {
  prog?: "EVH" | "GRM";
  /** Si se omite, suma todo el histórico (acumulado). */
  year?: number;
  /** Textos traducidos (resueltos en el servidor). */
  labels: ChartLabels;
}) {
  const [data, setData] = useState<Aporte[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError(false);
    const url = `/api/aportaciones?prog=${prog}${year ? `&year=${year}` : ""}`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json: { data: Aporte[] }) => {
        if (!cancelled) setData(json.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [prog, year]);

  // Rebanadas: una por aportante con toneladas > 0 (si la configuración del
  // programa está incompleta, el cálculo devuelve 0 y se muestra "empty").
  const slices: Slice[] = useMemo(() => {
    const items = (data ?? []).filter((d) => d.toneladas > 0);
    return items.map((d, i) => ({
      name: d.nombre,
      value: d.toneladas,
      color: APORTANTE_COLORS[i % APORTANTE_COLORS.length],
      logoUrl: d.logoUrl,
    }));
  }, [data]);

  const sum = slices.reduce((s, x) => s + x.value, 0);

  return (
    <div className="overflow-hidden bg-white rounded-2xl shadow-md border border-green-100/60 p-5 sm:p-7">
      {/* Mismo contexto de container query que AportacionesChart para que el
          pastel cambie de modo (etiquetas externas ↔ % dentro) en sincronía. */}
      <div className="aporta-cq">
        {/* Encabezado: título + subtítulo centrados */}
        <div className="mb-2 text-center">
          <h3 className="font-heading font-bold text-[#1C2B1A] text-lg sm:text-xl leading-tight">
            {labels.title}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">{labels.subtitle}</p>
          <p className="text-sm text-gray-500 font-bold">
            {slices.length > 0 ? `${fmtToneladas.format(sum)} ` : ""}
            {labels.unitLabel}
          </p>
        </div>

        {/* Gráfica (pastel 3D con nombre, toneladas y %) */}
        <div className="relative w-full min-h-[180px]">
          {error ? (
            <div className="absolute inset-0 grid place-items-center text-center text-sm text-gray-400">
              {labels.loadError}
            </div>
          ) : data === null ? (
            <div className="absolute inset-0 grid place-items-center text-sm text-gray-400">
              {labels.loading}
            </div>
          ) : slices.length === 0 ? (
            <div className="absolute inset-0 grid place-items-center text-center text-sm text-gray-400">
              {labels.empty}
            </div>
          ) : (
            <AportacionesPie
              slices={slices}
              valueFormatter={(v) => fmtToneladas.format(v)}
            />
          )}
        </div>

        {/* Leyenda HTML (nombre + toneladas + %); el logo solo en modo angosto. */}
        {slices.length > 0 && (
          <div className="aporta-legend mt-4 flex flex-col items-center gap-2">
            {slices.map((s, i) => {
              const pct = sum ? Math.round((s.value / sum) * 100) : 0;
              return (
                <div
                  key={i}
                  className="flex items-center gap-2 max-w-full min-w-0 text-xs sm:text-sm text-[#1C2B1A]"
                >
                  {s.logoUrl && (
                    // Logo del aportante; oculto por CSS (@container) en modo ancho,
                    // donde el logo ya va en la etiqueta del pastel.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.logoUrl}
                      alt=""
                      className="aporta-legend-logo h-7 w-auto max-w-[70px] object-contain shrink-0"
                    />
                  )}
                  <span
                    className="inline-block w-3 h-3 rounded-full shrink-0"
                    style={{ background: s.color }}
                  />
                  <span className="min-w-0 break-words">
                    <span className="font-medium">{s.name}</span> —{" "}
                    {fmtToneladas.format(s.value)} {labels.unit} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
