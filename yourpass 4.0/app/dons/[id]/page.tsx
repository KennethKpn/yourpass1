"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { CauseService } from "@/services/cause-service";
import { Cause } from "@/types/donations";
import { CAUSE_CATEGORY_LABELS } from "@/types/donations";
import { CauseProgress } from "@/components/donations/cause-progress";
import { DonationForm } from "@/components/donations/donation-form";
import { Loader } from "@/components/ui/loader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Shield } from "lucide-react";

export default function CauseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [cause, setCause] = React.useState<Cause | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    CauseService.getCauseById(params.id as string).then((data) => {
      if (!data || data.status !== "approved") {
        router.push("/dons");
        return;
      }
      setCause(data);
      setLoading(false);
    });
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (!cause) return null;

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <Link
          href="/dons"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour aux causes
        </Link>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-2xl overflow-hidden border border-border shadow-premium-lg">
              <img
                src={cause.image}
                alt=""
                className="w-full h-64 md:h-80 object-cover"
              />
            </div>
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary">
                  {CAUSE_CATEGORY_LABELS[cause.category]}
                </span>
                {cause.subcategory && (
                  <span className="px-3 py-1 text-xs rounded-full bg-muted text-muted-foreground">
                    {cause.subcategory}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-3 py-1 text-xs rounded-full bg-green-500/10 text-green-700">
                  <Shield className="h-3 w-3" />
                  Cause validée
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4">{cause.title}</h1>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {cause.description}
              </p>
            </div>
            <Card className="shadow-premium">
              <CardHeader>
                <CardTitle>Progression de la collecte</CardTitle>
              </CardHeader>
              <CardContent>
                <CauseProgress
                  raised={cause.raised_amount}
                  goal={cause.goal_amount}
                  contributorCount={cause.contributor_count}
                  size="lg"
                />
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <Card className="shadow-premium-lg border-primary/10">
                <CardHeader>
                  <CardTitle>Faire un don</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Soutenez cette cause en quelques clics
                  </p>
                </CardHeader>
                <CardContent>
                  <DonationForm cause={cause} />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
