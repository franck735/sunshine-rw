import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, BedDouble, MapPin } from "lucide-react";
import room from "@/assets/logement.jpg";
import { PageHero } from "@/components/SiteLayout";
import { listings } from "@/lib/data";

export const Route = createFileRoute("/logement")({
  head: () => ({
    meta: [
      { title: "Logement étudiant à Kigali — Sunrise Ltd" },
      { name: "description", content: "Studios, chambres et colocations vérifiés à Kigali. Visites vidéo et aide au contrat." },
      { property: "og:title", content: "Logement étudiant à Kigali — Sunrise Ltd" },
      { property: "og:description", content: "Annonces vérifiées et colocation pour étudiants internationaux." },
    ],
  }),
  component: Page,
});

const kinds = ["Tous", "Studio", "Chambre", "Appartement", "Colocation"];

function Page() {
  const [kind, setKind] = useState("Tous");
  const list = listings.filter((l) => kind === "Tous" || l.kind === kind);
  return (
    <>
      <PageHero eyebrow="Logement" title="Un chez-vous vérifié, avant même d'arriver." text="Chaque bailleur est contrôlé par notre équipe. Visite physique ou vidéo, contrat standard et paiement sécurisé." />
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <button key={k} onClick={() => setKind(k)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary"}`}>
              {k}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((l) => (
            <article key={l.title} className="overflow-hidden rounded-2xl border border-border bg-card transition hover:shadow-soft">
              <img src={room} alt={l.title} loading="lazy" width={1200} height={912} className="aspect-[4/3] w-full object-cover" />
              <div className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">{l.kind}</span>
                  {l.verified && <span className="flex items-center gap-1 text-primary"><BadgeCheck className="h-4 w-4" /> Vérifié</span>}
                </div>
                <h3 className="mt-3 text-lg font-medium">{l.title}</h3>
                <div className="mt-2 flex gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{l.area}</span>
                  <span className="flex items-center gap-1"><BedDouble className="h-4 w-4" />{l.beds}</span>
                  <span>{l.furnished ? "Meublé" : "Non meublé"}</span>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <p><span className="font-display text-2xl">{l.price} $</span><span className="text-sm text-muted-foreground"> / mois</span></p>
                  <Link to="/contact" className="text-sm font-semibold text-primary">Demander une visite →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
