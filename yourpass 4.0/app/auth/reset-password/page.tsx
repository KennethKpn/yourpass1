"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/context/toast-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updatePassword } = useAuth();
  const { addToast } = useToast();
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);

  const isResetFlow = searchParams.get("type") === "recovery";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      addToast({
        type: "error",
        title: "Erreur",
        message: "Les mots de passe ne correspondent pas",
      });
      return;
    }

    if (password.length < 6) {
      addToast({
        type: "error",
        title: "Erreur",
        message: "Le mot de passe doit contenir au moins 6 caractères",
      });
      return;
    }

    setLoading(true);

    try {
      await updatePassword(password);
      setSuccess(true);
      addToast({
        type: "success",
        title: "Succès",
        message: "Votre mot de passe a été réinitialisé avec succès",
      });
      
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
    } catch (error: any) {
      addToast({
        type: "error",
        title: "Erreur",
        message: error.message || "Une erreur est survenue",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isResetFlow) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/5 p-4">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="shadow-premium-lg">
            <CardHeader className="space-y-4 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-premium flex items-center justify-center shadow-glow animate-in zoom-in-95 duration-300 delay-200">
                <Mail className="h-8 w-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">Réinitialiser le mot de passe</CardTitle>
                <CardDescription className="mt-2">
                  Entrez votre adresse email pour recevoir un lien de réinitialisation
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <ForgotPasswordForm />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/5 p-4">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
        <Card className="shadow-premium-lg">
          <CardHeader className="space-y-4 text-center">
            {success ? (
              <>
                <div className="w-16 h-16 mx-auto rounded-2xl bg-green-500 flex items-center justify-center shadow-glow animate-in zoom-in-95 duration-300 delay-200">
                  <CheckCircle className="h-8 w-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Mot de passe mis à jour</CardTitle>
                  <CardDescription className="mt-2">
                    Vous serez redirigé vers la page de connexion...
                  </CardDescription>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-premium flex items-center justify-center shadow-glow animate-in zoom-in-95 duration-300 delay-200">
                  <Mail className="h-8 w-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Nouveau mot de passe</CardTitle>
                  <CardDescription className="mt-2">
                    Entrez votre nouveau mot de passe
                  </CardDescription>
                </div>
              </>
            )}
          </CardHeader>
          {!success && (
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium">
                    Nouveau mot de passe
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-sm font-medium">
                    Confirmer le mot de passe
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <Button type="submit" variant="gradient" className="w-full" disabled={loading}>
                  {loading ? <Loader size="sm" /> : "Mettre à jour le mot de passe"}
                </Button>
              </form>
              <div className="mt-4 text-center">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour à la connexion
                </Link>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}

function ForgotPasswordForm() {
  const { resetPassword } = useAuth();
  const { addToast } = useToast();
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await resetPassword(email);
      setSent(true);
      addToast({
        type: "success",
        title: "Email envoyé",
        message: "Un lien de réinitialisation a été envoyé à votre adresse email",
      });
    } catch (error: any) {
      addToast({
        type: "error",
        title: "Erreur",
        message: error.message || "Une erreur est survenue",
      });
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-green-500 flex items-center justify-center shadow-glow animate-in zoom-in-95 duration-300">
          <CheckCircle className="h-8 w-8 text-white" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">
            Vérifiez votre boîte de réception pour le lien de réinitialisation
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium">
          Adresse email
        </label>
        <Input
          id="email"
          type="email"
          placeholder="vous@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>
      <Button type="submit" variant="gradient" className="w-full" disabled={loading}>
        {loading ? <Loader size="sm" /> : "Envoyer le lien de réinitialisation"}
      </Button>
      <div className="mt-4 text-center">
        <Link
          href="/auth/login"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la connexion
        </Link>
      </div>
    </form>
  );
}
