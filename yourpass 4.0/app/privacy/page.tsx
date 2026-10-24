import type { Metadata } from "next";
import { LegalDocLayout } from "@/components/legal/legal-doc-layout";
import { privacyMeta, privacySections } from "@/content/legal/privacy";

export const metadata: Metadata = {
  title: "Politique de confidentialité — YourPass",
  description: privacyMeta.description,
};

export default function PrivacyPage() {
  return (
    <LegalDocLayout
      title={privacyMeta.title}
      description={privacyMeta.description}
      lastUpdated={privacyMeta.lastUpdated}
      sections={privacySections}
    />
  );
}
