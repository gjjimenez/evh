import type { Dict } from "@/i18n/server";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";
import { MotionLink } from "@/components/motion/MotionLink";

export function SocialCTASection({ dict, locale }: { dict: Dict; locale: string }) {
  const cta = dict.socialCta;

  return (
    <section className="bg-[#6BBF00] py-20 overflow-hidden relative">
      {/* Decorative circles */}
      <div className="absolute -left-16 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/5" />
      <div className="absolute -right-16 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-white/5" />
      <div className="absolute left-1/3 -bottom-8 w-32 h-32 rounded-full bg-white/5" />

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <AnimateOnScroll variant="fadeUp">
          <h2
            className="font-heading font-extrabold text-white leading-tight mb-6"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)" }}
          >
            {cta.title}
          </h2>
          <p className="text-white/85 text-base md:text-lg leading-relaxed mb-10">
            {cta.subtitle}
          </p>
          <MotionLink
            href={`/${locale}/contacto`}
            className="inline-flex items-center gap-2 bg-white text-[#3D8540] hover:bg-white/90 px-8 py-4 rounded-full font-bold text-sm transition-colors duration-200 shadow-xl"
          >
            {cta.cta}
          </MotionLink>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
