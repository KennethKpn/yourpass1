"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";

interface LegalSectionProps {
  id: string;
  title: string;
  content: string[];
  index: number;
}

export const LegalSection = forwardRef<HTMLElement, LegalSectionProps>(
  function LegalSection({ id, title, content, index }, ref) {
    return (
      <motion.section
        ref={ref}
        id={id}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.4, delay: index * 0.05 }}
        className="scroll-mt-28"
      >
        <h2 className="text-2xl font-semibold tracking-tight mb-4 text-foreground">
          {title}
        </h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          {content.map((paragraph, i) => (
            <p key={i} className="text-[15px] md:text-base">
              {paragraph}
            </p>
          ))}
        </div>
      </motion.section>
    );
  }
);
