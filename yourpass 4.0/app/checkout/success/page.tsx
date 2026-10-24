"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { CheckCircle, Ticket } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const txId = searchParams.get("id");
  const status = searchParams.get("status");
  const [message, setMessage] = useState("Vérification du paiement...");

  useEffect(() => {
    if (status === "approved" || status === "paid" || txId) {
      setMessage("Votre paiement a été confirmé. Vos billets sont disponibles dans votre compte.");
    } else {
      setMessage("Merci ! Si le paiement est validé, vous recevrez un email avec votre billet.");
    }
  }, [status, txId]);

  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4">
      <Card className="max-w-md w-full shadow-premium-lg">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Paiement réussi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <p className="text-muted-foreground">{message}</p>
          {txId && (
            <p className="text-xs font-mono text-muted-foreground">
              Transaction : {txId}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <Link href="/dashboard/tickets">
              <Button variant="gradient" className="w-full">
                <Ticket className="h-4 w-4 mr-2" />
                Voir mes billets
              </Button>
            </Link>
            <Link href="/events">
              <Button variant="outline" className="w-full">
                Découvrir d&apos;autres événements
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader size="lg" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
