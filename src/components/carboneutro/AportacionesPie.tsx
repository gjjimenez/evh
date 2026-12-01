"use client";

// Componente solo-cliente: Highcharts (y su módulo 3D) tocan el DOM, por eso se
// carga vía next/dynamic con ssr:false desde AportacionesChart.
import { useMemo } from "react";
import Highcharts from "highcharts";
import "highcharts/highcharts-3d";
import HighchartsReact from "highcharts-react-official";

// Highcharts sanitiza el HTML de las etiquetas (AST) y por defecto bloquea las
// URLs `data:` en <img src>. Las permitimos para poder pintar el logo del aportante.
if (Highcharts.AST && !Highcharts.AST.allowedReferences.includes("data:")) {
  Highcharts.AST.allowedReferences.push("data:");
}

export interface Slice {
  name: string;
  value: number;
  color: string;
  logoUrl?: string;
}

export default function AportacionesPie({
  slices,
  valueFormatter,
}: {
  slices: Slice[];
  /** Si se pasa, la etiqueta externa muestra también el valor: "Nombre, 315, 56%". */
  valueFormatter?: (value: number) => string;
}) {
  // nombre → logo (data URL), para leerlo en el formatter por closure.
  const logoByName = useMemo(() => {
    const m: Record<string, string | undefined> = {};
    for (const s of slices) m[s.name] = s.logoUrl;
    return m;
  }, [slices]);

  // El cambio de modo (etiquetas externas ↔ % dentro) lo maneja el propio
  // `responsive.rules` de Highcharts (en sitio, sin re-render de React).
  const options: Highcharts.Options = useMemo(
    () => ({
      chart: {
        type: "pie",
        backgroundColor: "transparent",
        reflow: true,
        height: "46%",
        spacing: [6, 6, 6, 6],
        options3d: { enabled: true, alpha: 50, beta: 0 },
      },
      title: { text: undefined },
      credits: { enabled: false },
      tooltip: {
        pointFormatter(this: Highcharts.Point) {
          const pct = Math.round(this.percentage ?? 0);
          return `<b>${pct}%</b>`;
        },
      },
      plotOptions: {
        pie: {
          depth: 45,
          size: "115%",
          center: ["50%", "47%"],
          allowPointSelect: true,
          cursor: "pointer",
          // Modo ANCHO: etiqueta externa con logo + nombre + % y línea (conector).
          dataLabels: {
            enabled: true,
            useHTML: true,
            distance: 10,
            connectorWidth: 1,
            connectorColor: "#c9ced6",
            softConnector: true,
            formatter(this: Highcharts.Point) {
              const logo = logoByName[this.name];
              const img = logo
                ? `<img src="${logo}" alt="" style="height:24px;width:auto;max-width:88px;display:block;margin:0 auto 2px;object-fit:contain" />`
                : "";
              const pct = Math.round(this.percentage ?? 0);
              const value =
                valueFormatter && typeof this.y === "number"
                  ? `${valueFormatter(this.y)}, `
                  : "";
              return `<div style="width:90px;white-space:normal;text-align:center;font-size:10px;line-height:1.2;color:#1C2B1A">${img}<span style="font-weight:600">${this.name}</span><br/>${value}${pct}%</div>`;
            },
          },
        },
      },
      legend: { enabled: false },
      series: [
        {
          type: "pie",
          name: "Aportación",
          data: slices.map((s) => ({ name: s.name, y: s.value, color: s.color })),
        },
      ],
      // Modo ANGOSTO (chart ≤ 560px): % dentro del pastel; el logo+nombre van en
      // la leyenda HTML (alineada por container query al mismo ancho).
      responsive: {
        rules: [
          {
            condition: { maxWidth: 560 },
            chartOptions: {
              chart: { height: "64%" },
              plotOptions: {
                pie: {
                  size: "120%",
                  center: ["50%", "48%"],
                  dataLabels: {
                    useHTML: false,
                    distance: -38,
                    connectorWidth: 0,
                    format: "{point.percentage:.0f}%",
                    style: {
                      color: "#ffffff",
                      fontSize: "14px",
                      fontWeight: "bold",
                      textOutline: "none",
                    },
                  },
                },
              },
            },
          },
        ],
      },
    }),
    [slices, logoByName, valueFormatter],
  );

  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={options}
      containerProps={{ style: { width: "100%" } }}
    />
  );
}
