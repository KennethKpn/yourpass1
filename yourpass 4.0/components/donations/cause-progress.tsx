"use client";

import { motion } from "framer-motion";
import { getProgressPercent, formatXof } from "@/lib/donation-utils";

interface CauseProgressProps {
  raised: number;
  goal: number;
  contributorCount: number;
  size?: "sm" | "md" | "lg";
}

export function CauseProgress({
  raised,
  goal,
  contributorCount,
  size = "md",
}: CauseProgressProps) {
  const percent = getProgressPercent(raised, goal);
  const reached = percent >= 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline gap-2 text-sm">
        <span className="font-semibold text-foreground">
          {formatXof(raised)}
        </span>
        <span className="text-muted-foreground">
          sur {formatXof(goal)}
        </span>
      </div>
      <div
        className={`w-full bg-muted/80 rounded-full overflow-hidden ${
          size === "lg" ? "h-3" : size === "sm" ? "h-1.5" : "h-2"
        }`}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full ${
            reached
              ? "bg-gradient-to-r from-green-500 to-emerald-400"
              : "bg-gradient-to-r from-primary to-primary/70"
          }`}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{contributorCount} contributeur{contributorCount !== 1 ? "s" : ""}</span>
        <span className={reached ? "text-green-600 font-medium" : ""}>
          {percent}% {reached && "· Objectif atteint"}
        </span>
      </div>
    </div>
  );
}
