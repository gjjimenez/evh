import Link from "next/link";
import { Search, Leaf } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import {
  listBlogRecientes,
  listBlogCategorias,
  listBlogTags,
  listBlogArchivos,
  fechaLarga,
  mesLargo,
} from "@/lib/blog-db";

function SidebarCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h3 className="font-heading font-bold text-[#1C2B1A] text-lg mb-4">
        {title}
      </h3>
      {children}
    </div>
  );
}

/**
 * Sidebar del blog: búsqueda, posts recientes, categorías, etiquetas y
 * archivo. Cada sección se oculta automáticamente si no tiene datos.
 */
export async function BlogSidebar({
  locale,
  q,
  excludePostId,
}: {
  locale: Locale;
  /** Término de búsqueda activo (para precargar el input). */
  q?: string;
  /** Post actual, para excluirlo de "recientes" en la página de detalle. */
  excludePostId?: string;
}) {
  const bp = getDictionary(locale).blogPage;
  const [recientes, categorias, tags, archivos] = await Promise.all([
    listBlogRecientes(locale, 3, excludePostId),
    listBlogCategorias(locale),
    listBlogTags(),
    listBlogArchivos(),
  ]);

  return (
    <aside className="flex flex-col gap-6">
      {/* Búsqueda */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <form action={`/${locale}/blog`} method="get" className="relative">
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder={bp.searchPlaceholder}
            className="w-full rounded-full border border-gray-200 bg-[#F2F7EE]/60 pl-4 pr-11 py-2.5 text-sm text-[#1C2B1A] placeholder:text-gray-400 outline-none focus:border-[#6BBF00] transition-colors"
          />
          <button
            type="submit"
            aria-label={bp.searchLabel}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-[#6BBF00] text-white hover:bg-[#5da600] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Posts recientes */}
      {recientes.length > 0 && (
        <SidebarCard title={bp.recentPosts}>
          <ul className="flex flex-col gap-4">
            {recientes.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/${locale}/blog/${post.slug}`}
                  className="flex items-start gap-3 group"
                >
                  <span className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-[#1C2B1A]/5">
                    {post.imagenUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.imagenUrl}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-[#6BBF00]/40">
                        <Leaf className="w-6 h-6" />
                      </span>
                    )}
                  </span>
                  <span>
                    <span className="block font-heading font-semibold text-sm text-[#1C2B1A] leading-snug group-hover:text-[#6BBF00] transition-colors line-clamp-2">
                      {post.titulo}
                    </span>
                    {post.publicadoEn && (
                      <span className="block text-xs text-gray-400 mt-1">
                        {fechaLarga(post.publicadoEn, locale)}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}

      {/* Categorías */}
      {categorias.length > 0 && (
        <SidebarCard title={bp.categories}>
          <ul className="flex flex-col">
            {categorias.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/${locale}/blog?categoria=${encodeURIComponent(cat.slug)}`}
                  className="flex items-center justify-between py-2 text-sm text-gray-600 hover:text-[#6BBF00] transition-colors border-b border-gray-100 last:border-0"
                >
                  <span>{cat.nombre}</span>
                  <span className="text-xs text-gray-400">{cat.total}</span>
                </Link>
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}

      {/* Etiquetas */}
      {tags.length > 0 && (
        <SidebarCard title={bp.tags}>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/${locale}/blog?tag=${encodeURIComponent(tag)}`}
                className="px-3 py-1 rounded-full border border-gray-200 text-xs text-gray-600 hover:border-[#6BBF00] hover:text-[#6BBF00] transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>
        </SidebarCard>
      )}

      {/* Archivo */}
      {archivos.length > 0 && (
        <SidebarCard title={bp.archives}>
          <ul className="flex flex-col">
            {archivos.map((mes) => (
              <li key={mes}>
                <Link
                  href={`/${locale}/blog?mes=${encodeURIComponent(mes)}`}
                  className="block py-2 text-sm text-gray-600 hover:text-[#6BBF00] transition-colors border-b border-gray-100 last:border-0 capitalize"
                >
                  {mesLargo(mes, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}
    </aside>
  );
}
