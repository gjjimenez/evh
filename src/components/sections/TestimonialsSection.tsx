"use client";

import { motion } from "framer-motion";
import { Star, Quote, ChevronLeft, ChevronRight, Leaf } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";
import { useState } from "react";

type TestimonialItem = {
  quote: string;
  author: string;
  role: string;
  rating: number;
};

const avatarColors = ["#6BBF00", "#3D8540", "#1C2B1A"];

export function TestimonialsSection() {
  const { t, tObject } = useI18n();
  const items = tObject<TestimonialItem[]>("testimonials.items") ?? [];
  const [active, setActive] = useState(0);

  const prev = () => setActive((p) => (p - 1 + items.length) % items.length);
  const next = () => setActive((p) => (p + 1) % items.length);

  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <AnimateOnScroll variant="fadeUp" className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-3">
            <Leaf className="w-4 h-4" />
            {t("testimonials.badge")}
          </div>
          <h2
            className="font-heading font-extrabold text-[#1C2B1A] leading-tight"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.75rem)" }}
          >
            {t("testimonials.title")}{" "}
            <span className="text-[#6BBF00]">{t("testimonials.titleHighlight")}</span>
          </h2>
        </AnimateOnScroll>

        {/* Cards grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {items.map((item, i) => (
            <motion.div
              key={i}
              className={`relative rounded-3xl p-7 transition-all duration-300 cursor-pointer ${
                active === i
                  ? "bg-[#1C2B1A] shadow-2xl shadow-green-900/20 scale-[1.02]"
                  : "bg-[#F2F7EE] hover:bg-[#E8F0E5]"
              }`}
              onClick={() => setActive(i)}
              whileHover={{ y: active === i ? 0 : -4 }}
            >
              {/* Quote icon */}
              <Quote
                className={`w-8 h-8 mb-4 ${active === i ? "text-[#6BBF00]" : "text-[#6BBF00]/40"}`}
              />

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star
                    key={j}
                    className={`w-4 h-4 ${
                      j < item.rating
                        ? "fill-[#FFB800] text-[#FFB800]"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>

              {/* Quote text */}
              <p
                className={`text-sm leading-relaxed mb-6 ${
                  active === i ? "text-white/80" : "text-gray-600"
                }`}
              >
                {item.quote}
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: avatarColors[i] }}
                >
                  {item.author.charAt(0)}
                </div>
                <div>
                  <div
                    className={`font-heading font-semibold text-sm ${
                      active === i ? "text-white" : "text-[#1C2B1A]"
                    }`}
                  >
                    {item.author}
                  </div>
                  <div
                    className={`text-xs ${
                      active === i ? "text-white/50" : "text-gray-400"
                    }`}
                  >
                    {item.role}
                  </div>
                </div>

                {/* Amazon-like partner logo placeholder */}
                <div className={`ml-auto text-xs font-bold ${active === i ? "text-[#6BBF00]" : "text-gray-300"}`}>
                  ★★★★★
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Navigation dots */}
        <div className="flex items-center justify-center gap-3">
          <button onClick={prev} className="w-9 h-9 rounded-full border-2 border-gray-200 hover:border-[#6BBF00] flex items-center justify-center transition-colors duration-200">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`rounded-full transition-all duration-300 ${
                  active === i ? "w-6 h-2.5 bg-[#6BBF00]" : "w-2.5 h-2.5 bg-gray-200 hover:bg-[#6BBF00]/50"
                }`}
              />
            ))}
          </div>
          <button onClick={next} className="w-9 h-9 rounded-full bg-[#6BBF00] text-white hover:bg-[#5aad00] flex items-center justify-center transition-colors duration-200">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
