import mysql from "mysql2/promise";
import type { Locale } from "@/i18n/config";

/**
 * Capa de datos del blog. Las tablas viven en su propia base de datos
 * (DATABASE_BLOG_URL, p. ej. `echor_evh_blog`) y las administra el
 * dashboard. Ver el esquema en `db/blog.sql`.
 *
 * Los campos `*_en` son opcionales: si están vacíos, la web muestra el
 * contenido en español como fallback. Todas las funciones devuelven datos
 * vacíos si la base no está disponible: la web pública nunca debe caerse
 * por el blog.
 */

// Pool propio del blog (sobrevive al HMR de dev vía globalThis).
const globalForBlog = globalThis as unknown as { __blogPool?: mysql.Pool };

function getPool(): mysql.Pool {
  if (globalForBlog.__blogPool) return globalForBlog.__blogPool;
  const url = process.env.DATABASE_BLOG_URL;
  if (!url) {
    throw new Error("Falta la variable de entorno DATABASE_BLOG_URL.");
  }
  const u = new URL(url);
  const pool = mysql.createPool({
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
  });
  globalForBlog.__blogPool = pool;
  return pool;
}

export interface BlogPostResumen {
  id: string;
  slug: string;
  titulo: string;
  extracto: string;
  categoria: string;
  categoriaSlug: string;
  imagenUrl?: string;
  /** Fecha de publicación YYYY-MM-DD. */
  publicadoEn: string;
  autor?: string;
}

export interface BlogPost extends BlogPostResumen {
  contenido: string;
  tags: string[];
}

export interface BlogFiltros {
  /** Búsqueda de texto libre en título, extracto y contenido. */
  q?: string;
  /** Slug de categoría. */
  categoria?: string;
  /** Etiqueta exacta. */
  tag?: string;
  /** Mes 'YYYY-MM' (archivo). */
  mes?: string;
}

function ymd(value: unknown): string {
  if (value instanceof Date) {
    const p = (n: number) => String(n).padStart(2, "0");
    return `${value.getUTCFullYear()}-${p(value.getUTCMonth() + 1)}-${p(value.getUTCDate())}`;
  }
  if (typeof value === "string") return value.slice(0, 10);
  return "";
}

/** Fecha larga localizada a partir de 'YYYY-MM-DD' (p. ej. "11 de marzo de 2026"). */
export function fechaLarga(fecha: string, locale: Locale): string {
  if (!fecha) return "";
  const d = new Date(`${fecha}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/** Etiqueta localizada de un mes 'YYYY-MM' (p. ej. "marzo 2026"). */
export function mesLargo(mes: string, locale: Locale): string {
  if (!mes) return "";
  const d = new Date(`${mes}-01T12:00:00Z`);
  return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/** Expresión SQL que elige el campo del locale con fallback a español. */
function campo(nombre: string, locale: Locale): string {
  return locale === "en"
    ? `COALESCE(NULLIF(p.${nombre}_en, ''), p.${nombre})`
    : `p.${nombre}`;
}

function campoCategoria(locale: Locale): string {
  return locale === "en"
    ? "COALESCE(NULLIF(c.nombre_en, ''), c.nombre)"
    : "c.nombre";
}

function mapResumen(r: mysql.RowDataPacket): BlogPostResumen {
  return {
    id: String(r.id),
    slug: String(r.slug),
    titulo: String(r.titulo ?? ""),
    extracto: String(r.extracto ?? ""),
    categoria: String(r.categoria ?? ""),
    categoriaSlug: String(r.categoria_slug ?? ""),
    imagenUrl: r.imagen_url ? String(r.imagen_url) : undefined,
    publicadoEn: ymd(r.publicado_en),
    autor: r.autor ? String(r.autor) : undefined,
  };
}

function splitTags(value: unknown): string[] {
  return String(value ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

/** WHERE compartido entre el conteo y la página de resultados. */
function buildWhere(filtros: BlogFiltros): { sql: string; params: unknown[] } {
  const cond: string[] = [`p.estado = 'publicado'`];
  const params: unknown[] = [];

  if (filtros.q) {
    const like = `%${filtros.q}%`;
    cond.push(
      `(p.titulo LIKE ? OR p.titulo_en LIKE ? OR p.extracto LIKE ? OR p.extracto_en LIKE ? OR p.contenido LIKE ? OR p.contenido_en LIKE ?)`,
    );
    params.push(like, like, like, like, like, like);
  }
  if (filtros.categoria) {
    cond.push(`c.slug = ?`);
    params.push(filtros.categoria);
  }
  if (filtros.tag) {
    cond.push(`FIND_IN_SET(?, REPLACE(p.tags, ' ', ''))`);
    params.push(filtros.tag);
  }
  if (filtros.mes) {
    cond.push(`DATE_FORMAT(p.publicado_en, '%Y-%m') = ?`);
    params.push(filtros.mes);
  }

  return { sql: cond.join(" AND "), params };
}

const FROM_POSTS = `FROM blog_posts p LEFT JOIN blog_categorias c ON c.id = p.categoria_id`;

export interface BlogPagina {
  posts: BlogPostResumen[];
  total: number;
}

/** Posts publicados (más recientes primero), paginados y con filtros opcionales. */
export async function listBlogPosts(
  locale: Locale,
  filtros: BlogFiltros = {},
  page = 1,
  perPage = 9,
): Promise<BlogPagina> {
  try {
    const pool = getPool();
    const where = buildWhere(filtros);
    const offset = (Math.max(1, page) - 1) * perPage;
    const [[countRows], [rows]] = await Promise.all([
      pool.query<mysql.RowDataPacket[]>(
        `SELECT COUNT(*) AS n ${FROM_POSTS} WHERE ${where.sql}`,
        where.params,
      ),
      pool.query<mysql.RowDataPacket[]>(
        `SELECT p.id, p.slug,
                ${campo("titulo", locale)}   AS titulo,
                ${campo("extracto", locale)} AS extracto,
                ${campoCategoria(locale)}    AS categoria,
                c.slug AS categoria_slug,
                p.imagen_url, p.publicado_en, p.autor
           ${FROM_POSTS}
          WHERE ${where.sql}
          ORDER BY p.publicado_en DESC, p.created_at DESC
          LIMIT ? OFFSET ?`,
        [...where.params, perPage, offset],
      ),
    ]);
    return {
      posts: rows.map(mapResumen),
      total: Number(countRows[0]?.n ?? 0),
    };
  } catch (err) {
    console.error("[blog] No se pudieron leer los posts:", err);
    return { posts: [], total: 0 };
  }
}

/** Un post publicado por slug, o `null` si no existe. */
export async function getBlogPost(
  slug: string,
  locale: Locale,
): Promise<BlogPost | null> {
  try {
    const pool = getPool();
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT p.id, p.slug,
              ${campo("titulo", locale)}    AS titulo,
              ${campo("extracto", locale)}  AS extracto,
              ${campo("contenido", locale)} AS contenido,
              ${campoCategoria(locale)}     AS categoria,
              c.slug AS categoria_slug,
              p.imagen_url, p.publicado_en, p.autor, p.tags
         ${FROM_POSTS}
        WHERE p.slug = ? AND p.estado = 'publicado'
        LIMIT 1`,
      [slug],
    );
    const r = rows[0];
    if (!r) return null;
    return {
      ...mapResumen(r),
      contenido: String(r.contenido ?? ""),
      tags: splitTags(r.tags),
    };
  } catch (err) {
    console.error("[blog] No se pudo leer el post:", err);
    return null;
  }
}

/** Posts recientes para el sidebar (excluye opcionalmente el post actual). */
export async function listBlogRecientes(
  locale: Locale,
  limit = 3,
  excludeId?: string,
): Promise<BlogPostResumen[]> {
  try {
    const pool = getPool();
    const params: unknown[] = [];
    let where = `p.estado = 'publicado'`;
    if (excludeId) {
      where += ` AND p.id <> ?`;
      params.push(excludeId);
    }
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT p.id, p.slug,
              ${campo("titulo", locale)}   AS titulo,
              ${campo("extracto", locale)} AS extracto,
              ${campoCategoria(locale)}    AS categoria,
              c.slug AS categoria_slug,
              p.imagen_url, p.publicado_en, p.autor
         ${FROM_POSTS}
        WHERE ${where}
        ORDER BY p.publicado_en DESC, p.created_at DESC
        LIMIT ?`,
      [...params, limit],
    );
    return rows.map(mapResumen);
  } catch (err) {
    console.error("[blog] No se pudieron leer los posts recientes:", err);
    return [];
  }
}

export interface BlogCategoria {
  nombre: string;
  slug: string;
  total: number;
}

/** Categorías con al menos un post publicado, para el sidebar. */
export async function listBlogCategorias(
  locale: Locale,
): Promise<BlogCategoria[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT ${campoCategoria(locale)} AS nombre, c.slug, COUNT(p.id) AS total
         FROM blog_categorias c
         JOIN blog_posts p ON p.categoria_id = c.id AND p.estado = 'publicado'
        GROUP BY c.id, nombre, c.slug
        ORDER BY nombre`,
    );
    return rows.map((r) => ({
      nombre: String(r.nombre ?? ""),
      slug: String(r.slug ?? ""),
      total: Number(r.total),
    }));
  } catch (err) {
    console.error("[blog] No se pudieron leer las categorías:", err);
    return [];
  }
}

/** Etiquetas únicas de los posts publicados, para el sidebar. */
export async function listBlogTags(): Promise<string[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT p.tags FROM blog_posts p
        WHERE p.estado = 'publicado' AND p.tags IS NOT NULL AND p.tags <> ''`,
    );
    const set = new Set<string>();
    for (const r of rows) for (const t of splitTags(r.tags)) set.add(t);
    return [...set].sort((a, b) => a.localeCompare(b));
  } catch (err) {
    console.error("[blog] No se pudieron leer las etiquetas:", err);
    return [];
  }
}

/** Meses 'YYYY-MM' con posts publicados (más recientes primero), para el archivo. */
export async function listBlogArchivos(): Promise<string[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT DISTINCT DATE_FORMAT(p.publicado_en, '%Y-%m') AS mes
         FROM blog_posts p
        WHERE p.estado = 'publicado' AND p.publicado_en IS NOT NULL
        ORDER BY mes DESC`,
    );
    return rows.map((r) => String(r.mes)).filter(Boolean);
  } catch (err) {
    console.error("[blog] No se pudo leer el archivo:", err);
    return [];
  }
}
