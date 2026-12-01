"use client";

import { motion } from "framer-motion";
import { Leaf, Zap, Wind, ArrowRight } from "lucide-react";
import type { Dict } from "@/i18n/server";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";

type ProcessStep = { number: string; title: string; desc: string };

const stepIcons = [Leaf, Zap, Wind];
const connector = (
  <div className="hidden lg:flex items-center justify-center flex-1 mt-6">
    <div className="flex items-center gap-1">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className={`h-px ${i % 2 === 0 ? "w-4 bg-[#6BBF00]" : "w-2 bg-[#6BBF00]/30"}`} />
      ))}
      <ArrowRight className="w-3 h-3 text-[#6BBF00]" />
    </div>
  </div>
);

export function ProcessSection({ dict }: { dict: Dict }) {
  const pr = dict.process;
  const steps = pr.steps as ProcessStep[];

  return (
    <section className="bg-[#F2F7EE] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <AnimateOnScroll variant="fadeUp" className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-3">
            <Leaf className="w-4 h-4" />
            {pr.badge}
          </div>
          <h2
            className="font-heading font-extrabold text-[#1C2B1A] leading-tight"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.75rem)" }}
          >
            {pr.title}{" "}
            <span className="text-[#6BBF00]">{pr.titleHighlight}</span>
          </h2>
        </AnimateOnScroll>

        {/* Steps */}
        <div className="flex flex-col lg:flex-row items-start gap-0 lg:gap-4">
          {steps.map((step, i) => {
            const Icon = stepIcons[i];
            return (
              <div
                key={i}
                className={`flex lg:flex-col items-start lg:items-center gap-6 lg:gap-0 lg:flex-1 ${
                  i < steps.length - 1 ? "pb-8 lg:pb-0" : ""
                }`}
              >
                <motion.div
                  className="flex flex-col lg:items-center lg:text-center"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Circle with icon */}
                  <div className="relative mb-6">
                    <motion.div
                      className="w-24 h-24 rounded-full border-2 border-[#6BBF00]/30 bg-white flex items-center justify-center shadow-xl shadow-green-900/10"
                      whileHover={{ scale: 1.08, borderColor: "#6BBF00" }}
                    >
                      {/* Inner circle */}
                      <div className="w-16 h-16 rounded-full bg-[#6BBF00]/10 flex items-center justify-center">
                        <Icon className="w-7 h-7 text-[#6BBF00]" />
                      </div>
                    </motion.div>
                    {/* Number badge */}
                    <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#6BBF00] text-white text-xs font-bold flex items-center justify-center shadow-md">
                      {step.number}
                    </div>
                  </div>

                  <h3 className="font-heading font-bold text-[#1C2B1A] text-lg mb-2 lg:px-4">
                    {step.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed lg:px-4">
                    {step.desc}
                  </p>
                </motion.div>

                {/* Connector between steps */}
                {i < steps.length - 1 && connector}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
