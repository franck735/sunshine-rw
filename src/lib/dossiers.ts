export const kindLabel = {
  admission: "Admission",
  visa: "Visa & résidence",
  logement: "Logement",
  vie_pratique: "Vie pratique",
} as const;

export const statusLabel = {
  soumis: "Soumis",
  en_cours: "En cours",
  documents_requis: "Documents requis",
  valide: "Validé",
  refuse: "Refusé",
} as const;

export const statusTone: Record<keyof typeof statusLabel, string> = {
  soumis: "bg-secondary text-secondary-foreground",
  en_cours: "bg-accent text-accent-foreground",
  documents_requis: "bg-destructive/15 text-destructive",
  valide: "bg-primary/15 text-primary",
  refuse: "bg-muted text-muted-foreground",
};
