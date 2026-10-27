export const BRAND = "Sunrise Ltd";

export const pillars = [
  { key: "A", title: "Orientation & universités", text: "Comparez les universités, programmes et frais. Nous montons votre dossier d'admission.", to: "/universites" },
  { key: "B", title: "Visas & administratif", text: "Visa étudiant, résidence, permis de travail : check-list personnalisée et rappels d'échéances.", to: "/services" },
  { key: "C", title: "Logement", text: "Appartements, chambres et colocations vérifiés. Visites physiques ou vidéo, aide au contrat.", to: "/logement" },
  { key: "D", title: "Vie pratique", text: "Banque, mobile money, SIM, assurance santé, transport : des packs clés en main.", to: "/services" },
  { key: "E", title: "Découverte & tourisme", text: "Kigali, gorilles, Akagera, lac Kivu : expériences groupées à prix étudiants.", to: "/decouverte" },
  { key: "F", title: "Communauté", text: "Événements d'accueil, mentorat par d'anciens étudiants, cours de kinyarwanda.", to: "/decouverte" },
] as const;

export const journey = [
  { step: "01", when: "M-6 à M-2", title: "Avant le départ", text: "Compte, profil, choix du pack et de l'université, dossier de visa." },
  { step: "02", when: "M-2 à M-1", title: "Préparation", text: "Réservation du logement, assurance, validation des documents." },
  { step: "03", when: "Jour 0", title: "Arrivée", text: "Accueil à l'aéroport, transfert, remise des clés et carte SIM." },
  { step: "04", when: "S1 à S4", title: "Installation", text: "Banque, inscription universitaire, démarches de résidence." },
  { step: "05", when: "Mois 2+", title: "Sur place", text: "Support continu, renouvellements, événements et voyages." },
];

export type University = { name: string; type: "Publique" | "Privée"; domains: string[]; levels: string[]; language: string; fee: number };
export const universities: University[] = [
  { name: "University of Rwanda", type: "Publique", domains: ["Médecine", "Ingénierie", "Sciences"], levels: ["Licence", "Master", "Doctorat"], language: "Anglais", fee: 1800 },
  { name: "Carnegie Mellon University Africa", type: "Privée", domains: ["Informatique", "Ingénierie"], levels: ["Master"], language: "Anglais", fee: 25000 },
  { name: "African Leadership University", type: "Privée", domains: ["Commerce", "Informatique"], levels: ["Licence"], language: "Anglais", fee: 9000 },
  { name: "University of Global Health Equity", type: "Privée", domains: ["Médecine", "Santé publique"], levels: ["Licence", "Master"], language: "Anglais", fee: 12000 },
  { name: "Mount Kenya University Rwanda", type: "Privée", domains: ["Commerce", "Éducation", "Droit"], levels: ["Licence", "Master"], language: "Anglais", fee: 2200 },
  { name: "Université Libre de Kigali", type: "Privée", domains: ["Droit", "Commerce"], levels: ["Licence", "Master"], language: "Français / Anglais", fee: 1500 },
  { name: "Kepler College", type: "Privée", domains: ["Commerce", "Santé publique"], levels: ["Licence"], language: "Anglais", fee: 1200 },
  { name: "INES-Ruhengeri", type: "Privée", domains: ["Ingénierie", "Sciences"], levels: ["Licence", "Master"], language: "Anglais", fee: 1400 },
];

export type Listing = { title: string; area: string; kind: "Studio" | "Chambre" | "Appartement" | "Colocation"; price: number; beds: number; furnished: boolean; verified: boolean };
export const listings: Listing[] = [
  { title: "Studio lumineux près du campus", area: "Kimihurura", kind: "Studio", price: 350, beds: 1, furnished: true, verified: true },
  { title: "Colocation 3 étudiants, jardin", area: "Kacyiru", kind: "Colocation", price: 220, beds: 3, furnished: true, verified: true },
  { title: "Appartement 2 chambres vue collines", area: "Nyarutarama", kind: "Appartement", price: 650, beds: 2, furnished: true, verified: true },
  { title: "Chambre en résidence étudiante", area: "Remera", kind: "Chambre", price: 180, beds: 1, furnished: true, verified: true },
  { title: "Studio calme, internet fibre", area: "Kicukiro", kind: "Studio", price: 280, beds: 1, furnished: false, verified: true },
  { title: "Colocation internationale 4 pers.", area: "Gisozi", kind: "Colocation", price: 190, beds: 4, furnished: true, verified: false },
];

export const packs = [
  { id: "essentiel", name: "Essentiel", price: 250, tagline: "Pour démarrer sereinement", features: ["Check-list visa personnalisée", "Accueil aéroport + transfert", "Carte SIM & mobile money", "Support par messagerie"] },
  { id: "confort", name: "Confort", price: 350, tagline: "Le plus choisi", highlight: true, features: ["Tout l’Essentiel", "Recherche de logement vérifié", "Ouverture de compte bancaire", "Assurance santé", "Inscription universitaire accompagnée"] },
  { id: "premium", name: "Premium", price: 500, tagline: "Zéro souci, toute l’année", features: ["Tout le pack Confort", "Renouvellements de visa", "Interlocuteur dédié", "Circuit découverte offert", "Mentorat & événements", "Suivi prioritaire toute l’année"] },
];

export const tours = [
  { title: "Kigali City Tour", days: "1 jour", text: "Marchés, Mémorial du génocide, quartiers créatifs et cuisine locale." },
  { title: "Gorilles – Volcanoes", days: "2 jours", text: "Rencontre inoubliable avec les gorilles des montagnes." },
  { title: "Safari Akagera", days: "2 jours", text: "Big five, savane et lacs dans l'est du pays." },
  { title: "Week-end lac Kivu", days: "3 jours", text: "Plages, kayak et îles au coucher du soleil à Gisenyi." },
];
