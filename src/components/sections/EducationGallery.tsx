"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ArrowUpRight,
  GraduationCap, Mic2, Package, Recycle, Battery,
  Smile, Leaf, Trees, Box, Waves, Radio, Globe,
  Megaphone, Building2, Star, Award, Users, Landmark
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type GalleryImage = {
  src: string;
  blurDataURL: string;
  width: number;
  height: number;
  title: string;
  description: string;
};

const ICONS: LucideIcon[] = [
  GraduationCap, Mic2, Package, Recycle, Battery,
  Smile, Leaf, Trees, Box, Waves, Radio, Globe,
  Megaphone, Building2, Star, Award, Users, Landmark,
];

export function EducationGallery({ images }: { images: GalleryImage[] }) {
  const [selected, setSelected] = useState<number | null>(null);

  const prev = useCallback(() =>
    setSelected((s) => s !== null ? (s - 1 + images.length) % images.length : null),
    [images.length]
  );
  const next = useCallback(() =>
    setSelected((s) => s !== null ? (s + 1) % images.length : null),
    [images.length]
  );
  const close = useCallback(() => setSelected(null), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected === null) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, prev, next, close]);

  useEffect(() => {
    document.body.style.overflow = selected !== null ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [selected]);

  return (
    <>
      {/* ── Card grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((img, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <article
              key={img.src}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden flex flex-col group"
            >
              {/* Image */}
              <div
                className="relative overflow-hidden cursor-zoom-in"
                style={{ aspectRatio: "16/10" }}
                onClick={() => setSelected(i)}
              >
                <Image
                  src={img.src}
                  alt={img.title}
                  fill
                  placeholder="blur"
                  blurDataURL={img.blurDataURL}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-[#1C2B1A]/0 group-hover:bg-[#1C2B1A]/10 transition-colors duration-300" />
              </div>

              {/* Body */}
              <div className="px-5 pt-4 pb-5 flex flex-col flex-1 relative">
                {/* Green icon badge — overlapping image */}
                <div className="absolute -top-5 left-5 w-10 h-10 rounded-full bg-[#6BBF00] flex items-center justify-center shadow-md">
                  <Icon className="w-5 h-5 text-white" />
                </div>

                <div className="mt-5">
                  <h3 className="font-heading font-bold text-[#1C2B1A] text-base leading-snug mb-2">
                    {img.title}
                  </h3>
                  <div className="w-8 h-0.5 bg-[#6BBF00] mb-3 rounded-full" />
                  <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 flex-1">
                    {img.description}
                  </p>
                </div>

                <button
                  onClick={() => setSelected(i)}
                  className="mt-4 flex items-center justify-between text-sm font-semibold text-[#1C2B1A] hover:text-[#6BBF00] transition-colors duration-200 pt-4 border-t border-gray-100"
                >
                  <span>Ver más</span>
                  <span className="w-7 h-7 rounded-full border border-current flex items-center justify-center">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {selected !== null && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
            onClick={close}
          >
            {/* Close */}
            <button
              aria-label="Cerrar"
              onClick={close}
              className="absolute top-4 right-4 z-20 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Prev */}
            <button
              aria-label="Anterior"
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-3 md:left-5 z-20 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>

            {/* Next */}
            <button
              aria-label="Siguiente"
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-3 md:right-5 z-20 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <ChevronRight className="w-8 h-8" />
            </button>

            {/* Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selected}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.18 }}
                className="bg-white rounded-2xl overflow-hidden max-w-2xl w-full mx-10 md:mx-16 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Image */}
                <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                  <Image
                    src={images[selected].src}
                    alt={images[selected].title}
                    fill
                    placeholder="blur"
                    blurDataURL={images[selected].blurDataURL}
                    className="object-cover"
                    sizes="(max-width: 768px) 95vw, 672px"
                    priority
                  />
                </div>

                {/* Text */}
                <div className="p-6">
                  <h3 className="font-heading font-bold text-[#1C2B1A] text-lg leading-snug mb-2">
                    {images[selected].title}
                  </h3>
                  <div className="w-10 h-0.5 bg-[#6BBF00] mb-3 rounded-full" />
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {images[selected].description}
                  </p>
                  <p className="text-xs text-gray-400 mt-4 text-right tabular-nums">
                    {selected + 1} / {images.length}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
