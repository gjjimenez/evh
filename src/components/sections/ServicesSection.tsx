"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { TreePine, Recycle, Waves, ArrowRight, ChevronLeft, ChevronRight, Leaf } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { AnimateOnScroll, StaggerChildren } from "@/components/common/AnimateOnScroll";
import { useState } from "react";

type ServiceItem = {
  icon: string;
  title: string;
  desc: string;
};

const serviceImages = [
  "/assets/image15.webp",
  "/assets/image11.webp",
  "/assets/image12.webp",
];

// Cada tarjeta enlaza a su página de "Huatulco Sostenible" (mismo orden que
// services.items: EarthCheck, Leave No Trace, Código de Usos y Costumbres).
const serviceSlugs = [
  "earth-check",
  "huatulco-carbono-neutro",
  "codigo-de-usos-y-costumbres",
];

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const iconMap: Record<string, React.ElementType> = {
  tree: TreePine,
  recycle: Recycle,
  waves: Waves,
};

export function ServicesSection() {
  const { t, tObject, locale } = useI18n();
  const items = tObject<ServiceItem[]>("services.items") ?? [];
  const [active, setActive] = useState(0);

  return (
    <section id="services" className="bg-white py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <AnimateOnScroll variant="fadeUp">
            <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-3">
              <Leaf className="w-4 h-4" />
              {t("services.badge")}
            </div>
            <h2
              className="font-heading font-extrabold text-[#1C2B1A] leading-tight max-w-lg"
              style={{ fontSize: "clamp(1.8rem, 3vw, 2.75rem)" }}
            >
              {t("services.title")}{" "}
              <span className="text-[#6BBF00]">{t("services.titleHighlight")}</span>
            </h2>
          </AnimateOnScroll>

          {/* Prev/Next */}
          <AnimateOnScroll variant="fadeUp" delay={0.1}>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActive((p) => (p - 1 + items.length) % items.length)}
                className="w-10 h-10 rounded-full border-2 border-gray-200 hover:border-[#6BBF00] hover:text-[#6BBF00] flex items-center justify-center transition-colors duration-200"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActive((p) => (p + 1) % items.length)}
                className="w-10 h-10 rounded-full bg-[#6BBF00] text-white hover:bg-[#5aad00] flex items-center justify-center transition-colors duration-200"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </AnimateOnScroll>
        </div>

        {/* Service cards */}
        <StaggerChildren className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item, i) => {
            const Icon = iconMap[item.icon] ?? Leaf;
            const isActive = active === i;

            return (
              <motion.div
                key={i}
                variants={cardVariants}
                onClick={() => setActive(i)}
                className={`group relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-400 ${
                  isActive
                    ? "shadow-2xl shadow-green-900/20 scale-[1.02]"
                    : "shadow-md hover:shadow-xl hover:scale-[1.01]"
                }`}
                whileHover={{ y: -5 }}
              >
                {/* Image */}
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={serviceImages[i]}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div
                    className={`absolute inset-0 transition-opacity duration-300 ${
                      isActive
                        ? "bg-[#6BBF00]/50"
                        : "bg-[#1C2B1A]/20 group-hover:bg-[#6BBF00]/30"
                    }`}
                  />
                </div>

                {/* Content */}
                <div className="bg-white p-6">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-300 ${
                      isActive ? "bg-[#6BBF00]" : "bg-[#6BBF00]/10"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-colors duration-300 ${
                        isActive ? "text-white" : "text-[#6BBF00]"
                      }`}
                    />
                  </div>
                  <h3 className="font-heading font-bold text-[#1C2B1A] text-lg mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4">
                    {item.desc}
                  </p>
                  <Link
                    href={`/${locale}/huatulco-sostenible/${serviceSlugs[i] ?? ""}`}
                    className="inline-flex items-center gap-1.5 text-[#6BBF00]! font-semibold text-sm! group/btn"
                  >
                    {t("services.learnMore")}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </StaggerChildren>
      </div>
    </section>
  );
}
