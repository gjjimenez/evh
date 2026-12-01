import mysql from "mysql2/promise";

/** Programas disponibles. Cada uno apunta a su propia base de datos. */
export type Programa = "EVH" | "GRM";

export const PROGRAMAS: { value: Programa; nombre: string }[] = [
  { value: "EVH", nombre: "Equipo Verde Huatulco" },
  { value: "GRM", nombre: "GRM" },
];

export function isPrograma(value: string): value is Programa {
  return value === "EVH" || value === "GRM";
}

/** URL de base de datos por programa (cada uno apunta a su propia DB). */
const DB_URLS: Record<Programa, string | undefined> = {
  EVH: process.env.DATABASE_EVH_URL,
  GRM: process.env.DATABASE_GRM_URL,
};

// Caché de pools por programa (sobrevive al HMR de dev vía globalThis).
const globalForDb = globalThis as unknown as {
  __evhPools?: Map<Programa, mysql.Pool>;
};
const pools = (globalForDb.__evhPools ??= new Map<Programa, mysql.Pool>());

function poolConfig(url: string): mysql.PoolOptions {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: u.port ? Number(u.port) : 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ""),
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 8,
    maxIdle: 4,
    idleTimeout: 60_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
  };
}

/** Pool MySQL del programa indicado (lo crea bajo demanda y lo cachea). */
function getPool(programa: Programa): mysql.Pool {
  const cached = pools.get(programa);
  if (cached) return cached;

  const url = DB_URLS[programa];
  if (!url) {
    throw new Error(
      `Falta la variable de entorno DATABASE_${programa}_URL para el programa ${programa}.`,
    );
  }

  const pool = mysql.createPool(poolConfig(url));
  pools.set(programa, pool);
  return pool;
}

export interface AportacionCertificado {
  folio: string;
  /** Fecha de check-out en formato YYYY-MM-DD. */
  fecha: string;
  nombre: string;
  evento: string;
  /** Logo del aportante (data URL) si existe. */
  aportanteLogoUrl?: string;
}

function ymd(value: unknown): string {
  if (value instanceof Date) {
    const p = (n: number) => String(n).padStart(2, "0");
    return `${value.getUTCFullYear()}-${p(value.getUTCMonth() + 1)}-${p(value.getUTCDate())}`;
  }
  if (typeof value === "string") return value.slice(0, 10);
  return "";
}

/**
 * Busca una aportación por folio en la base de datos del programa indicado.
 * Devuelve `null` si el folio no existe.
 */
export async function getAportacionParaCertificado(
  folio: string,
  programa: Programa,
): Promise<AportacionCertificado | null> {
  const pool = getPool(programa);
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT a.folio        AS folio,
            a.check_out    AS check_out,
            a.nombre       AS nombre,
            a.evento       AS evento,
            ap.logo_url    AS logo_url
       FROM aportaciones a
       LEFT JOIN aportantes ap ON ap.id = a.aportante_id
      WHERE a.folio = ?
      LIMIT 1`,
    [folio],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    folio: String(r.folio ?? folio),
    fecha: ymd(r.check_out),
    nombre: String(r.nombre ?? ""),
    evento: r.evento ? String(r.evento) : "",
    aportanteLogoUrl: r.logo_url ? String(r.logo_url) : undefined,
  };
}

/** Configuración del programa (tabla `settings`), editable desde el dashboard. */
export interface ConfiguracionPrograma {
  /** Tipo de cambio: MXN por 1 USD. */
  tipoCambioUsd: number;
  /** Costo de compensación de 1 tonelada de CO2 (en USD). */
  costoToneladaCo2: number;
}

/** Lee la configuración del programa desde la tabla `settings`. */
export async function getConfiguracion(
  programa: Programa,
): Promise<ConfiguracionPrograma> {
  const pool = getPool(programa);
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT clave, valor FROM settings
      WHERE clave IN ('tipo_cambio_usd', 'costo_tonelada_co2')`,
  );
  const valores = new Map(rows.map((r) => [String(r.clave), Number(r.valor)]));
  return {
    tipoCambioUsd: valores.get("tipo_cambio_usd") ?? 0,
    costoToneladaCo2: valores.get("costo_tonelada_co2") ?? 0,
  };
}

/**
 * Toneladas de CO₂ compensadas (misma fórmula que el dashboard co2e):
 *   total de aportaciones (MXN) ÷ tipo de cambio (USD) ÷ costo de la tonelada (USD).
 * Devuelve 0 si la configuración aún no está completa (evita dividir por cero).
 */
export function calcularToneladas(
  totalAportaciones: number,
  config: ConfiguracionPrograma,
): number {
  if (config.tipoCambioUsd > 0 && config.costoToneladaCo2 > 0) {
    return totalAportaciones / config.tipoCambioUsd / config.costoToneladaCo2;
  }
  return 0;
}

export interface Avance {
  /** Total aportado en MXN (todo el histórico). */
  totalAportaciones: number;
  /** Toneladas CO2-e compensadas con ese total. */
  toneladas: number;
}

/**
 * Avance acumulado (TODO el histórico, sin filtro de periodo) de un programa:
 * total aportado + toneladas compensadas. Alimenta los contadores de la web.
 */
export async function getAvance(programa: Programa): Promise<Avance> {
  const pool = getPool(programa);
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT COALESCE(SUM(aporte_mn), 0) AS total FROM aportaciones`,
  );
  const totalAportaciones = Number(rows[0]?.total ?? 0);
  const config = await getConfiguracion(programa);
  return {
    totalAportaciones,
    toneladas: calcularToneladas(totalAportaciones, config),
  };
}

/** Número de aportaciones del programa (si se pasa `year`, filtra por check-out). */
export async function getNumAportaciones(
  programa: Programa,
  year?: number,
): Promise<number> {
  const pool = getPool(programa);
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT COUNT(*) AS n FROM aportaciones ${year ? "WHERE YEAR(check_out) = ?" : ""}`,
    year ? [year] : [],
  );
  return Number(rows[0]?.n ?? 0);
}

export interface AportePorAportante {
  nombre: string;
  /** Suma de aportaciones en pesos (DECIMAL → number). */
  monto: number;
  /** Logo del aportante (data URL) si existe. */
  logoUrl?: string;
}

/**
 * Total aportado por cada aportante en el programa indicado. Si se pasa `year`,
 * filtra por el año del check-out de la aportación. Devuelve solo aportantes con
 * monto > 0, de mayor a menor. Alimenta la gráfica de "APORTACIONES".
 */
export async function getAportacionesPorAportante(
  programa: Programa,
  year?: number,
): Promise<AportePorAportante[]> {
  const pool = getPool(programa);
  // El filtro por año va en el ON del LEFT JOIN para que un aportante sin
  // aportaciones en ese año quede en 0 y lo descarte el HAVING.
  const joinYear = year ? `AND YEAR(ap.check_out) = ?` : "";
  const params = year ? [year] : [];
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT a.nombre AS nombre,
            a.logo_url AS logo_url,
            COALESCE(SUM(ap.aporte_mn), 0) AS monto
       FROM aportantes a
       LEFT JOIN aportaciones ap
         ON ap.aportante_id = a.id ${joinYear}
      GROUP BY a.id, a.nombre, a.logo_url
     HAVING monto > 0
      ORDER BY monto DESC`,
    params,
  );
  return rows.map((r) => ({
    nombre: String(r.nombre ?? ""),
    monto: Number(r.monto),
    logoUrl: r.logo_url ? String(r.logo_url) : undefined,
  }));
}
