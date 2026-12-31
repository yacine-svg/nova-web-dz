/**
 * Everything you will want to edit lives in this file:
 * WhatsApp number, prices (in DA), services, options, demo sites and FAQ.
 */

export const site = {
  name: "Nova Web Dz",
  url: "https://nova-web-dz.vercel.app",
  /** International format, digits only. Set NEXT_PUBLIC_WHATSAPP_NUMBER on Vercel, or replace the fallback. */
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "213561913869",
  instagramUrl: "https://www.instagram.com/nova_webdz",
  instagramHandle: "@nova_webdz",
};

export type CategoryId = "web" | "app" | "3d" | "design" | "pfe";

export const categories: { id: CategoryId | "all"; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "web", label: "Sites et systèmes" },
  { id: "app", label: "Applications" },
  { id: "3d", label: "3D" },
  { id: "design", label: "Design et vidéo" },
  { id: "pfe", label: "Rapports PFE" },
];

/** Shortcuts in the vertical rail of the hero (computers only). Each one opens the picker on that category. */
export const rail: { id: CategoryId; label: string }[] = [
  { id: "web", label: "Sites" },
  { id: "app", label: "Apps" },
  { id: "3d", label: "3D" },
  { id: "design", label: "Design" },
  { id: "pfe", label: "PFE" },
];

export type Service = {
  id: string;
  category: CategoryId;
  name: string;
  blurb: string;
  includes: string[];
  /** Price in DA, or null = "Sur devis" (quote on WhatsApp) */
  price: number | null;
  /** Highest price in DA, for a range such as 40 000 à 80 000 DA */
  priceMax?: number;
  /** true = "à partir de" (starting price) */
  from?: boolean;
  delay: string;
};

export const services: Service[] = [
  // Sites web & systèmes sur mesure
  {
    id: "vitrine",
    category: "web",
    name: "Site vitrine",
    blurb: "Une page claire qui présente votre commerce et donne envie de vous appeler.",
    includes: ["Design sur mesure, pensé pour le téléphone", "Boutons WhatsApp et appel direct", "Localisation Google Maps"],
    price: 25000,
    delay: "5 à 7 jours",
  },
  {
    id: "multipages",
    category: "web",
    name: "Site multi-pages",
    blurb: "Accueil, services, galerie et contact, pour une entreprise qui veut inspirer confiance.",
    includes: ["Jusqu'à 6 pages", "Galerie photos", "Formulaire de contact"],
    price: 45000,
    delay: "10 à 15 jours",
  },
  {
    id: "boutique",
    category: "web",
    name: "Boutique en ligne",
    blurb: "Catalogue, panier et commandes avec paiement à la livraison, partout en Algérie.",
    includes: ["Catalogue et panier", "Commande avec paiement à la livraison", "Suivi des commandes"],
    price: 40000,
    priceMax: 80000,
    delay: "3 à 4 semaines",
  },
  {
    id: "systeme",
    category: "web",
    name: "Système sur mesure",
    blurb: "Gestion de stock, réservations, espace clients ou élèves : un outil web fait pour votre activité.",
    includes: ["Comptes et connexion", "Espace administrateur", "Base de données"],
    price: 60000,
    priceMax: 100000,
    delay: "Selon le projet",
  },
  // Applications mobiles
  {
    id: "mobile",
    category: "app",
    name: "Application mobile",
    blurb: "Une application à votre nom, pour vos clients ou pour votre équipe.",
    includes: ["Android et iPhone", "Comptes et notifications", "Reliée à votre site ou à votre système"],
    price: null,
    delay: "Selon le projet",
  },
  // Visuels 3D pour architectes et promoteurs
  {
    id: "rendu3d",
    category: "3d",
    name: "Rendu 3D d'architecture",
    blurb: "Votre plan devient une image du bâtiment terminé, à montrer à vos clients avant le chantier.",
    includes: ["À partir de vos plans AutoCAD (DXF ou DWG)", "Vues de jour et de nuit", "Images en haute définition"],
    price: null,
    delay: "Selon le projet",
  },
  {
    id: "visite3d",
    category: "3d",
    name: "Maquette 3D interactive",
    blurb: "Un modèle que vos clients tournent et explorent depuis leur téléphone, avec un simple lien.",
    includes: ["S'ouvre dans le navigateur", "Rotation et zoom au doigt", "Lien à partager sur WhatsApp"],
    price: null,
    delay: "Selon le projet",
  },
  // Logos · Présentations · Montage
  {
    id: "logo",
    category: "design",
    name: "Logo et identité",
    blurb: "Un logo, vos couleurs, vos polices et une adresse e-mail à votre nom, prêts pour l'enseigne et Instagram.",
    includes: ["3 propositions de logo", "Palette et typographies", "Fichiers pour l'impression", "Nom de domaine (1 an)", "E-mail professionnel, par exemple contact@votremarque.com"],
    price: 10000,
    delay: "3 à 5 jours",
  },
  {
    id: "presentation",
    category: "design",
    name: "Présentation PowerPoint",
    blurb: "Des diapositives claires et à vos couleurs pour présenter un projet, une offre ou un cours.",
    includes: ["Jusqu'à 15 diapositives", "Design et animations", "Fichiers PowerPoint et PDF"],
    price: 2000,
    delay: "2 à 3 jours",
  },
  {
    id: "montage",
    category: "design",
    name: "Montage vidéo",
    blurb: "Vos vidéos montées pour Reels, TikTok ou YouTube : coupes, textes et musique.",
    includes: ["Jusqu'à 1 minute", "Sous-titres et textes", "Format vertical ou horizontal"],
    price: 5000,
    delay: "2 à 3 jours",
  },
  {
    id: "pub",
    category: "design",
    name: "Vidéo publicitaire",
    blurb: "Une publicité courte pour votre commerce ou votre produit, prête à être diffusée.",
    includes: ["Idée et scénario", "Montage, textes et musique", "Formats Instagram, Facebook et TikTok"],
    price: null,
    delay: "Selon le projet",
  },
  // Rapports PFE & mise en page
  {
    id: "rapport",
    category: "pfe",
    name: "Mise en page du rapport PFE",
    blurb: "Votre rapport mis aux normes de votre université, propre et cohérent du début à la fin.",
    includes: ["Page de garde et sommaire automatique", "Figures, tableaux et pages numérotés", "Bibliographie et version PDF"],
    price: 6000,
    delay: "3 à 5 jours",
  },
  {
    id: "soutenance",
    category: "pfe",
    name: "Présentation de soutenance",
    blurb: "Les diapositives de votre soutenance, construites à partir de votre rapport.",
    includes: ["15 à 25 diapositives", "Schémas et graphiques refaits proprement", "Fichiers PowerPoint et PDF"],
    price: 5000,
    delay: "3 à 4 jours",
  },
];

export type Addon = {
  id: string;
  name: string;
  price: number;
  monthly?: boolean;
};

/** Options shown only when a website or a system is selected */
export const addons: Addon[] = [
  { id: "domaine", name: "Nom de domaine et hébergement (1 an)", price: 6000 },
  { id: "langue", name: "Deuxième langue (arabe ou anglais)", price: 8000 },
  { id: "seo", name: "Référencement Google de base", price: 7000 },
  { id: "maintenance", name: "Maintenance et mises à jour", price: 3000, monthly: true },
];

export const navLinks = [
  { id: "top", label: "Accueil" },
  { id: "services", label: "Services" },
  { id: "exemples", label: "Exemples" },
  { id: "visuels-3d", label: "Visuels 3D" },
  { id: "methode", label: "Méthode" },
  { id: "faq", label: "Questions" },
];

export const steps = [
  { title: "Vous choisissez", text: "Sélectionnez un ou plusieurs services. Le total s'affiche en dinars, ou « sur devis »." },
  { title: "Vous laissez vos coordonnées", text: "Nom et numéro de téléphone : le formulaire prépare votre message WhatsApp." },
  { title: "On en parle sur WhatsApp", text: "On précise le contenu, les délais et le prix final avant de commencer." },
  { title: "Votre projet est livré", text: "Site mis en ligne ou fichiers remis. Paiement par BaridiMob, selon les étapes convenues." },
];

/** Live demo sites. The first one is shown large. Screenshots are in public/demos (1280 x 800). */
export const demos = [
  { name: "Dar Yemma", label: "Restaurant", url: "https://dar-yemma.vercel.app", image: "/demos/dar-yemma.webp" },
  { name: "Cabinet Ibtissama", label: "Cabinet dentaire", url: "https://cabinet-ibtissama.vercel.app", image: "/demos/cabinet-ibtissama.webp" },
  { name: "Nour Beauty", label: "Institut de beauté", url: "https://nourbeauty.vercel.app", image: "/demos/nour-beauty.webp" },
  { name: "Atlas Iron", label: "Salle de sport", url: "https://atlas-iron.vercel.app", image: "/demos/atlas-iron.webp" },
  { name: "Barber 16", label: "Barbier", url: "https://barber-16.vercel.app", image: "/demos/barber-16.webp" },
  { name: "Cirta Motors", label: "Automobile", url: "https://cirta-motors.vercel.app", image: "/demos/cirta-motors.webp" },
  { name: "Palais El Andalous", label: "Salle des fêtes", url: "https://palais-el-andalous.vercel.app", image: "/demos/palais-el-andalous.webp" },
  { name: "Bayt Immobilier", label: "Agence immobilière", url: "https://bayt-immobilier.vercel.app", image: "/demos/bayt-immobilier.webp" },
  { name: "Safa Voyages", label: "Agence de voyages", url: "https://safa-voyages.vercel.app", image: "/demos/safa-voyages.webp" },
];

/** Demo images of the 3D section (1600 x 1000, in public/visuels). `model` links to a model visitors can turn. */
export const visuals: { image: string; title: string; text: string; alt: string; model?: string }[] = [
  {
    image: "/visuels/immeuble.webp",
    title: "Résidence en angle de rue",
    text: "Pour un promoteur : commerces, appartements et balcons",
    alt: "Rendu 3D d'un immeuble blanc de six niveaux avec commerces en arcades, balcons plantés et volets en bois",
  },
  {
    image: "/visuels/plan-f3.webp",
    title: "Plan 3D d'un appartement F3",
    text: "Pour vendre sur plan : chaque pièce meublée",
    alt: "Vue de dessus en 3D d'un appartement F3 meublé avec séjour, cuisine, deux chambres, salle de bain et balcon",
    model: "/maquette/appartement",
  },
  {
    image: "/visuels/salon.webp",
    title: "Salon, lumière de fin de journée",
    text: "Pour un projet d'intérieur : matières, couleurs et mobilier",
    alt: "Rendu 3D d'un salon avec portes-fenêtres en arc, canapé clair, fauteuil vert et tapis",
  },
  {
    image: "/visuels/terrasse-nuit.webp",
    title: "Terrasse de nuit",
    text: "Pour montrer l'éclairage : la villa vue depuis la piscine",
    alt: "Rendu 3D d'une villa éclairée la nuit, avec ses arcades qui se reflètent dans la piscine",
  },
];

export const faq = [
  {
    q: "Les prix affichés sont-ils définitifs ?",
    a: "Ce sont des tarifs de départ. Le prix final dépend du contenu et des fonctionnalités ; il est confirmé avec vous sur WhatsApp avant le début du travail.",
  },
  {
    q: "Comment se passe le paiement ?",
    a: "Le paiement se fait par BaridiMob. Les étapes de paiement sont fixées ensemble avant de commencer.",
  },
  {
    q: "Je n'ai pas de logo ni de photos. Est-ce un problème ?",
    a: "Non. Ajoutez le service Logo et identité, et on vous aide à préparer les textes et les photos de votre site.",
  },
  {
    q: "Pour un rapport PFE, qu'est-ce que je dois envoyer ?",
    a: "Votre rapport au format Word et le guide de mise en forme de votre université s'il existe. Vous recevez un fichier Word propre et un PDF prêt à imprimer.",
  },
  {
    q: "Pour un visuel 3D, qu'est-ce que je dois envoyer ?",
    a: "Votre plan AutoCAD, de préférence au format DXF, et les hauteurs si elles n'y figurent pas. Les images servent à présenter le projet, elles ne remplacent pas les plans d'exécution.",
  },
  {
    q: "Mon site sera-t-il adapté au téléphone ?",
    a: "Oui. Chaque site est conçu d'abord pour le téléphone, puis adapté à l'ordinateur.",
  },
  {
    q: "Je ne sais pas quoi choisir.",
    a: "Écrivez-nous sur WhatsApp en décrivant votre activité, on vous conseille la formule adaptée.",
  },
];
