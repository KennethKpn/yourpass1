"use client";

import * as React from "react";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/context/toast-context";
import { Cause } from "@/types/donations";
import { DONATION_PRESETS, formatXof } from "@/lib/donation-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { Heart, Lock, Smartphone, CreditCard } from "lucide-react";

interface DonationFormProps {
  cause: Cause;
}

export function DonationForm({ cause }: DonationFormProps) {
  const { user, profile } = useAuth();
  const { addToast } = useToast();
  const [amount, setAmount] = React.useState(5000);
  const [customAmount, setCustomAmount] = React.useState("");
  const [firstname, setFirstname] = React.useState("");
  const [lastname, setLastname] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [isAnonymous, setIsAnonymous] = React.useState(false);
  const [paying, setPaying] = React.useState(false);

  React.useEffect(() => {
    if (profile) {
      setFirstname(profile.firstname || "");
      setLastname(profile.lastname || "");
      setEmail(profile.email || user?.email || "");
    } else if (user?.email) {
      setEmail(user.email);
    }
  }, [profile, user]);

  const finalAmount = customAmount
    ? parseInt(customAmount.replace(/\D/g, ""), 10) || 0
    : amount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (finalAmount < 500) {
      addToast({
        type: "error",
        title: "Montant trop faible",
        message: "Le don minimum est de 500 FCFA",
      });
      return;
    }

    setPaying(true);
    try {
      const res = await fetch("/api/donations/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cause_id: cause.id,
          cause_title: cause.title,
          amount: finalAmount,
          user_id: user?.id,
          message: message.trim() || undefined,
          is_anonymous: isAnonymous,
          customer: {
            firstname: isAnonymous ? "Donateur" : firstname,
            lastname: isAnonymous ? "Anonyme" : lastname,
            email,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Paiement impossible");

      if (data.payment_url) {
        window.location.href = data.payment_url;
      }
    } catch (err) {
      addToast({
        type: "error",
        title: "Erreur",
        message: err instanceof Error ? err.message : "Échec du don",
      });
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="text-sm font-medium mb-3 block">Montant du don</label>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {DONATION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAmount(preset);
                setCustomAmount("");
              }}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                amount === preset && !customAmount
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/40"
              }`}
            >
              {formatXof(preset)}
            </button>
          ))}
        </div>
        <Input
          type="number"
          min={500}
          placeholder="Montant personnalisé (FCFA)"
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
        />
      </div>

      {!isAnonymous && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Prénom</label>
            <Input
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Nom</label>
            <Input
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              required
              className="mt-1"
            />
          </div>
        </div>
      )}

      <div>
        <label className="text-sm font-medium">Email</label>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1"
        />
      </div>

      <div>
        <label className="text-sm font-medium">Message de soutien (optionnel)</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          maxLength={300}
          placeholder="Un mot d'encouragement..."
          className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="rounded border-border text-primary focus:ring-primary"
        />
        <span className="text-sm text-muted-foreground">Don anonyme</span>
      </label>

      <div className="p-4 rounded-xl bg-muted/50 border border-border/50 space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Paiement sécurisé
        </p>
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            <Smartphone className="h-4 w-4" />
            FedaPay · Mobile Money
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground opacity-60">
            <CreditCard className="h-4 w-4" />
            Stripe (bientôt)
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground opacity-60">
            PayPal (bientôt)
          </span>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Lock className="h-3 w-3" />
          Transactions chiffrées · Causes validées par notre équipe
        </p>
      </div>

      <Button
        type="submit"
        variant="gradient"
        size="lg"
        className="w-full"
        disabled={paying}
      >
        {paying ? (
          <Loader size="sm" />
        ) : (
          <>
            <Heart className="h-4 w-4 mr-2" />
            Donner {formatXof(finalAmount)}
          </>
        )}
      </Button>
    </form>
  );
}
