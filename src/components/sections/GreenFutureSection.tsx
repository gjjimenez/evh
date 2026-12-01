import Image from "next/image";
import { Leaf, ArrowRight } from "lucide-react";
import type { Dict } from "@/i18n/server";
import { AnimateOnScroll, StaggerChildren } from "@/components/common/AnimateOnScroll";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { MotionCard } from "@/components/motion/MotionCard";
import { MotionLink } from "@/components/motion/MotionLink";

const programImages = [
  "/assets/education/1.webp",
  "/assets/education/2.webp",
  "/assets/education/3.webp",
  "/assets/education/4.webp",
];

export function GreenFutureSection({ dict, locale }: { dict: Dict; locale: string }) {
  const gf = dict.greenFuture;
  const programs = gf.programs as { title: string; desc: string }[];

  return (
    <section id="educacion" className="bg-white py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header centrado */}
        <AnimateOnScroll variant="fadeUp" className="text-center mb-14 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-4">
            <Leaf className="w-4 h-4" />
            {gf.badge}
          </div>
          <h2
            className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-5"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.75rem)" }}
          >
            {gf.title}{" "}
            <span className="text-[#6BBF00]">{gf.titleHighlight}</span>
          </h2>
          <p className="text-gray-600 text-base leading-relaxed mb-8">
            {gf.subtitle}
          </p>
          <MotionLink
            href={`/${locale}/educacion-ambiental`}
            className="inline-flex items-center gap-2 bg-[#6BBF00] hover:bg-[#5aad00] text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-colors duration-200 shadow-lg shadow-[#6BBF00]/25"
          >
            {gf.learnMore}
            <ArrowRight className="w-4 h-4" />
          </MotionLink>
        </AnimateOnScroll>

        {/* Programa cards */}
        <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {programs.map((program, i) => (
            <StaggerItem key={i}>
              <MotionCard
                hoverY={-5}
                className="group rounded-2xl overflow-hidden bg-[#F2F7EE] border border-green-100 hover:shadow-xl transition-shadow duration-300"
              >
                {/* Image */}
                <div className="relative h-44 overflow-hidden">
                  <Image
                    src={programImages[i]}
                    alt={program.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C2B1A]/60 to-transparent" />
                </div>

                {/* Content */}
                <div className="p-5">
                  <h4 className="font-heading font-bold text-[#1C2B1A] text-sm leading-snug mb-2 group-hover:text-[#3D8540] transition-colors duration-200">
                    {program.title}
                  </h4>
                  <p className="text-gray-500 text-xs leading-relaxed">
                    {program.desc}
                  </p>
                </div>
              </MotionCard>
            </StaggerItem>
          ))}
        </StaggerChildren>

      </div>
    </section>
  );
}
