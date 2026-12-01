"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { Dict } from "@/i18n/server";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";

const partners = [
  { src: "/assets/alianzas-webp/image1.webp", alt: "Alianza 1" },
  { src: "/assets/alianzas-webp/image3.webp", alt: "Alianza 2" },
  { src: "/assets/alianzas-webp/image8.webp", alt: "Alianza 3" },
  { src: "/assets/alianzas-webp/image9.webp", alt: "Alianza 4" },
  { src: "/assets/alianzas-webp/image10.webp", alt: "Alianza 5" },
];

export function PartnersSection({ dict }: { dict: Dict }) {
  return (
    <section className="bg-[#F2F7EE] py-14 border-y border-green-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimateOnScroll variant="fadeUp">
          <p className="text-center text-sm text-gray-400 mb-10 font-medium">
            {dict.partners.title}
          </p>
        </AnimateOnScroll>

        <div className="flex flex-wrap items-center justify-center gap-10 md:gap-16">
          {partners.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={140}
                height={70}
                className="object-contain max-h-[70px] w-auto h-auto"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
