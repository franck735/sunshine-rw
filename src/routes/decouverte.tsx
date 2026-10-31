import { createFileRoute, Link } from "@tanstack/react-router";
import kivu from "@/assets/kivu.jpg";
import { PageHero } from "@/components/SiteLayout";
import { tours } from "@/lib/data";

export const Route = createFileRoute("/decouverte")({
  head: () => ({
    meta: [
      { title: "Découverte & communauté — Sunrise Ltd" },
      { name: "description", content: "Circuits étudiants au Rwanda : Kigali, gorilles, Akagera, lac Kivu. Événements et mentorat." },
      { property: "og:title", content: "Découvrir le Rwanda — Sunrise Ltd" },
      { property: "og:description", content: "Expériences groupées à prix étudiants et vie communautaire à Kigali." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHero eyebrow="Découverte & communauté" title="Découvrez le Rwanda, à votre rythme." text="Des idées de visites et d’activités pour explorer Kigali, les parcs nationaux et les rives du lac Kivu. Les tarifs, disponibilités et permis sont à confirmer avant chaque départ." />
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((t) => (
            <article key={t.title} className="overflow-hidden rounded-2xl border border-border bg-card">
              <img src={t.title.includes("Kivu") ? kivu : t.image} alt={t.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-medium">{t.title}</h3>
                  <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{t.days}</span>
                </div>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><span aria-hidden="true">⌖</span>{t.location}</p>
                <p className="mt-3 text-sm text-muted-foreground">{t.text}</p>
                <ul className="mt-4 space-y-1 text-sm">{t.activities.map((activity) => <li key={activity}>· {activity}</li>)}</ul>
                <a href={t.source} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-semibold text-primary">Informations touristiques →</a>
              </div>
            </article>
          ))}
          <div className="flex flex-col justify-center rounded-2xl bg-ink p-6 text-ink-foreground">
            <h3 className="text-2xl font-medium">Communauté</h3>
            <p className="mt-2 opacity-80">Soirées d'accueil, groupes par nationalité, mentorat par d'anciens étudiants et cours de kinyarwanda.</p>
            <Link to="/contact" className="mt-4 inline-block font-semibold text-sun">Rejoindre la communauté →</Link>
          </div>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">Photos : Visit Rwanda (liens vers les pages officielles des destinations). Les activités peuvent nécessiter réservation, permis ou frais séparés.</p>
      </section>
    </>
  );
}
