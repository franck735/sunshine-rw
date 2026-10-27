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
      <PageHero eyebrow="Découverte & communauté" title="Le pays des mille collines, à prix étudiant." text="Des expériences groupées avec des guides agréés, et une communauté pour vous sentir chez vous dès la première semaine." />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2">
        <img src={kivu} alt="Lac Kivu au coucher du soleil" loading="lazy" width={1200} height={912} className="aspect-[4/5] w-full rounded-3xl object-cover shadow-soft md:sticky md:top-24" />
        <div className="space-y-4">
          {tours.map((t) => (
            <div key={t.title} className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-medium">{t.title}</h3>
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{t.days}</span>
              </div>
              <p className="mt-2 text-muted-foreground">{t.text}</p>
            </div>
          ))}
          <div className="rounded-2xl bg-ink p-6 text-ink-foreground">
            <h3 className="text-2xl font-medium">Communauté</h3>
            <p className="mt-2 opacity-80">Soirées d'accueil, groupes par nationalité, mentorat par d'anciens étudiants et cours de kinyarwanda.</p>
            <Link to="/contact" className="mt-4 inline-block font-semibold text-sun">Rejoindre la communauté →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
