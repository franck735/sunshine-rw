import { createFileRoute, Link } from "@tanstack/react-router";
import { Home, Mail, Phone } from "lucide-react";
import { PageHero } from "@/components/SiteLayout";

export const Route = createFileRoute("/logement")({
  head: () => ({
    meta: [
      { title: "Logement étudiant à Kigali — Sunrise Ltd" },
      { name: "description", content: "Aucune annonce de logement n'est actuellement disponible. Contactez le ou la responsable logement Sunrise pour être accompagné dans votre recherche à Kigali." },
      { property: "og:title", content: "Logement étudiant à Kigali — Sunrise Ltd" },
      { property: "og:description", content: "Aucune annonce n'est actuellement disponible. Le ou la responsable logement peut vous accompagner dans votre recherche à Kigali." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHero eyebrow="Logement" title="Trouvez un logement avec l’aide de notre équipe." text="Aucun logement n’est actuellement disponible sur la plateforme. Contactez le ou la responsable logement pour être accompagné dans votre recherche à Kigali." />
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-8 shadow-soft md:p-12">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-secondary text-primary"><Home className="h-7 w-7" /></div>
          <p className="eyebrow mt-6 text-primary">Disponibilité</p>
          <h2 className="mt-3 text-3xl font-medium">Aucun logement n’est actuellement disponible sur la plateforme.</h2>
          <p className="mt-4 text-muted-foreground">Le ou la responsable logement peut vous aider à rechercher une option adaptée à votre budget, votre campus et votre date d’arrivée. Contactez l’équipe pour lui présenter vos besoins.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="tel:+250799909655" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground"><Phone className="h-4 w-4" /> +250 799 909 655</a>
            <a href="mailto:francknyengele735@gmail.com?subject=Recherche%20de%20logement" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 font-semibold hover:bg-secondary"><Mail className="h-4 w-4" /> Contacter l’équipe logement</a>
            <Link to="/contact" className="inline-flex items-center rounded-full border border-border px-5 py-3 font-semibold hover:bg-secondary">Décrire mes besoins →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
