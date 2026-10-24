"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { Heart, CheckCircle } from "lucide-react";

function MerciContent() {
  const searchParams = useSearchParams();
  const txId = searchParams.get("id");

  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <Card className="shadow-premium-lg text-center border-primary/20">
          <CardHeader>
            <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Merci pour votre don</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              Votre générosité fait la différence. Si le paiement est confirmé,
              vous recevrez un email de remerciement.
            </p>
            {txId && (
              <p className="text-xs font-mono text-muted-foreground">
                Réf. {txId}
              </p>
            )}
            <div className="flex flex-col gap-3">
              <Link href="/dons">
                <Button variant="gradient" className="w-full">
                  <Heart className="h-4 w-4 mr-2" />
                  Voir d&apos;autres causes
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Retour à l&apos;accueil
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default function MerciPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader size="lg" />
        </div>
      }
    >
      <MerciContent />
    </Suspense>
  );
}
