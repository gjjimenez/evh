import Link from "next/link";
import { Eye, Target, Leaf } from "lucide-react";
import type { Dict } from "@/i18n/server";
import { AnimateOnScroll, StaggerChildren } from "@/components/common/AnimateOnScroll";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { MotionCard } from "@/components/motion/MotionCard";
import { MotionLink } from "@/components/motion/MotionLink";

export function AboutSection({ dict, locale }: { dict: Dict; locale: string }) {
  const a = dict.about;

  return (
    <section id="about" className="bg-[#F2F7EE] py-20 lg:py-28 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Badge */}
        <AnimateOnScroll variant="fadeUp">
          <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-4">
            <Leaf className="w-4 h-4" />
            {a.badge}
          </div>

          <h2
            className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-6"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            {a.title}{" "}
            <span className="text-[#6BBF00]">{a.titleHighlight}</span>
          </h2>

          <p className="text-gray-600 text-base md:text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
            {a.subtitle}
          </p>

          <div className="mb-16 inline-block">
            <MotionLink
              href={`/${locale}/quienes-somos`}
              className="inline-flex items-center gap-2 bg-[#6BBF00] hover:bg-[#5aad00] text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-colors duration-200 shadow-lg shadow-[#6BBF00]/25"
            >
              {a.learnMore}
            </MotionLink>
          </div>
        </AnimateOnScroll>

        {/* Misión + Visión cards */}
        <StaggerChildren className="grid md:grid-cols-2 gap-6">

          {/* Misión */}
          <StaggerItem>
            <MotionCard hoverY={-4} className="bg-white rounded-3xl p-8 shadow-md border border-green-100 text-left h-full">
              <div className="w-14 h-14 rounded-2xl bg-[#6BBF00]/10 flex items-center justify-center mb-5">
                <Target className="w-7 h-7 text-[#6BBF00]" />
              </div>
              <h3 className="font-heading font-bold text-[#1C2B1A] text-xl mb-3">
                {a.misionTitle}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {a.misionDesc}
              </p>
            </MotionCard>
          </StaggerItem>

          {/* Visión */}
          <StaggerItem>
            <MotionCard hoverY={-4} className="bg-[#1C2B1A] rounded-3xl p-8 shadow-md text-left h-full">
              <div className="w-14 h-14 rounded-2xl bg-[#6BBF00]/20 flex items-center justify-center mb-5">
                <Eye className="w-7 h-7 text-[#6BBF00]" />
              </div>
              <h3 className="font-heading font-bold text-white text-xl mb-3">
                {a.visionTitle}
              </h3>
              <p className="text-white/70 text-sm leading-relaxed">
                {a.visionDesc}
              </p>
            </MotionCard>
          </StaggerItem>

        </StaggerChildren>
      </div>
    </section>
  );
}
