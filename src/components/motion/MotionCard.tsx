"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface MotionCardProps {
  children: ReactNode;
  className?: string;
  hoverY?: number;
  hoverScale?: number;
  delay?: number;
}

export function MotionCard({
  children,
  className,
  hoverY = -4,
  hoverScale,
}: MotionCardProps) {
  return (
    <motion.div
      className={className}
      whileHover={{
        y: hoverY,
        ...(hoverScale ? { scale: hoverScale } : {}),
      }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
