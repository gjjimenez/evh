import {
  calcularToneladas,
  getAportacionesPorAportante,
  getConfiguracion,
  getNumAportaciones,
  isPrograma,
  type Programa,
} from "@/lib/co2e-db";

export const runtime = "nodejs";
// Datos en vivo: no cachear la respuesta.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);

  const progParam = url.searchParams.get("prog") ?? "EVH";
  const prog: Programa = isPrograma(progParam) ? progParam : "EVH";

  const yearParam = url.searchParams.get("year");
  const year = yearParam && /^\d{4}$/.test(yearParam) ? Number(yearParam) : undefined;

  try {
    const [aportes, config, numAportaciones] = await Promise.all([
      getAportacionesPorAportante(prog, year),
      getConfiguracion(prog),
      getNumAportaciones(prog, year),
    ]);
    // Toneladas CO2-e compensadas por aportante (derivadas del monto en MXN).
    const data = aportes.map((a) => ({
      ...a,
      toneladas: calcularToneladas(a.monto, config),
    }));
    return Response.json(
      { prog, year: year ?? null, numAportaciones, data },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("Error consultando aportaciones por aportante:", e);
    return Response.json(
      { error: "No se pudieron obtener las aportaciones." },
      { status: 500 },
    );
  }
}
