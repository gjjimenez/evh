import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronLeft, Leaf, Newspaper, X } from "lucide-react";
import { isValidLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dict } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SocialCTASection } from "@/components/sections/SocialCTASection";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import {
  listBlogPosts,
  fechaLarga,
  mesLargo,
  type BlogFiltros,
  type BlogPostResumen,
} from "@/lib/blog-db";

// El contenido sale de la base de datos: siempre en tiempo de request.
export const dynamic = "force-dynamic";

const POSTS_POR_PAGINA = 9;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const bp = getDictionary(locale).blogPage;

  return {
    title: bp.seoTitle,
    description: bp.seoDesc,
    openGraph: {
      title: bp.seoTitle,
      description: bp.seoDesc,
      type: "website",
      locale: locale === "es" ? "es_MX" : "en_US",
    },
    alternates: {
      canonical: `/${locale}/blog`,
      languages: { es: "/es/blog", en: "/en/blog" },
    },
  };
}

/** Query string del listado con los filtros activos (+ página opcional). */
function hrefBlog(locale: Locale, filtros: BlogFiltros, pagina?: number): string {
  const qs = new URLSearchParams();
  if (filtros.q) qs.set("q", filtros.q);
  if (filtros.categoria) qs.set("categoria", filtros.categoria);
  if (filtros.tag) qs.set("tag", filtros.tag);
  if (filtros.mes) qs.set("mes", filtros.mes);
  if (pagina && pagina > 1) qs.set("pagina", String(pagina));
  const s = qs.toString();
  return `/${locale}/blog${s ? `?${s}` : ""}`;
}

function PostCard({
  post,
  locale,
  bp,
}: {
  post: BlogPostResumen;
  locale: Locale;
  bp: Dict["blogPage"];
}) {
  return (
    <article className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col h-full">
      {/* Portada */}
      <Link
        href={`/${locale}/blog/${post.slug}`}
        className="relative block bg-[#1C2B1A]/5"
        style={{ aspectRatio: "16/10" }}
      >
        {post.imagenUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.imagenUrl}
            alt={post.titulo}
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[#6BBF00]/40">
            <Leaf className="w-12 h-12" />
          </span>
        )}
        {post.categoria && (
          <span className="absolute top-3 left-3 bg-[#6BBF00] text-white text-xs font-semibold px-3 py-1 rounded-full">
            {post.categoria}
          </span>
        )}
      </Link>

      {/* Info */}
      <div className="p-5 flex flex-col flex-1">
        <div className="w-8 h-0.5 bg-[#6BBF00] mb-3 rounded-full" />
        {post.publicadoEn && (
          <p className="text-xs text-gray-400 mb-2">
            {fechaLarga(post.publicadoEn, locale)}
            {post.autor ? ` · ${post.autor}` : ""}
          </p>
        )}
        <h3 className="font-heading font-bold text-[#1C2B1A] text-lg leading-snug mb-2">
          <Link
            href={`/${locale}/blog/${post.slug}`}
            className="hover:text-[#6BBF00] transition-colors"
          >
            {post.titulo}
          </Link>
        </h3>
        {post.extracto && (
          <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-3">
            {post.extracto}
          </p>
        )}
        <Link
          href={`/${locale}/blog/${post.slug}`}
          className="mt-auto inline-flex items-center gap-1.5 text-[#6BBF00] text-sm font-semibold hover:gap-2.5 transition-all duration-200"
        >
          {bp.readMore}
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}

function Paginacion({
  actual,
  totalPaginas,
  locale,
  filtros,
  bp,
}: {
  actual: number;
  totalPaginas: number;
  locale: Locale;
  filtros: BlogFiltros;
  bp: Dict["blogPage"];
}) {
  if (totalPaginas <= 1) return null;
  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);
  const href = (p: number) => hrefBlog(locale, filtros, p);

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-2 mt-12"
      aria-label={bp.paginationLabel}
    >
      {actual > 1 && (
        <Link
          href={href(actual - 1)}
          className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-[#6BBF00] hover:text-[#6BBF00] transition-colors"
          aria-label={bp.prevPage}
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>
      )}
      {paginas.map((p) =>
        p === actual ? (
          <span
            key={p}
            aria-current="page"
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#6BBF00] text-white text-sm font-semibold"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:border-[#6BBF00] hover:text-[#6BBF00] transition-colors"
          >
            {p}
          </Link>
        ),
      )}
      {actual < totalPaginas && (
        <Link
          href={href(actual + 1)}
          className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-[#6BBF00] hover:text-[#6BBF00] transition-colors"
          aria-label={bp.nextPage}
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      )}
    </nav>
  );
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{
    pagina?: string;
    q?: string;
    categoria?: string;
    tag?: string;
    mes?: string;
  }>;
}) {
  const [{ lang }, sp] = await Promise.all([params, searchParams]);
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const bp = dict.blogPage;

  const filtros: BlogFiltros = {
    q: sp.q?.trim() || undefined,
    categoria: sp.categoria?.trim() || undefined,
    tag: sp.tag?.trim() || undefined,
    mes: sp.mes?.trim() || undefined,
  };
  const hayFiltros = Boolean(
    filtros.q || filtros.categoria || filtros.tag || filtros.mes,
  );
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const { posts, total } = await listBlogPosts(
    locale,
    filtros,
    pagina,
    POSTS_POR_PAGINA,
  );
  const totalPaginas = Math.ceil(total / POSTS_POR_PAGINA);

  // Etiquetas visibles de los filtros activos (para los chips de "quitar filtro").
  const chips: { label: string; sin: BlogFiltros }[] = [];
  if (filtros.q)
    chips.push({ label: `"${filtros.q}"`, sin: { ...filtros, q: undefined } });
  if (filtros.categoria)
    chips.push({
      label: posts[0]?.categoriaSlug === filtros.categoria
        ? posts[0].categoria
        : filtros.categoria,
      sin: { ...filtros, categoria: undefined },
    });
  if (filtros.tag)
    chips.push({ label: `#${filtros.tag}`, sin: { ...filtros, tag: undefined } });
  if (filtros.mes)
    chips.push({
      label: mesLargo(filtros.mes, locale),
      sin: { ...filtros, mes: undefined },
    });

  const resultados = (total === 1 ? bp.resultOne : bp.resultMany).replace(
    "{n}",
    String(total),
  );

  return (
    <>
      <Header />
      <main>
        {/* ── Hero banner ── */}
        <div className="pt-16 md:pt-20 bg-[#1C2B1A]">
          <div
            className="relative flex flex-col items-center justify-center text-center overflow-hidden"
            style={{ minHeight: "clamp(160px, 20vw, 240px)" }}
          >
            <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-[#6BBF00]/10" />
            <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-[#6BBF00]/10" />

            <div className="relative z-10 py-12 px-4">
              <h1
                className="font-heading font-extrabold text-white mb-3"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                Blog
              </h1>
              <nav className="flex items-center justify-center gap-1.5 text-xs text-white/50">
                <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                  {bp.breadcrumbHome}
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white/80">Blog</span>
              </nav>
            </div>
          </div>
        </div>

        {/* ── Posts + sidebar ── */}
        <section className="bg-[#F2F7EE] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_320px] gap-10 items-start">

            {/* Columna principal */}
            <div>
              {/* Section header */}
              <AnimateOnScroll variant="fadeUp" className="mb-10">
                <div className="inline-flex items-center gap-2 text-[#6BBF00] text-xs font-bold uppercase tracking-widest mb-3">
                  <Newspaper className="w-3.5 h-3.5" />
                  {bp.badge}
                </div>
                <h2
                  className="font-heading font-extrabold text-[#1C2B1A]"
                  style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}
                >
                  {bp.title}{" "}
                  <span className="text-[#6BBF00]">{bp.titleHighlight}</span>
                </h2>

                {hayFiltros && (
                  <div className="flex flex-wrap items-center gap-2 mt-5">
                    <span className="text-xs text-gray-400">{resultados}</span>
                    {chips.map((chip) => (
                      <Link
                        key={chip.label}
                        href={hrefBlog(locale, chip.sin)}
                        className="inline-flex items-center gap-1.5 bg-[#6BBF00]/10 text-[#4e8c00] text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-[#6BBF00]/20 transition-colors"
                      >
                        {chip.label}
                        <X className="w-3 h-3" />
                      </Link>
                    ))}
                    <Link
                      href={`/${locale}/blog`}
                      className="text-xs text-gray-400 underline hover:text-[#6BBF00] transition-colors"
                    >
                      {bp.clear}
                    </Link>
                  </div>
                )}
              </AnimateOnScroll>

              {posts.length === 0 ? (
                <AnimateOnScroll variant="fadeUp">
                  <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
                    <Leaf className="w-10 h-10 text-[#6BBF00]/50 mx-auto mb-4" />
                    <p className="text-gray-500">
                      {hayFiltros ? bp.emptyFiltered : bp.emptyNoPosts}
                    </p>
                  </div>
                </AnimateOnScroll>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    {posts.map((post, i) => (
                      <AnimateOnScroll key={post.id} variant="fadeUp" delay={Math.min(i, 2) * 0.08}>
                        <PostCard post={post} locale={locale} bp={bp} />
                      </AnimateOnScroll>
                    ))}
                  </div>
                  <Paginacion
                    actual={pagina}
                    totalPaginas={totalPaginas}
                    locale={locale}
                    filtros={filtros}
                    bp={bp}
                  />
                </>
              )}
            </div>

            {/* Sidebar */}
            <AnimateOnScroll variant="fadeUp" delay={0.1}>
              <BlogSidebar locale={locale} q={filtros.q} />
            </AnimateOnScroll>

          </div>
        </section>

        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
