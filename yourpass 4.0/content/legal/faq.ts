export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: string;
  title: string;
  emoji: string;
  items: FaqItem[];
}

export const faqCategories: FaqCategory[] = [
  {
    id: "billets",
    title: "Billets & Réservations",
    emoji: "🎟️",
    items: [
      {
        id: "acheter-billet",
        question: "Comment acheter un billet ?",
        answer:
          "Parcourez les événements disponibles, sélectionnez celui qui vous intéresse, choisissez le type de billet (Standard ou VIP) et la quantité. Renseignez vos informations, puis payez via FedaPay (Mobile Money, carte bancaire). Une fois le paiement confirmé, votre billet apparaît dans « Mes billets » avec un QR code unique.",
      },
      {
        id: "annuler-billet",
        question: "Puis-je annuler un billet ?",
        answer:
          "Les conditions d'annulation dépendent de l'organisateur de l'événement. En règle générale, une annulation est possible jusqu'à 48 heures avant le début de l'événement. Contactez notre support à support@yourpass.bj avec votre numéro de transaction pour toute demande.",
      },
      {
        id: "recuperer-qr",
        question: "Comment récupérer mon QR code ?",
        answer:
          "Après achat, votre QR code est disponible immédiatement dans votre espace « Mes billets » (tableau de bord). Vous recevez également un email de confirmation avec le QR code si le paiement est validé. Présentez ce code à l'entrée de l'événement.",
      },
      {
        id: "perte-ticket",
        question: "Que faire si je perds mon ticket ?",
        answer:
          "Connectez-vous à votre compte YourPass et accédez à « Mes billets » pour afficher à nouveau votre QR code. Si vous ne trouvez pas votre compte, contactez support@yourpass.bj avec l'email utilisé lors de l'achat et la référence de paiement.",
      },
    ],
  },
  {
    id: "paiements",
    title: "Paiements",
    emoji: "💳",
    items: [
      {
        id: "moyens-paiement",
        question: "Quels moyens de paiement sont acceptés ?",
        answer:
          "YourPass utilise FedaPay pour traiter les paiements en Franc CFA (XOF). Selon votre appareil et votre opérateur, vous pouvez payer via les réseaux Mobile Money disponibles ou par carte bancaire lorsque l'option est proposée au checkout.",
      },
      {
        id: "paiement-securise",
        question: "Le paiement est-il sécurisé ?",
        answer:
          "Oui. Les transactions sont traitées par FedaPay, un prestataire de paiement certifié. YourPass ne stocke jamais vos numéros de carte complets. Toutes les communications sensibles sont chiffrées (HTTPS/TLS).",
      },
      {
        id: "remboursements",
        question: "Les remboursements sont-ils possibles ?",
        answer:
          "Les remboursements sont possibles lorsque l'événement est annulé par l'organisateur ou selon la politique de remboursement affichée sur la page de l'événement. Les demandes sont traitées sous 5 à 10 jours ouvrables sur le moyen de paiement initial.",
      },
    ],
  },
  {
    id: "comptes",
    title: "Comptes Utilisateurs",
    emoji: "👤",
    items: [
      {
        id: "creer-compte",
        question: "Comment créer un compte ?",
        answer:
          "Cliquez sur « Créer un compte » depuis la page d'accueil ou d'inscription. Renseignez votre nom, email et mot de passe, ou utilisez la connexion Google. Choisissez le type de compte « Utilisateur » ou « Organisateur » selon vos besoins.",
      },
      {
        id: "modifier-profil",
        question: "Comment modifier mon profil ?",
        answer:
          "Connectez-vous et accédez à votre tableau de bord. Vous pouvez mettre à jour vos informations personnelles depuis les paramètres du compte (nom, email de contact, téléphone si disponible).",
      },
      {
        id: "mot-de-passe",
        question: "Comment récupérer mon mot de passe ?",
        answer:
          "Sur la page de connexion, cliquez sur « Mot de passe oublié ». Saisissez votre email : vous recevrez un lien sécurisé pour définir un nouveau mot de passe. Le lien expire après 24 heures.",
      },
    ],
  },
  {
    id: "organisateurs",
    title: "Organisateurs",
    emoji: "🎤",
    items: [
      {
        id: "creer-evenement",
        question: "Comment créer un événement ?",
        answer:
          "Inscrivez-vous en tant qu'Organisateur, puis accédez au tableau de bord organisateur. Cliquez sur « Créer un événement », renseignez le titre, la date, le lieu, les tarifs, le stock de billets et les visuels. Une fois publié, l'événement est visible sur la plateforme.",
      },
      {
        id: "suivre-ventes",
        question: "Comment suivre les ventes ?",
        answer:
          "Le dashboard organisateur affiche en temps réel les billets vendus, les revenus, les participants et le stock restant. Consultez les sections « Billets », « Revenus » et « Participants » pour des rapports détaillés.",
      },
      {
        id: "scanner-billets",
        question: "Comment scanner les billets ?",
        answer:
          "Le jour de l'événement, ouvrez « Vérification » dans votre dashboard organisateur. Sélectionnez l'événement concerné, activez la caméra et scannez le QR code de chaque participant. Le billet est marqué comme utilisé après validation.",
      },
    ],
  },
  {
    id: "securite",
    title: "Sécurité",
    emoji: "🔒",
    items: [
      {
        id: "donnees-protegees",
        question: "Les données sont-elles protégées ?",
        answer:
          "YourPass applique des mesures de sécurité conformes aux bonnes pratiques : hébergement sécurisé (Supabase), chiffrement des communications, accès restreint aux données sensibles et politique de confidentialité transparente.",
      },
      {
        id: "qr-securises",
        question: "Les QR codes sont-ils sécurisés ?",
        answer:
          "Chaque billet possède un QR code unique lié à une transaction et un événement précis. À l'entrée, notre système vérifie l'authenticité, le statut (valide / déjà utilisé) et l'appartenance à l'événement avant d'autoriser l'accès.",
      },
    ],
  },
];
