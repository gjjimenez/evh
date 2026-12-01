import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import type { Dict } from "@/i18n/server";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";

export function BlogSection({ dict, locale }: { dict: Dict; locale: string }) {
  const b = dict.blog;

  return (
    <section id="blog" className="bg-[#F2F7EE] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-6 mb-14">
          <AnimateOnScroll variant="fadeUp">
            <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-3">
              <Leaf className="w-4 h-4" />
              {b.badge}
            </div>
            <h2
              className="font-heading font-extrabold text-[#1C2B1A] leading-tight"
              style={{ fontSize: "clamp(1.8rem, 3vw, 2.75rem)" }}
            >
              {b.title}{" "}
              <span className="text-[#6BBF00]">{b.titleHighlight}</span>
            </h2>
          </AnimateOnScroll>

          <AnimateOnScroll variant="fadeUp" delay={0.1}>
            <Link
              href={`/${locale}/multimedia`}
              className="inline-flex items-center gap-2 border-2 border-[#6BBF00] text-[#6BBF00] hover:bg-[#6BBF00] hover:text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap"
            >
              {b.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </AnimateOnScroll>
        </div>

        {/* Video */}
        <AnimateOnScroll variant="fadeUp">
          <div className="bg-white rounded-3xl overflow-hidden shadow-md max-w-3xl mx-auto">
            <div className="relative w-full bg-[#1C2B1A]" style={{ aspectRatio: "16/9" }}>
              <video
                className="w-full h-full object-cover"
                controls
                preload="metadata"
              >
                <source src="/assets/multimedia1.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="p-6">
              <div className="w-8 h-0.5 bg-[#6BBF00] mb-3 rounded-full" />
              <h3 className="font-heading font-bold text-[#1C2B1A] text-lg leading-snug">
                Huatulco Sostenible
              </h3>
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
