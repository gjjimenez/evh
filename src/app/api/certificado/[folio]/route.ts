import { promises as fs } from "node:fs";
import path from "node:path";
import {
  getAportacionParaCertificado,
  isPrograma,
  PROGRAMAS,
  type Programa,
} from "@/lib/co2e-db";
import { generarCertificadoPdf } from "@/lib/certificado";

export const runtime = "nodejs";

/** Convierte un data URL (logo del aportante) en bytes para pdf-lib. */
function dataUrlToBytes(dataUrl?: string): Uint8Array | undefined {
  if (!dataUrl) return undefined;
  const m = /^data:[^;]+;base64,([\s\S]+)$/.exec(dataUrl);
  if (!m) return undefined;
  return new Uint8Array(Buffer.from(m[1], "base64"));
}

/** Lee el logo del programa desde public/certificado/{evh|grm}.{png|jpg} si existe. */
async function readProgramaLogo(prog: string): Promise<Uint8Array | undefined> {
  for (const ext of ["png", "jpg", "jpeg"]) {
    try {
      const p = path.join(
        process.cwd(),
        "public",
        "certificado",
        `${prog.toLowerCase()}.${ext}`,
      );
      return new Uint8Array(await fs.readFile(p));
    } catch {
      /* archivo no encontrado, probar siguiente extensión */
    }
  }
  return undefined;
}

export async function GET(
  req: Request,
  ctx: { params: Promise<{ folio: string }> },
) {
  // El programa (EVH | GRM) viaja en la URL (?prog=...) para que el certificado
  // sea self-contained y sepamos en qué base de datos buscar.
  const progParam = new URL(req.url).searchParams.get("prog") ?? "";
  if (!isPrograma(progParam)) {
    return new Response("Programa inválido (usa ?prog=EVH o ?prog=GRM)", {
      status: 400,
    });
  }
  const prog: Programa = progParam;

  const { folio: folioParam } = await ctx.params;
  const folio = decodeURIComponent(folioParam).trim();
  if (!folio) return new Response("Folio requerido", { status: 400 });

  let data;
  try {
    data = await getAportacionParaCertificado(folio, prog);
  } catch (e) {
    console.error("Error consultando aportación:", e);
    return new Response("Error al consultar la aportación", { status: 500 });
  }
  if (!data) return new Response("Aportación no encontrada", { status: 404 });

  const programaNombre =
    PROGRAMAS.find((p) => p.value === prog)?.nombre ?? prog;

  const pdf = await generarCertificadoPdf({
    folio: data.folio,
    fecha: data.fecha,
    nombre: data.nombre,
    evento: data.evento,
    resortLogo: dataUrlToBytes(data.aportanteLogoUrl),
    programaLogo: await readProgramaLogo(prog),
    programaNombre,
  });

  const nombreArchivo = data.folio || "certificado";
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="certificado-${nombreArchivo}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
