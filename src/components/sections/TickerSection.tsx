"use client";

import Image from "next/image";
import { useI18n } from "@/components/providers/I18nProvider";

export function TickerSection() {
  const { tArray } = useI18n();
  const items = tArray("ticker.items");

  const withImages = items.map((label, i) => ({
    label,
    src: `/assets/webp/usos-${String(i + 1).padStart(2, "0")}.webp`,
  }));

  // Triple para loop sin saltos visibles
  const tripled = [...withImages, ...withImages, ...withImages];

  return (
    <div className="bg-[#6BBF00] py-4 overflow-hidden">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          width: "max-content",
          animation: "evh-ticker 50s linear infinite",
        }}
      >
        {tripled.map((item, i) => (
          <span
            key={i}
            style={{ display: "inline-flex", alignItems: "center", gap: "10px", flexShrink: 0 }}
          >
            <span style={{ position: "relative", width: 40, height: 40, flexShrink: 0, display: "inline-block" }}>
              <Image
                src={item.src}
                alt={item.label}
                fill
                sizes="40px"
                className="object-contain drop-shadow-sm"
              />
            </span>
            <span style={{ whiteSpace: "nowrap", color: "white", fontWeight: 600, fontSize: 14 }}>
              {item.label}
            </span>
            <span style={{ color: "rgba(255,255,255,0.3)", margin: "0 20px" }}>✦</span>
          </span>
        ))}
      </div>

      <style>{`
        @keyframes evh-ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
      `}</style>
    </div>
  );
}
