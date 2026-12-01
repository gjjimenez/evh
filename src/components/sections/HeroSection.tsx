"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, TreePine } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { useParams } from "next/navigation";

const floatingLeaves = [
  { size: 24, x: "15%", y: "25%", delay: 0, rotate: 30 },
  { size: 16, x: "82%", y: "40%", delay: 0.5, rotate: -20 },
  { size: 20, x: "72%", y: "15%", delay: 1, rotate: 60 },
  { size: 14, x: "25%", y: "70%", delay: 1.5, rotate: -45 },
];

export function HeroSection() {
  const { t } = useI18n();
  const params = useParams();
  const locale = params?.lang ?? "es";

  return (
    <section className="relative min-h-screen bg-[#122316] overflow-hidden flex items-center">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src="/assets/image-10.webp"
          alt="Hero background"
          fill
          priority
          className="object-cover opacity-30"
          sizes="100vw"
        />
        {/* <div className="absolute inset-0 bg-gradient-to-r from-[#0d1f10]/90 via-[#122316]/70 to-transparent" /> */}
      </div>

      {/* Floating leaves */}
      {floatingLeaves.map((leaf, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none"
          style={{ left: leaf.x, top: leaf.y }}
          animate={{
            y: [-10, 10, -10],
            rotate: [leaf.rotate, leaf.rotate + 15, leaf.rotate],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 4 + i,
            delay: leaf.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <TreePine
            style={{ width: leaf.size, height: leaf.size }}
            className="text-[#6BBF00]"
          />
        </motion.div>
      ))}

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 w-full">
        <div className="max-w-xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-[#6BBF00]/20 border border-[#6BBF00]/30 rounded-full px-4 py-1.5 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#6BBF00] animate-pulse" />
            <span className="text-[#6BBF00] text-sm font-medium">
              {t("hero.badge")}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="font-heading font-extrabold text-white leading-tight mb-6"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)" }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            {t("hero.title")}{" "}
            <br />
            <span className="text-[#6BBF00]">{t("hero.titleHighlight")}</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-white/70 text-base md:text-lg leading-relaxed mb-10 max-w-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {t("hero.subtitle")}
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href={`/${locale}/huatulco-sostenible/huatulco-carbono-neutro`}
                className="inline-flex items-center gap-2 bg-[#6BBF00] hover:bg-[#5aad00] text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-colors duration-200 shadow-xl shadow-[#6BBF00]/25"
              >
                {t("hero.cta")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </section>
  );
}
