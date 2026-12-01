import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ChevronLeft, CalendarDays, Folder, Leaf, User } from "lucide-react";
import { isValidLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SocialCTASection } from "@/components/sections/SocialCTASection";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { getBlogPost, fechaLarga } from "@/lib/blog-db";

// El contenido sale de la base de datos: siempre en tiempo de request.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const bp = getDictionary(locale).blogPage;
  const post = await getBlogPost(slug, locale);
  if (!post) return { title: bp.seoTitle };

  const ogImage =
    post.imagenUrl && !post.imagenUrl.startsWith("data:")
      ? [{ url: post.imagenUrl }]
      : undefined;

  return {
    title: `${post.titulo} | Equipo Verde Huatulco`,
    description: post.extracto || bp.seoDesc,
    openGraph: {
      title: post.titulo,
      description: post.extracto || bp.seoDesc,
      type: "article",
      locale: locale === "es" ? "es_MX" : "en_US",
      images: ogImage,
    },
    alternates: {
      canonical: `/${locale}/blog/${post.slug}`,
      languages: {
        es: `/es/blog/${post.slug}`,
        en: `/en/blog/${post.slug}`,
      },
    },
  };
}

/**
 * Render del contenido almacenado como texto plano:
 * párrafos separados por línea en blanco, "## " para subtítulos,
 * "> " para citas y "- " para listas.
 */
function Contenido({ texto }: { texto: string }) {
  const bloques = texto
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <>
      {bloques.map((bloque, i) => {
        if (bloque.startsWith("## ")) {
          return (
            <h2
              key={i}
              className="font-heading font-bold text-[#1C2B1A] leading-snug mt-10 mb-4"
              style={{ fontSize: "clamp(1.2rem, 2.2vw, 1.5rem)" }}
            >
              {bloque.slice(3)}
            </h2>
          );
        }
        if (bloque.startsWith("> ")) {
          return (
            <blockquote
              key={i}
              className="border-l-4 border-[#6BBF00] bg-white rounded-r-2xl px-6 py-5 my-8 font-heading font-semibold text-[#1C2B1A] italic leading-relaxed"
            >
              {bloque
                .split(/\r?\n/)
                .map((l) => l.replace(/^>\s?/, ""))
                .join(" ")}
            </blockquote>
          );
        }
        const lineas = bloque.split(/\r?\n/);
        if (lineas.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="my-6 flex flex-col gap-2">
              {lineas.map((l, j) => (
                <li key={j} className="flex items-start gap-2.5 text-gray-600 leading-relaxed">
                  <Leaf className="w-4 h-4 text-[#6BBF00] mt-1 shrink-0" />
                  {l.slice(2)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-gray-600 leading-relaxed mb-5">
            {bloque}
          </p>
        );
      })}
    </>
  );
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const bp = dict.blogPage;

  const post = await getBlogPost(slug, locale);
  if (!post) notFound();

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

            <div className="relative z-10 py-12 px-4 max-w-3xl">
              <h1
                className="font-heading font-extrabold text-white mb-3 leading-tight"
                style={{ fontSize: "clamp(1.5rem, 3vw, 2.4rem)" }}
              >
                {post.titulo}
              </h1>
              <nav className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-white/50">
                <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                  {bp.breadcrumbHome}
                </Link>
                <ChevronRight className="w-3 h-3" />
                <Link href={`/${locale}/blog`} className="hover:text-[#6BBF00] transition-colors">
                  Blog
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white/80 line-clamp-1 max-w-60">{post.titulo}</span>
              </nav>
            </div>
          </div>
        </div>

        {/* ── Post + sidebar ── */}
        <section className="bg-[#F2F7EE] py-14 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_320px] gap-10 items-start">

            {/* Artículo */}
            <AnimateOnScroll variant="fadeUp">
              <article className="bg-white rounded-2xl shadow-sm overflow-hidden">
                {/* Portada */}
                {post.imagenUrl && (
                  <div className="relative bg-[#1C2B1A]/5" style={{ aspectRatio: "16/9" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.imagenUrl}
                      alt={post.titulo}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 sm:p-9">
                  {/* Meta */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-400 mb-5">
                    {post.publicadoEn && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-[#6BBF00]" />
                        {fechaLarga(post.publicadoEn, locale)}
                      </span>
                    )}
                    {post.categoria && (
                      <Link
                        href={`/${locale}/blog?categoria=${encodeURIComponent(post.categoriaSlug)}`}
                        className="inline-flex items-center gap-1.5 hover:text-[#6BBF00] transition-colors"
                      >
                        <Folder className="w-3.5 h-3.5 text-[#6BBF00]" />
                        {post.categoria}
                      </Link>
                    )}
                    {post.autor && (
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#6BBF00]" />
                        {post.autor}
                      </span>
                    )}
                  </div>

                  {/* Título */}
                  <h2
                    className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-2"
                    style={{ fontSize: "clamp(1.5rem, 2.8vw, 2.1rem)" }}
                  >
                    {post.titulo}
                  </h2>
                  <div className="w-10 h-1 bg-[#6BBF00] rounded-full mb-7" />

                  {/* Contenido */}
                  <Contenido texto={post.contenido} />

                  {/* Tags */}
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mt-10 pt-6 border-t border-gray-100">
                      <span className="text-xs font-semibold text-[#1C2B1A]">
                        {bp.tags}:
                      </span>
                      {post.tags.map((tag) => (
                        <Link
                          key={tag}
                          href={`/${locale}/blog?tag=${encodeURIComponent(tag)}`}
                          className="px-3 py-1 rounded-full border border-gray-200 text-xs text-gray-600 hover:border-[#6BBF00] hover:text-[#6BBF00] transition-colors"
                        >
                          {tag}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </article>

              {/* Volver */}
              <Link
                href={`/${locale}/blog`}
                className="inline-flex items-center gap-1.5 text-[#6BBF00] text-sm font-semibold mt-6 hover:gap-2.5 transition-all duration-200"
              >
                <ChevronLeft className="w-4 h-4" />
                {bp.backToBlog}
              </Link>
            </AnimateOnScroll>

            {/* Sidebar */}
            <AnimateOnScroll variant="fadeUp" delay={0.1}>
              <BlogSidebar locale={locale} excludePostId={post.id} />
            </AnimateOnScroll>
          </div>
        </section>

        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
