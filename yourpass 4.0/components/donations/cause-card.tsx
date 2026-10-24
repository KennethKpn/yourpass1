"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ArrowRight } from "lucide-react";
import { Cause } from "@/types/donations";
import { CAUSE_CATEGORY_LABELS } from "@/types/donations";
import { CauseProgress } from "./cause-progress";
import { Button } from "@/components/ui/button";

interface CauseCardProps {
  cause: Cause;
  index?: number;
}

export function CauseCard({ cause, index = 0 }: CauseCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group"
    >
      <div className="h-full rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm overflow-hidden shadow-premium-sm hover:shadow-premium-lg hover:border-primary/25 transition-all duration-300">
        <div className="relative h-44 overflow-hidden">
          <img
            src={cause.image}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-medium rounded-full bg-white/90 text-foreground backdrop-blur-sm">
            {CAUSE_CATEGORY_LABELS[cause.category]}
          </span>
          {cause.subcategory && (
            <span className="absolute top-3 right-3 px-2.5 py-1 text-xs rounded-full bg-primary/90 text-white">
              {cause.subcategory}
            </span>
          )}
        </div>
        <div className="p-5 space-y-4">
          <div>
            <h3 className="font-semibold text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {cause.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
              {cause.description}
            </p>
          </div>
          <CauseProgress
            raised={cause.raised_amount}
            goal={cause.goal_amount}
            contributorCount={cause.contributor_count}
            size="sm"
          />
          <Link href={`/dons/${cause.id}`}>
            <Button variant="gradient" className="w-full group/btn">
              <Heart className="h-4 w-4 mr-2" />
              Soutenir
              <ArrowRight className="h-4 w-4 ml-auto opacity-0 -translate-x-2 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all" />
            </Button>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
