import { getAvance, isPrograma, type Programa } from "@/lib/co2e-db";

export const runtime = "nodejs";
// Datos en vivo: no cachear la respuesta.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);

  const progParam = url.searchParams.get("prog") ?? "EVH";
  const prog: Programa = isPrograma(progParam) ? progParam : "EVH";

  try {
    const avance = await getAvance(prog);
    return Response.json(
      { prog, ...avance },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("Error consultando el avance acumulado:", e);
    return Response.json(
      { error: "No se pudo obtener el avance." },
      { status: 500 },
    );
  }
}
