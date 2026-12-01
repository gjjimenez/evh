"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useAvanceToneladas } from "@/hooks/useAvance";

interface CarbonCounterProps {
  label: string;
  meta: string;    // "META 131,908"
}

export function CarbonCounter({ label, meta }: CarbonCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [displayed, setDisplayed] = useState("0.00");

  // Avance real (toneladas CO2-e) calculado en el servidor desde la BD;
  // mientras no llegue (o si falla), se anima hacia el valor de respaldo.
  const { toneladas, settled } = useAvanceToneladas("EVH");
  const target = toneladas ?? 0.00;

  useEffect(() => {
    if (!inView || !settled) return;
    const duration = 1800;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = target * eased;
      // Formatear con coma de miles y 2 decimales
      const [intPart, decPart] = current.toFixed(2).split(".");
      const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + decPart;
      setDisplayed(formatted);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }, [inView, settled, target]);

  return (
    <div
      ref={ref}
      className="bg-[#6BBF00] text-white rounded-xl px-5 py-4 min-w-[160px] text-center shrink-0"
    >
      <p className="text-[9px] font-bold uppercase tracking-widest text-white/70 mb-1">
        {label}
      </p>
      <p
        className="font-heading font-extrabold leading-none text-white"
        style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)" }}
      >
        {displayed}
      </p>
      <p className="text-[10px] font-semibold text-white/80 mt-1 uppercase tracking-wide">
        {meta}
      </p>
    </div>
  );
}
