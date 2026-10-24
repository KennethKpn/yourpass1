"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { CauseService } from "@/services/cause-service";
import { Cause, CauseCategory } from "@/types/donations";
import { CAUSE_CATEGORY_LABELS } from "@/types/donations";
import { DonationsHero } from "@/components/donations/donations-hero";
import { CauseCard } from "@/components/donations/cause-card";
import { Loader } from "@/components/ui/loader";
import { cn } from "@/lib/utils";
import { User, CalendarHeart } from "lucide-react";

export default function DonsPage() {
  const [causes, setCauses] = React.useState<Cause[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<CauseCategory | "all">("all");

  React.useEffect(() => {
    CauseService.getApprovedCauses().then((data) => {
      setCauses(data);
      setLoading(false);
    });
  }, []);

  const filtered =
    filter === "all" ? causes : causes.filter((c) => c.category === filter);

  const stats = causes.reduce(
    (acc, c) => ({
      raised: acc.raised + c.raised_amount,
      contributors: acc.contributors + c.contributor_count,
    }),
    { raised: 0, contributors: 0 }
  );

  const filters: { id: CauseCategory | "all"; label: string; icon?: React.ReactNode }[] = [
    { id: "all", label: "Toutes les causes" },
    {
      id: "person",
      label: CAUSE_CATEGORY_LABELS.person,
      icon: <User className="h-4 w-4" />,
    },
    {
      id: "charity_event",
      label: CAUSE_CATEGORY_LABELS.charity_event,
      icon: <CalendarHeart className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen">
      <DonationsHero
        totalRaised={stats.raised}
        totalContributors={stats.contributors}
        activeCauses={causes.length}
      />

      <section id="causes" className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-3">Soutenir une cause</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Chaque collecte est vérifiée par l&apos;équipe YourPass avant publication.
            </p>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={cn(
                  "inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all",
                  filter === f.id
                    ? "bg-primary text-primary-foreground shadow-glow-sm"
                    : "bg-muted/80 text-muted-foreground hover:bg-muted"
                )}
              >
                {f.icon}
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader size="lg" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">
              Aucune cause dans cette catégorie pour le moment.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((cause, i) => (
                <CauseCard key={cause.id} cause={cause} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-muted/30 border-t border-border">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-2xl font-bold mb-4">Comment ça marche ?</h2>
          <div className="grid sm:grid-cols-3 gap-6 text-left">
            {[
              {
                step: "1",
                title: "Choisissez",
                text: "Parcourez les causes validées et sélectionnez celle qui vous touche.",
              },
              {
                step: "2",
                title: "Donnez",
                text: "Montant libre ou rapide, don anonyme possible, paiement sécurisé FedaPay.",
              },
              {
                step: "3",
                title: "Suivez",
                text: "La barre de progression se met à jour en temps réel après chaque don.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-5 rounded-xl border border-border bg-card/80 backdrop-blur-sm"
              >
                <span className="text-2xl font-bold text-primary/40">{item.step}</span>
                <h3 className="font-semibold mt-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
