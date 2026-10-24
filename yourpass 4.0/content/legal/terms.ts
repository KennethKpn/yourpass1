export interface LegalSection {
  id: string;
  title: string;
  content: string[];
}

export const termsMeta = {
  title: "Conditions d'utilisation",
  description:
    "Règles d'utilisation de la plateforme YourPass pour participants, organisateurs et administrateurs.",
  lastUpdated: "15 mai 2026",
};

export const termsSections: LegalSection[] = [
  {
    id: "acceptation",
    title: "Acceptation des conditions",
    content: [
      "En accédant à YourPass ou en créant un compte, vous acceptez les présentes conditions d'utilisation dans leur intégralité. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser la plateforme.",
      "YourPass se réserve le droit de modifier ces conditions. Les utilisateurs seront informés des changements substantiels par email ou notification sur la plateforme.",
    ],
  },
  {
    id: "utilisateurs",
    title: "Conditions — Utilisateurs",
    content: [
      "En tant qu'acheteur de billets sur YourPass, vous vous engagez à :",
      "• Fournir des informations exactes lors de l'inscription et de l'achat.",
      "• Utiliser les billets achetés uniquement pour votre usage personnel ou celui des personnes pour lesquelles vous achetez.",
      "• Ne pas reproduire, revendre ou falsifier les QR codes de billets.",
      "• Respecter le règlement intérieur de chaque événement et les consignes des organisateurs.",
      "Remboursements : soumis à la politique de l'organisateur et aux conditions affichées sur la page de l'événement. YourPass agit en intermédiaire technique et n'est pas responsable des décisions d'annulation prises par l'organisateur.",
      "Comportements interdits : fraude, usurpation d'identité, contournement des systèmes de paiement, harcèlement, ou toute activité illégale sur la plateforme.",
      "YourPass peut suspendre ou supprimer un compte en cas de violation de ces règles.",
    ],
  },
  {
    id: "organisateurs",
    title: "Conditions — Organisateurs",
    content: [
      "En publiant un événement sur YourPass, vous déclarez et garantissez que :",
      "• Vous êtes habilité à organiser l'événement et à vendre des billets.",
      "• Les informations publiées (date, lieu, prix, description) sont exactes et à jour.",
      "• Le contenu (textes, images) ne viole aucun droit de tiers ni aucune loi applicable.",
      "• Vous respectez les réglementations locales en matière d'événements publics, de sécurité et de fiscalité.",
      "Vous êtes seul responsable du déroulement de l'événement, de l'accueil des participants et de la gestion des remboursements en cas d'annulation ou de modification.",
      "YouPass prélève des frais de service sur les ventes selon les tarifs en vigueur communiqués lors de l'onboarding organisateur.",
      "Vous vous engagez à utiliser l'outil de vérification QR de manière loyale et à ne pas partager vos accès organisateur avec des tiers non autorisés.",
    ],
  },
  {
    id: "administrateurs",
    title: "Conditions — Administrateurs",
    content: [
      "Les comptes administrateurs YourPass sont réservés au personnel autorisé. Ils s'engagent à :",
      "• Modérer les contenus et événements signalés comme frauduleux, illégaux ou inappropriés.",
      "• Maintenir la sécurité de la plateforme (surveillance des abus, gestion des incidents).",
      "• Gérer les comptes utilisateurs et organisateurs conformément aux procédures internes.",
      "• Supprimer tout contenu abusif sans délai excessif après signalement fondé.",
      "• Traiter les données personnelles uniquement dans le cadre de leurs fonctions et en respect de la politique de confidentialité.",
      "Tout accès administrateur est journalisé. La divulgation ou l'utilisation abusive des privilèges administrateur entraîne des sanctions disciplinaires et peut faire l'objet de poursuites.",
    ],
  },
  {
    id: "propriete",
    title: "Propriété intellectuelle",
    content: [
      "La marque YourPass, le logo, l'interface et le code source de la plateforme sont la propriété de YourPass ou de ses concédants. Toute reproduction non autorisée est interdite.",
      "Les organisateurs conservent les droits sur le contenu qu'ils publient (images, descriptions) et accordent à YourPass une licence limitée pour afficher ce contenu sur la plateforme.",
    ],
  },
  {
    id: "limitation",
    title: "Limitation de responsabilité",
    content: [
      "YourPass fournit la plateforme « en l'état ». Nous ne garantissons pas l'absence d'interruptions de service, mais nous nous efforçons d'assurer une disponibilité maximale.",
      "YourPass n'est pas partie aux contrats entre organisateurs et participants concernant le contenu ou la tenue des événements. Notre responsabilité est limitée au montant des frais perçus sur la transaction concernée, dans les limites autorisées par la loi.",
    ],
  },
  {
    id: "droit",
    title: "Droit applicable",
    content: [
      "Les présentes conditions sont régies par le droit de la République du Bénin. Tout litige sera soumis aux tribunaux compétents de Cotonou, après tentative de résolution amiable.",
      "Contact juridique : legal@yourpass.bj",
    ],
  },
];
