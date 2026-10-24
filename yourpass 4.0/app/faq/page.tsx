import type { Metadata } from "next";
import { FaqPageContent } from "@/components/faq/faq-page-content";

export const metadata: Metadata = {
  title: "FAQ — YourPass",
  description:
    "Questions fréquentes sur l'achat de billets, les paiements, les comptes et l'espace organisateur YourPass.",
};

export default function FaqPage() {
  return <FaqPageContent />;
}
