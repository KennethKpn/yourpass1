export interface LegalSection {
  id: string;
  title: string;
  content: string[];
}

export const privacyMeta = {
  title: "Politique de confidentialité",
  description:
    "Comment YourPass collecte, utilise et protège vos données personnelles.",
  lastUpdated: "15 mai 2026",
};

export const privacySections: LegalSection[] = [
  {
    id: "introduction",
    title: "Introduction",
    content: [
      "YourPass (« nous », « la plateforme ») est une solution de billetterie en ligne dédiée aux événements au Bénin et en Afrique de l'Ouest. Notre mission est de simplifier l'achat et la gestion de billets tout en garantissant la confiance des participants et des organisateurs.",
      "La présente politique de confidentialité explique quelles données nous collectons, pourquoi nous les utilisons, comment nous les protégeons et quels sont vos droits. En utilisant YourPass, vous acceptez les pratiques décrites dans ce document.",
    ],
  },
  {
    id: "donnees-collectees",
    title: "Données collectées",
    content: [
      "Nous collectons uniquement les données nécessaires au fonctionnement du service :",
      "• Identité : prénom, nom, adresse email, numéro de téléphone (optionnel).",
      "• Compte : identifiant utilisateur, rôle (utilisateur, organisateur, administrateur), date de création du compte.",
      "• Transactions : montants, références de paiement FedaPay, historique d'achats de billets.",
      "• Événements : pour les organisateurs, informations sur les événements créés (titre, date, lieu, tarifs, visuels).",
      "• Activité : pages consultées, interactions avec la plateforme, logs techniques (adresse IP, type de navigateur) à des fins de sécurité.",
      "Nous ne collectons pas de données sensibles (origine ethnique, opinions politiques, etc.) sans base légale explicite.",
    ],
  },
  {
    id: "utilisation",
    title: "Utilisation des données",
    content: [
      "Vos données sont utilisées pour :",
      "• Émettre et gérer vos billets électroniques avec QR code unique.",
      "• Traiter les paiements et confirmer vos achats.",
      "• Permettre aux organisateurs de gérer leurs événements, ventes et contrôles d'accès.",
      "• Assurer la sécurité de la plateforme (détection de fraude, prévention des abus).",
      "• Améliorer nos services (analyses agrégées et anonymisées).",
      "• Répondre à vos demandes de support client.",
      "Nous ne vendons jamais vos données personnelles à des tiers à des fins publicitaires.",
    ],
  },
  {
    id: "securite",
    title: "Sécurité",
    content: [
      "La protection de vos données est une priorité :",
      "• Chiffrement TLS/HTTPS pour toutes les communications entre votre navigateur et nos serveurs.",
      "• Hébergement des données sur Supabase, infrastructure conforme aux standards de l'industrie.",
      "• Paiements traités exclusivement par FedaPay — YourPass ne conserve pas vos données bancaires complètes.",
      "• Accès aux données limité aux personnels autorisés, selon le principe du moindre privilège.",
      "• QR codes uniques et vérification en temps réel pour prévenir la contrefaçon de billets.",
      "En cas d'incident de sécurité affectant vos données, nous vous informerons dans les délais requis par la réglementation applicable.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies",
    content: [
      "YourPass utilise des cookies et technologies similaires pour :",
      "• Cookies essentiels : maintenir votre session de connexion et sécuriser l'accès à votre compte.",
      "• Cookies de préférences : mémoriser vos choix d'interface (langue, affichage).",
      "• Cookies analytiques : comprendre l'utilisation globale de la plateforme (pages visitées, parcours) via des outils comme Vercel Analytics, de manière agrégée.",
      "Vous pouvez configurer votre navigateur pour refuser les cookies non essentiels. Le refus des cookies essentiels peut limiter certaines fonctionnalités (connexion, achat de billets).",
      "Pour toute question sur les cookies, contactez-nous à privacy@yourpass.bj.",
    ],
  },
  {
    id: "droits",
    title: "Droits des utilisateurs",
    content: [
      "Conformément aux lois applicables en matière de protection des données, vous disposez des droits suivants :",
      "• Accès : obtenir une copie des données personnelles que nous détenons sur vous.",
      "• Rectification : corriger des informations inexactes ou incomplètes.",
      "• Suppression : demander la suppression de votre compte et de vos données, sous réserve des obligations légales de conservation.",
      "• Opposition : vous opposer à certains traitements pour des motifs légitimes.",
      "• Portabilité : recevoir vos données dans un format structuré lorsque techniquement possible.",
      "Pour exercer ces droits, envoyez un email à privacy@yourpass.bj en précisant votre demande et une pièce d'identité si nécessaire. Nous répondons sous 30 jours.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    content: [
      "Pour toute question relative à cette politique :",
      "• Email : privacy@yourpass.bj",
      "• Support général : support@yourpass.bj",
      "• Adresse : Cotonou, République du Bénin",
      "Dernière mise à jour : 15 mai 2026.",
    ],
  },
];
