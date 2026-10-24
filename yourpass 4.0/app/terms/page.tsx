import type { Metadata } from "next";
import { LegalDocLayout } from "@/components/legal/legal-doc-layout";
import { termsMeta, termsSections } from "@/content/legal/terms";

export const metadata: Metadata = {
  title: "Conditions d'utilisation — YourPass",
  description: termsMeta.description,
};

export default function TermsPage() {
  return (
    <LegalDocLayout
      title={termsMeta.title}
      description={termsMeta.description}
      lastUpdated={termsMeta.lastUpdated}
      sections={termsSections}
    />
  );
}
