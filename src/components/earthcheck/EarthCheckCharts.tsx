"use client";

import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";

type ChartLabels = {
  energia: string;
  agua: string;
  habitat: string;
  gei: string;
  residuos: string;
  verdes: string;
  referencia: string;
  mejorPractica: string;
};

/* ─────────────────────────────────────────────
   DATOS REALES LEÍDOS DE LA IMAGEN (años 2004-2018)
   ───────────────────────────────────────────── */

const YEARS = [2004,2005,2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018];

// GJ / persona  — primer año muy alto (línea base), luego baja
const energiaVals = [146.7, 93.5, 38.2, 35.4, 30.1, 28.5, 17.2, 45.4, 49.5, 48.5, 55.8, 47.5, 34.7, 36.1, 16.5];
// kL / persona  — oscila 100-135, con pico alto en 2005 (190.8)
const aguaVals    = [109.0, 190.8, 105.6, 112.7, 111.8, 116.0, 114.8, 115.6, 110.8, 100.0, 120.9, 126.5, 131.5, 110.5, 110.0];
// % hábitat conservado — alto (78-79%) hasta 2013, luego baja drásticamente
const habitatVals = [79, 78, 78, 78, 79, 79, 78, 79, 80, 79, 17, 12, 11, 11, 11];
// tCO2-e / persona
const geiVals     = [3.6, 2.2, 3.1, 2.4, 2.5, 2.2, 2.7, 7.6, 7.3, 2.9, 2.8, 4.5, 3.2, 2.6, 1.8];
// m³ / persona  — inicio negativo (recuperación), pico en 2005, luego se estabiliza
const residuosVals= [-0.37, 0.79, 0.21, 0.27, 0.23, 0.25, 0.16, 0.11, 0.15, 0.17, 0.20, 0.26, 0.28, 0.28, 0.24];
// % espacios verdes — decrece de ~82% a 15.7%
const verdesVals  = [82, 74, 68, 62, 55, 50, 45, 38, 32, 28, 22, 18, 16, 15.7, 15.7];

function mkData(vals: number[]) {
  return YEARS.map((y, i) => ({ year: String(y), v: vals[i] }));
}

const energiaData  = mkData(energiaVals);
const aguaData     = mkData(aguaVals);
const habitatData  = mkData(habitatVals);
const geiData      = mkData(geiVals);
const residuosData = mkData(residuosVals);
const verdesData   = mkData(verdesVals);

/* ─────────────────────────────────────────────
   COMPONENTE DE CADA GRÁFICA
   ───────────────────────────────────────────── */

const BAR_BASE      = "#4EADD4";
const BAR_HIGHLIGHT = "#2986B8";

interface ChartBlockProps {
  title: string;
  data: { year: string; v: number }[];
  unit: string;
  referencia: number;
  mejorPractica: number;
  refLabel: string;
  mpLabel: string;
  domain?: [number | "auto", number | "auto"];
  note?: string;
}

function ChartBlock({
  title, data, unit, referencia, mejorPractica,
  refLabel, mpLabel, domain, note,
}: ChartBlockProps) {
  const maxVal = Math.max(...data.map((d) => d.v));

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-green-100">
      <h3 className="text-sm font-semibold text-[#2986B8] mb-1">{title}</h3>
      {note && (
        <p className="text-[10px] text-[#6BBF00] font-semibold mb-2">{note}</p>
      )}
      <ResponsiveContainer width="100%" height={200}>
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 4, bottom: 30, left: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 8, fill: "#999" }}
            axisLine={false}
            tickLine={false}
            angle={-45}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            tick={{ fontSize: 8, fill: "#999" }}
            axisLine={false}
            tickLine={false}
            label={{
              value: unit,
              angle: -90,
              position: "insideLeft",
              offset: 12,
              style: { fontSize: 8, fill: "#bbb" },
            }}
            domain={domain}
            width={42}
          />
          <Tooltip
            contentStyle={{
              fontSize: 11,
              borderRadius: 8,
              border: "none",
              boxShadow: "0 2px 12px rgba(0,0,0,0.12)",
            }}
            formatter={(v) => [`${v} ${unit}`, ""]}
            labelStyle={{ color: "#1C2B1A", fontWeight: 600 }}
          />
          <Bar dataKey="v" radius={[2, 2, 0, 0]} maxBarSize={16}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.v >= maxVal * 0.55 ? BAR_HIGHLIGHT : BAR_BASE}
              />
            ))}
          </Bar>
          <ReferenceLine
            y={referencia}
            stroke="#E8C840"
            strokeWidth={1.5}
            strokeDasharray="5 3"
          />
          <ReferenceLine
            y={mejorPractica}
            stroke="#6BBF00"
            strokeWidth={1.5}
            strokeDasharray="5 3"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ─────────────────────────────────────────────
   EXPORT PRINCIPAL
   ───────────────────────────────────────────── */

export function EarthCheckCharts({ labels }: { labels: ChartLabels }) {
  const r  = labels.referencia;
  const mp = labels.mejorPractica;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <ChartBlock
        title={labels.energia}
        data={energiaData}
        unit="GJ / persona"
        referencia={30}
        mejorPractica={18}
        refLabel={r}
        mpLabel={mp}
        note="Energía Eléctrica Limpia 100%"
      />
      <ChartBlock
        title={labels.agua}
        data={aguaData}
        unit="kL / persona"
        referencia={120}
        mejorPractica={100}
        refLabel={r}
        mpLabel={mp}
        domain={[90, "auto"]}
      />
      <ChartBlock
        title={labels.habitat}
        data={habitatData}
        unit="%"
        referencia={25}
        mejorPractica={10}
        refLabel={r}
        mpLabel={mp}
        domain={[0, 100]}
      />
      <ChartBlock
        title={labels.gei}
        data={geiData}
        unit="tCO2-e / persona"
        referencia={2.0}
        mejorPractica={0.5}
        refLabel={r}
        mpLabel={mp}
        domain={[0, "auto"]}
      />
      <ChartBlock
        title={labels.residuos}
        data={residuosData}
        unit="m³ / persona"
        referencia={0.25}
        mejorPractica={0.10}
        refLabel={r}
        mpLabel={mp}
        domain={[-0.5, "auto"]}
      />
      <ChartBlock
        title={labels.verdes}
        data={verdesData}
        unit="%"
        referencia={40}
        mejorPractica={20}
        refLabel={r}
        mpLabel={mp}
        domain={[0, 100]}
      />
    </div>
  );
}

/* Leyenda compartida */
export function ChartLegend({ labels }: { labels: ChartLabels }) {
  return (
    <div className="flex flex-wrap items-center gap-6 mt-4 text-xs text-gray-500">
      <span className="flex items-center gap-2">
        <svg width="24" height="8">
          <line x1="0" y1="4" x2="24" y2="4" stroke="#E8C840" strokeWidth="2" strokeDasharray="5 3" />
        </svg>
        {labels.referencia}
      </span>
      <span className="flex items-center gap-2">
        <svg width="24" height="8">
          <line x1="0" y1="4" x2="24" y2="4" stroke="#6BBF00" strokeWidth="2" strokeDasharray="5 3" />
        </svg>
        {labels.mejorPractica}
      </span>
    </div>
  );
}
