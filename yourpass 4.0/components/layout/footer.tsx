import * as React from "react";
import Link from "next/link";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  ShieldCheck,
  Smartphone,
  MapPin,
  Mail,
  Heart,
} from "lucide-react";
import { YourPassLogo } from "@/components/ui/logo";

const footerLinks = {
  decouvrir: [
    { label: "Tous les événements", href: "/events" },
    { label: "Festivals & Concerts", href: "/events?category=Festival" },
    { label: "Patrimoine & Vodun", href: "/events?category=Culture" },
    { label: "Gastronomie & Sorties", href: "/events?category=Gastronomie" },
    { label: "Dons & Solidarité", href: "/dons" },
  ],
  organisateurs: [
    { label: "Créer un événement", href: "/events/create" },
    { label: "Espace Organisateur", href: "/auth/login?role=organizer" },
    { label: "Scanner de billets", href: "/dashboard" },
    { label: "Tarifs & Commissions", href: "/contact" },
  ],
  support: [
    { label: "Centre d'aide & FAQ", href: "/faq" },
    { label: "Nous contacter", href: "/contact" },
    { label: "Vérifier un billet", href: "/events" },
    { label: "Statut du service", href: "/faq" },
  ],
  legal: [
    { label: "Conditions Générales", href: "/terms" },
    { label: "Politique de Confidentialité", href: "/privacy" },
    { label: "Mentions Légales", href: "/terms" },
  ],
};

const socialLinks = [
  { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
  { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
  { icon: Twitter, href: "https://twitter.com", label: "X (Twitter)" },
  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
];

export function Footer() {
  return (
    <footer className="bg-[#0C0E14] text-white border-t border-[#1C1F2B]">
      {/* Trust Highlights Strip */}
      <div className="border-b border-white/5 py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Réseaux de paiement</h4>
                <p className="text-xs text-white/60">Payez par Mobile Money ou carte bancaire</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">QR Code Sécurisé</h4>
                <p className="text-xs text-white/60">Billets infalsifiables et vérification temps réel</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Support Local au Bénin</h4>
                <p className="text-xs text-white/60">Équipe disponible à Cotonou 7j/7</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container mx-auto px-4 max-w-7xl py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block focus:outline-none">
              <YourPassLogo size="lg" variant="dark" showBadge={true} />
            </Link>
            <p className="text-xs text-white/65 leading-relaxed max-w-sm">
              La plateforme de référence pour découvrir, réserver et vivre les plus grands événements au Bénin. De WeLoveEya aux Vodun Days, accédez aux meilleures expériences culturelles en toute sécurité.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-white/60">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <span>Cotonou, République du Bénin</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/60">
              <Mail className="h-4 w-4 text-primary shrink-0" />
              <span>support@yourpass.bj</span>
            </div>

            {/* Social Icons */}
            <div className="flex space-x-3 pt-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-primary hover:text-white text-white/70 flex items-center justify-center transition-all duration-200"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-white/90 mb-4">
              Découvrir
            </h3>
            <ul className="space-y-2.5">
              {footerLinks.decouvrir.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs text-white/60 hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-white/90 mb-4">
              Organisateurs
            </h3>
            <ul className="space-y-2.5">
              {footerLinks.organisateurs.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs text-white/60 hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-white/90 mb-4">
              Assistance
            </h3>
            <ul className="space-y-2.5">
              {footerLinks.support.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-xs text-white/60 hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-white/90 mb-4">
              Légal
            </h3>
            <ul className="space-y-2.5">
              {footerLinks.legal.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-xs text-white/60 hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} YourPass Technologies. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <span className="text-[11px] text-white/40">Paiements acceptés :</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-white/80 font-semibold text-[10px]">Mobile Money</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-white/80 font-semibold text-[10px]">Visa / Mastercard</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
