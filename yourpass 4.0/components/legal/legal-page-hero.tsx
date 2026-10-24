"use client";

import { motion } from "framer-motion";

interface LegalPageHeroProps {
  title: string;
  description: string;
  lastUpdated?: string;
  badge?: string;
}

export function LegalPageHero({
  title,
  description,
  lastUpdated,
  badge,
}: LegalPageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/5 via-background to-background pt-24 pb-16 md:pt-28 md:pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent)]" />
      <div className="container relative mx-auto px-4 max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {badge && (
            <span className="inline-block mb-4 px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary border border-primary/20">
              {badge}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-balance">
            {title}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            {description}
          </p>
          {lastUpdated && (
            <p className="mt-6 text-sm text-muted-foreground">
              Dernière mise à jour :{" "}
              <time dateTime={lastUpdated}>{lastUpdated}</time>
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
