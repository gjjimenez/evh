"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowUpRight, ArrowRight, Leaf } from "lucide-react";
import type { Dict } from "@/i18n/server";
import { AnimateOnScroll, StaggerChildren } from "@/components/common/AnimateOnScroll";

type PortfolioItem = { title: string; category: string; href?: string };

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const portfolioImages = [
  "/assets/somos-webp/1.webp",
  "/assets/somos-webp/2.webp",
  "/assets/somos-webp/3.webp",
  "/assets/somos-webp/4.webp",
];

export function PortfolioSection({ dict, locale }: { dict: Dict; locale: string }) {
  const p = dict.portfolio;
  const items = p.items as PortfolioItem[];

  return (
    <section id="portfolio" className="bg-white py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <AnimateOnScroll variant="fadeUp" className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-3">
            <Leaf className="w-4 h-4" />
            {p.badge}
          </div>
          <h2
            className="font-heading font-extrabold text-[#1C2B1A] leading-tight"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.75rem)" }}
          >
            {p.title}{" "}
            <span className="text-[#6BBF00]">{p.titleHighlight}</span>
          </h2>
        </AnimateOnScroll>

        {/* Grid */}
        <StaggerChildren className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {items.map((item, i) => (
            <motion.div
              key={i}
              variants={cardVariants}
              className="group relative rounded-2xl overflow-hidden cursor-pointer"
              whileHover={{ y: -6 }}
            >
              {/* Image */}
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src={portfolioImages[i]}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C2B1A]/80 via-[#1C2B1A]/20 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-300" />
              </div>

              {/* Label at bottom */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <span className="text-[#6BBF00] text-xs font-semibold uppercase tracking-wider">
                  {item.category}
                </span>
                <h3 className="font-heading font-bold text-white text-sm mt-0.5">
                  {item.title}
                </h3>
              </div>

              {/* Arrow on hover */}
              <motion.div
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#6BBF00] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                initial={{ scale: 0.5 }}
                whileInView={{ scale: 1 }}
              >
                <ArrowUpRight className="w-4 h-4 text-white" />
              </motion.div>
            </motion.div>
          ))}
        </StaggerChildren>

        {/* CTA */}
        <AnimateOnScroll variant="fadeUp" className="flex justify-center">
          <Link
            href={`/${locale}/quienes-somos`}
            className="inline-flex items-center gap-2 bg-[#6BBF00] hover:bg-[#5aad00] text-white px-8 py-3.5 rounded-full font-semibold text-sm transition-colors duration-200 shadow-lg shadow-[#6BBF00]/25"
          >
            {p.learnMore as string}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
