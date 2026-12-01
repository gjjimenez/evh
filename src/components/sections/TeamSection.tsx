"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";
import { FacebookIcon, TwitterIcon, LinkedinIcon, InstagramIcon } from "@/components/common/SocialIcons";
import type { Dict } from "@/i18n/server";
import { AnimateOnScroll, StaggerChildren, staggerItem } from "@/components/common/AnimateOnScroll";

type TeamMember = { name: string; role: string; badge: string };

const teamImages = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
];

const socialLinks = [FacebookIcon, TwitterIcon, LinkedinIcon, InstagramIcon];

export function TeamSection({ dict }: { dict: Dict }) {
  const t = dict.team;
  const members = t.members as TeamMember[];

  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <AnimateOnScroll variant="fadeUp" className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-[#6BBF00] text-sm font-semibold mb-3">
            <Leaf className="w-4 h-4" />
            {t.badge}
          </div>
          <h2
            className="font-heading font-extrabold text-[#1C2B1A] leading-tight"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.75rem)" }}
          >
            {t.title}{" "}
            <span className="text-[#6BBF00]">{t.titleHighlight}</span>
          </h2>
        </AnimateOnScroll>

        {/* Team cards */}
        <StaggerChildren className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {members.map((member, i) => (
            <motion.div
              key={i}
              variants={staggerItem}
              className="group flex flex-col items-center text-center"
            >
              {/* Circular image */}
              <div className="relative mb-5">
                <motion.div
                  className="relative w-44 h-44 rounded-full overflow-hidden border-4 border-[#6BBF00]/20 shadow-xl"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <Image
                    src={teamImages[i]}
                    alt={member.name}
                    fill
                    className="object-cover"
                    sizes="176px"
                  />
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-[#6BBF00]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="flex gap-2">
                      {socialLinks.map((Icon, j) => (
                        <motion.button
                          key={j}
                          className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center"
                          initial={{ scale: 0, opacity: 0 }}
                          whileInView={{ scale: 1, opacity: 0 }}
                          whileHover={{ scale: 1.1 }}
                          animate={{ scale: 1, opacity: 0 }}
                        >
                          <Icon className="w-3 h-3 text-[#1C2B1A]" />
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Badge */}
                <div className="absolute -top-1 -right-1 bg-[#6BBF00] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
                  {member.badge}
                </div>
              </div>

              <h3 className="font-heading font-bold text-[#1C2B1A] text-lg mb-1">
                {member.name}
              </h3>
              <p className="text-[#6BBF00] text-sm font-medium mb-4">{member.role}</p>

              {/* Social icons */}
              <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {socialLinks.map((Icon, j) => (
                  <button
                    key={j}
                    className="w-8 h-8 rounded-full border border-gray-200 hover:border-[#6BBF00] hover:bg-[#6BBF00] hover:text-white flex items-center justify-center transition-all duration-200"
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
