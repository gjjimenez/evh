import { PDFDocument, StandardFonts, rgb, type PDFImage } from "pdf-lib";

export interface CertificadoInput {
  folio: string;
  /** Fecha en formato YYYY-MM-DD (se imprime como DD/MM/YY). */
  fecha: string;
  nombre: string;
  evento?: string;
  /** Logo del resort/aportante (bytes PNG o JPG). */
  resortLogo?: Uint8Array;
  /** Logo del programa EVH/GRM (bytes PNG o JPG). */
  programaLogo?: Uint8Array;
  /** Texto de respaldo si no hay imagen del logo del programa. */
  programaNombre: string;
}

const GOLD = rgb(0.72, 0.58, 0.27);
const GOLD_SOFT = rgb(0.62, 0.52, 0.33);
const INK = rgb(0.1, 0.1, 0.12);

/** Embebe PNG o JPG detectando el tipo por los bytes mágicos. */
async function embed(pdf: PDFDocument, bytes?: Uint8Array): Promise<PDFImage | null> {
  if (!bytes || bytes.length < 4) return null;
  try {
    if (bytes[0] === 0x89 && bytes[1] === 0x50) return await pdf.embedPng(bytes);
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return await pdf.embedJpg(bytes);
    return await pdf.embedPng(bytes);
  } catch {
    return null;
  }
}

function fechaCorta(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1].slice(2)}`;
}

/** Genera el certificado de reconocimiento en PDF (A4 horizontal). */
export async function generarCertificadoPdf(
  input: CertificadoInput,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([841.89, 595.28]); // A4 horizontal
  const { width: W, height: H } = page.getSize();

  const reg = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique);

  const center = (
    text: string,
    font: typeof reg,
    size: number,
    y: number,
    color = INK,
  ) => {
    const w = font.widthOfTextAtSize(text, size);
    page.drawText(text, { x: (W - w) / 2, y, size, font, color });
  };

  // ── Marco dorado (una sola banda, como el diseño) ──────────────────
  const m = 26;
  page.drawRectangle({
    x: m,
    y: m,
    width: W - 2 * m,
    height: H - 2 * m,
    borderColor: GOLD,
    borderWidth: 11,
  });

  // ── FOLIO (arriba-izq) y FECHA (arriba-der) ────────────────────────
  const topY = H - 92;
  const folioLabel = "FOLIO: ";
  page.drawText(folioLabel, { x: 64, y: topY, size: 18, font: reg, color: GOLD });
  page.drawText(input.folio, {
    x: 64 + reg.widthOfTextAtSize(folioLabel, 18),
    y: topY,
    size: 16,
    color: INK,
  });

  const fecha = fechaCorta(input.fecha);
  const fechaLabel = "FECHA: ";
  const fechaW =
    reg.widthOfTextAtSize(fechaLabel, 18) + reg.widthOfTextAtSize(fecha, 18);
  const fechaX = W - 64 - fechaW;
  page.drawText(fechaLabel, { x: fechaX, y: topY, size: 18, font: reg, color: GOLD });
  page.drawText(fecha, {
    x: fechaX + reg.widthOfTextAtSize(fechaLabel, 18),
    y: topY,
    size: 18,
    color: INK,
  });

  // ── Nombre + evento (centro) ───────────────────────────────────────
  center(input.nombre.toUpperCase(), reg, 26, H * 0.6, INK);
  if (input.evento && input.evento.trim()) {
    center(`Evento: ${input.evento}`, reg, 20, H * 0.6 - 34, INK);
  }

  // ── Agradecimiento ES (dorado) + EN (itálica) ──────────────────────
  const tY = H * 0.43;
  center("Gracias por tu apoyo para la", reg, 20, tY + 24, GOLD_SOFT);
  center("Neutralización del Carbono de tu viaje", reg, 20, tY, GOLD_SOFT);
  center("Thank you for your support", italic, 20, tY - 34, GOLD_SOFT);
  center("by carbon neutralizing your trip", italic, 20, tY - 56, GOLD_SOFT);

  // ── Logos (abajo): resort/aportante al centro-izq, programa a la der ─
  const resort = await embed(pdf, input.resortLogo);
  const programa = await embed(pdf, input.programaLogo);

  /**
   * Dibuja una imagen ajustada DENTRO de una caja (maxW × maxH) preservando su
   * proporción —así un logo ancho (GRM) no se desborda igual que uno cuadrado
   * (EVH)—. Se ancla por su borde derecho (`right`) o centrada en `cx`.
   */
  const drawLogo = (
    img: PDFImage | null,
    opts: { cx?: number; right?: number; baseY: number; maxW: number; maxH: number },
  ) => {
    if (!img) return false;
    const scale = Math.min(opts.maxW / img.width, opts.maxH / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    const x = opts.right != null ? opts.right - w : (opts.cx ?? 0) - w / 2;
    page.drawImage(img, { x, y: opts.baseY, width: w, height: h });
    return true;
  };

  // Margen derecho seguro: dentro del borde dorado.
  const rightEdge = W - 64;
  drawLogo(resort, { cx: W * 0.5, baseY: 68, maxW: 150, maxH: 96 });
  if (
    !drawLogo(programa, { right: rightEdge, baseY: 44, maxW: 196, maxH: 120 })
  ) {
    // Respaldo textual (a la derecha) si aún no hay imagen del logo del programa.
    const txt = input.programaNombre.toUpperCase();
    const tw = bold.widthOfTextAtSize(txt, 13);
    page.drawText(txt, { x: rightEdge - tw, y: 96, size: 13, font: bold, color: GOLD });
  }

  return pdf.save();
}
