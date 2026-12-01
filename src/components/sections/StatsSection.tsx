"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";
import { useAvanceToneladas } from "@/hooks/useAvance";
import { Leaf } from "lucide-react";
import Link from "next/link";

function CountUp({ target, ready }: { target: number; ready: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [displayed, setDisplayed] = useState("0.00");

  useEffect(() => {
    if (!inView || !ready) return;
    const duration = 2000;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = target * eased;
      const [intPart, decPart] = current.toFixed(2).split(".");
      const intFormatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      setDisplayed(intFormatted + "." + decPart);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }, [inView, ready, target]);

  return <span ref={ref}>{displayed}</span>;
}

export function StatsSection() {
  const { t } = useI18n();

  // Avance real (toneladas CO2-e) calculado en el servidor desde la BD;
  // el valor de i18n queda como respaldo si la API no responde.
  const { toneladas, settled } = useAvanceToneladas("EVH");

  const label = t("carbonoNeutro.counterLabel");
  // const fallback = parseFloat((t("carbonoNeutro.counterValue") || "216.42").replace(/,/g, ""));
  const value = toneladas ?? 0.00;
  const meta  = t("carbonoNeutro.counterMeta");
  const isEn  = t("hero.badge").toLowerCase().includes("sustain");
  const locale = isEn ? "en" : "es";

  return (
    <section className="bg-[#6BBF00] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="flex flex-col md:flex-row items-center justify-between gap-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Left: label + description */}
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-white/70 text-xs font-bold uppercase tracking-widest mb-3">
              <Leaf className="w-3.5 h-3.5" />
              {locale === "es" ? "Huatulco Carbono Neutro" : "Huatulco Carbon Neutral"}
            </div>
            <p className="font-heading font-bold text-white text-xl md:text-2xl leading-snug max-w-xs">
              {locale === "es"
                ? "Toneladas de CO₂ compensadas en Bahías de Huatulco"
                : "Tons of CO₂ offset in Bahías de Huatulco"}
            </p>
          </div>

          {/* Center: big number */}
          <div className="text-center flex flex-col items-center">
            <p className="text-white/70 text-xs font-bold uppercase tracking-[0.2em] mb-1">
              {label}
            </p>
            <p
              className="font-heading font-extrabold text-white leading-none"
              style={{ fontSize: "clamp(3.5rem, 8vw, 6rem)" }}
            >
              <CountUp target={value} ready={settled} />
            </p>
            <div className="w-12 h-0.5 bg-white/40 rounded-full my-3" />
            <p className="text-white font-bold text-sm uppercase tracking-widest">
              {meta}
            </p>
          </div>

          {/* Right: CTA */}
          <div className="text-center md:text-right">
            <p className="text-white/70 text-sm leading-relaxed max-w-xs mb-5">
              {locale === "es"
                ? "Apoya aportando $10 M.N. por noche y neutraliza tu huella de carbono."
                : "Support by contributing $10 MXN per night and offset your carbon footprint."}
            </p>
            <Link
              href={`/${locale}/huatulco-sostenible/huatulco-carbono-neutro`}
              className="inline-flex items-center gap-2 bg-white hover:bg-white/90 text-[#6BBF00] font-bold text-sm px-7 py-3 rounded-full transition-colors duration-200 shadow-lg"
            >
              {locale === "es" ? "Conoce más" : "Learn more"}
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
