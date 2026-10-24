"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DonationsHeroProps {
  totalRaised?: number;
  totalContributors?: number;
  activeCauses?: number;
}

export function DonationsHero({
  totalRaised = 0,
  totalContributors = 0,
  activeCauses = 0,
}: DonationsHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border pt-24 pb-16 md:pt-28 md:pb-20">
      <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 via-primary/10 to-background" />
      <motion.div
        className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <div className="container relative mx-auto px-4 max-w-5xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20 mb-6">
            <Heart className="h-4 w-4 fill-primary/30" />
            Solidarité YourPass
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-balance">
            Soutenir une cause qui compte
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 text-balance">
            Aidez des personnes en difficulté et des événements caritatifs validés
            par notre équipe. Chaque don fait la différence, en toute transparence.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            <Link href="#causes">
              <Button variant="gradient" size="lg">
                Découvrir les causes
              </Button>
            </Link>
            <Link href="/dons/proposer">
              <Button variant="outline" size="lg">
                Proposer une cause
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {[
              {
                icon: Heart,
                label: "Collecté",
                value: totalRaised.toLocaleString("fr-FR") + " FCFA",
              },
              {
                icon: Users,
                label: "Contributeurs",
                value: totalContributors.toLocaleString("fr-FR"),
              },
              {
                icon: Shield,
                label: "Causes actives",
                value: String(activeCauses),
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="p-4 rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm"
              >
                <stat.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="text-lg font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
