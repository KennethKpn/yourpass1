"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/context/toast-context";
import {
  CAUSE_CATEGORY_LABELS,
  CAUSE_SUBCATEGORIES,
  CauseCategory,
} from "@/types/donations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { ArrowLeft, Heart, Shield } from "lucide-react";

export default function ProposerCausePage() {
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    category: "person" as CauseCategory,
    subcategory: "",
    image: "",
    goal_amount: "",
  });

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/auth/login?next=/dons/proposer");
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/causes/propose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          goal_amount: parseInt(form.goal_amount, 10),
          image: form.image || "/image video/welove.jpg",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");

      addToast({
        type: "success",
        title: "Cause soumise",
        message:
          "Votre collecte sera examinée par notre équipe sous 48 à 72 h.",
      });
      router.push("/dons");
    } catch (err) {
      addToast({
        type: "error",
        title: "Erreur",
        message: err instanceof Error ? err.message : "Échec de l'envoi",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link
          href="/dons"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Link>

        <Card className="shadow-premium-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              Proposer une cause solidaire
            </CardTitle>
            <p className="text-sm text-muted-foreground flex items-start gap-2 mt-2">
              <Shield className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
              Toutes les causes sont vérifiées par un administrateur avant publication
              pour protéger les donateurs.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm font-medium">Titre de la collecte</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="Ex : Aide médicale pour..."
                />
              </div>

              <div>
                <label className="text-sm font-medium">Description détaillée</label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                  rows={5}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Expliquez la situation et l'utilisation des fonds..."
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Catégorie</label>
                  <Select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as CauseCategory,
                        subcategory: "",
                      })
                    }
                    className="mt-1 w-full"
                  >
                    <option value="person">
                      {CAUSE_CATEGORY_LABELS.person}
                    </option>
                    <option value="charity_event">
                      {CAUSE_CATEGORY_LABELS.charity_event}
                    </option>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Sous-catégorie</label>
                  <Select
                    value={form.subcategory}
                    onChange={(e) =>
                      setForm({ ...form, subcategory: e.target.value })
                    }
                    className="mt-1 w-full"
                  >
                    <option value="">Choisir...</option>
                    {CAUSE_SUBCATEGORIES[form.category].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">
                  Objectif financier (FCFA)
                </label>
                <Input
                  type="number"
                  min={50000}
                  value={form.goal_amount}
                  onChange={(e) =>
                    setForm({ ...form, goal_amount: e.target.value })
                  }
                  required
                  className="mt-1"
                  placeholder="500000"
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  URL image (optionnel)
                </label>
                <Input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="mt-1"
                  placeholder="https://..."
                />
              </div>

              <Button
                type="submit"
                variant="gradient"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? <Loader size="sm" /> : "Soumettre pour validation"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
