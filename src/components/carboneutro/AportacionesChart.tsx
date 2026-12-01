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
  logoUrl?: string;
}

/** Textos ya traducidos (resueltos en el servidor desde i18n) — server-first. */
interface ChartLabels {
  title: string;
  /** Unidad de medida mostrada bajo el título (ej. "Aportaciones"). */
  unitLabel: string;
  loading: string;
  loadError: string;
  empty: string;
  goal: string;
  remaining: string;
}

// Colores por aportante (distintos entre sí para cuando haya varios).
const APORTANTE_COLORS = [
  "#e87c33",
  "#589bd1",
  "#70AD47",
  "#FFC000",
  "#A5A5A5",
  "#9E480E",
  "#264478",
  "#5B9BD5",
];
// Color de "falta para la meta" (lo que falta por aportar).
const FALTA_COLOR = "#589bd1";

const fmtMoneda = new Intl.NumberFormat("es-MX", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const fmtEntero = new Intl.NumberFormat("es-MX");

export function AportacionesChart({
  prog = "EVH",
  year,
  meta,
  currentYear,
  labels,
}: {
  prog?: "EVH" | "GRM";
  /** Si se omite, suma todo el histórico (acumulado). */
  year?: number;
  /** Meta a alcanzar; el pastel representa el 100% = meta. */
  meta?: number;
  /** Año en curso para el título (resuelto en el servidor). */
  currentYear: number;
  /** Textos traducidos (resueltos en el servidor). */
  labels: ChartLabels;
}) {
  const [data, setData] = useState<Aporte[] | null>(null);
  const [numAportaciones, setNumAportaciones] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setNumAportaciones(null);
    setError(false);
    const url = `/api/aportaciones?prog=${prog}${year ? `&year=${year}` : ""}`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json: { data: Aporte[]; numAportaciones?: number }) => {
        if (cancelled) return;
        setData(json.data ?? []);
        setNumAportaciones(
          typeof json.numAportaciones === "number" ? json.numAportaciones : null,
        );
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [prog, year]);

  // Rebanadas: una por aportante (su logo va en la etiqueta del pastel).
  const slices: Slice[] = useMemo(() => {
    const items = data ?? [];
    const total = items.reduce((s, d) => s + d.monto, 0);
    const arr: Slice[] = items.map((d, i) => ({
      name: d.nombre,
      value: d.monto,
      color: APORTANTE_COLORS[i % APORTANTE_COLORS.length],
      logoUrl: d.logoUrl,
    }));
    if (meta && meta > total) {
      arr.push({
        name: labels.remaining,
        value: meta - total,
        color: FALTA_COLOR,
      });
    }
    return arr;
  }, [data, meta, labels.remaining]);

  const sum = slices.reduce((s, x) => s + x.value, 0);

  return (
    <div className="overflow-hidden bg-white rounded-2xl shadow-md border border-green-100/60 p-5 sm:p-7">
      {/* `aporta-cq` es el contexto de container query: su ancho = ancho del
          chart, así el modo del pastel (responsive.rules de Highcharts) y el
          logo de la leyenda (CSS @container) se sincronizan sin JS. */}
      <div className="aporta-cq">
        {/* Encabezado: título centrado con el año en curso */}
        <div className="mb-2 text-center">
          <h3 className="font-heading font-bold text-[#1C2B1A] text-lg sm:text-xl leading-tight">
            {labels.title}
          </h3>
          <p className="text-sm text-gray-500 font-bold mt-0.5">
            {numAportaciones !== null
              ? `${fmtEntero.format(numAportaciones)} `
              : ""}
            {labels.unitLabel}
          </p>
          {meta ? (
            <p className="text-xs text-gray-500 mt-0.5">
              {labels.goal}: ${fmtMoneda.format(meta)}
            </p>
          ) : null}
        </div>

        {/* Gráfica (solo el pastel) */}
        <div className="relative w-full min-h-[180px]">
          {error ? (
            <div className="absolute inset-0 grid place-items-center text-center text-sm text-gray-400">
              {labels.loadError}
            </div>
          ) : data === null ? (
            <div className="absolute inset-0 grid place-items-center text-sm text-gray-400">
              {labels.loading}
            </div>
          ) : data.length === 0 ? (
            <div className="absolute inset-0 grid place-items-center text-center text-sm text-gray-400">
              {labels.empty}
            </div>
          ) : (
            <AportacionesPie slices={slices} />
          )}
        </div>

        {/* Leyenda HTML (nombre + %); el logo solo se ve en modo angosto. */}
        {data && data.length > 0 && (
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
                    <span className="font-medium">{s.name}</span> ({pct}%)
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
