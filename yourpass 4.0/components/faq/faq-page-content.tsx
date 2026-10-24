"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, MessageCircle, Shield, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LegalPageHero } from "@/components/legal/legal-page-hero";
import { FaqAccordion } from "./faq-accordion";
import { faqCategories, FaqCategory } from "@/content/legal/faq";
import { cn } from "@/lib/utils";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function FaqPageContent() {
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState(faqCategories[0].id);
  const [openId, setOpenId] = React.useState<string | null>(null);

  const filteredCategories = React.useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return faqCategories;

    return faqCategories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            normalize(item.question).includes(q) ||
            normalize(item.answer).includes(q)
        ),
      }))
      .filter((cat) => cat.items.length > 0) as FaqCategory[];
  }, [query]);

  React.useEffect(() => {
    if (
      filteredCategories.length > 0 &&
      !filteredCategories.find((c) => c.id === activeCategory)
    ) {
      setActiveCategory(filteredCategories[0].id);
    }
  }, [filteredCategories, activeCategory]);

  const currentCategory =
    filteredCategories.find((c) => c.id === activeCategory) ??
    filteredCategories[0];

  return (
    <div className="min-h-screen">
      <LegalPageHero
        title="Centre d'aide"
        description="Trouvez rapidement des réponses sur les billets, les paiements, votre compte et l'espace organisateur."
        badge="FAQ"
      />

      <div className="container mx-auto px-4 py-12 md:py-16 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative mb-10"
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Rechercher une question..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 h-14 text-base rounded-xl border-border shadow-premium-sm focus:shadow-premium"
          />
        </motion.div>

        {filteredCategories.length === 0 ? (
          <div className="text-center py-16 rounded-xl border border-dashed border-border">
            <p className="text-muted-foreground mb-4">
              Aucun résultat pour « {query} »
            </p>
            <Button variant="outline" onClick={() => setQuery("")}>
              Effacer la recherche
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2 mb-10 overflow-x-auto pb-2">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setOpenId(null);
                  }}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200",
                    activeCategory === cat.id
                      ? "bg-primary text-primary-foreground shadow-glow-sm"
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  )}
                >
                  <span className="mr-1.5">{cat.emoji}</span>
                  {cat.title}
                </button>
              ))}
            </div>

            {currentCategory && (
              <motion.div
                key={currentCategory.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-3"
              >
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <span>{currentCategory.emoji}</span>
                  {currentCategory.title}
                </h2>
                {currentCategory.items.map((item) => (
                  <FaqAccordion
                    key={item.id}
                    id={item.id}
                    question={item.question}
                    answer={item.answer}
                    isOpen={openId === item.id}
                    onToggle={() =>
                      setOpenId(openId === item.id ? null : item.id)
                    }
                  />
                ))}
              </motion.div>
            )}
          </>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 grid sm:grid-cols-3 gap-4"
        >
          <Link
            href="/contact"
            className="group p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-premium transition-all"
          >
            <MessageCircle className="h-8 w-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold mb-1">Nous contacter</h3>
            <p className="text-sm text-muted-foreground">
              Une question sans réponse ? Écrivez-nous.
            </p>
          </Link>
          <Link
            href="/privacy"
            className="group p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-premium transition-all"
          >
            <Shield className="h-8 w-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold mb-1">Confidentialité</h3>
            <p className="text-sm text-muted-foreground">
              Comment nous protégeons vos données.
            </p>
          </Link>
          <Link
            href="/terms"
            className="group p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-premium transition-all"
          >
            <FileText className="h-8 w-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold mb-1">Conditions</h3>
            <p className="text-sm text-muted-foreground">
              Règles d&apos;utilisation de la plateforme.
            </p>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
