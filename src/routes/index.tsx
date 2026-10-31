import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, MessageCircle, MapPin } from "lucide-react";
import hero from "@/assets/hero-kigali.jpg";
import students from "@/assets/students.jpg";
import { journey, pillars } from "@/lib/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sunrise Ltd — Arrivez à Kigali sereinement" },
      { name: "description", content: "Universités, visa, logement, banque, SIM et découverte : tout votre parcours d'étudiant international à Kigali en un seul compte." },
      { property: "og:title", content: "Sunrise Ltd — Arrivez à Kigali sereinement" },
      { property: "og:description", content: "Le guichet unique des étudiants internationaux à Kigali." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img src={hero} alt="Collines de Kigali au lever du soleil" width={1600} height={1008} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto flex min-h-[86vh] max-w-7xl flex-col justify-end px-5 pb-20 pt-32 text-ink-foreground">
          <p className="eyebrow text-sun">Sunrise Ltd · Bienvenue au Rwanda</p>
          <h1 className="mt-5 max-w-4xl text-5xl font-medium leading-[1.02] md:text-7xl">
            Arrivez à Kigali sereinement. <em className="text-sun">Tout est prêt</em> avant l'atterrissage.
          </h1>
          <p className="mt-6 max-w-xl text-lg opacity-90">
            Université, visa, logement, banque, SIM, découverte du pays : un seul compte, un seul suivi, un seul interlocuteur.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-sun px-7 py-3.5 font-semibold text-sun-foreground transition hover:opacity-90">
              Préparer mon arrivée <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/services" className="inline-flex items-center rounded-full border border-ink-foreground/40 px-7 py-3.5 font-semibold backdrop-blur transition hover:bg-ink-foreground/10">
              Voir les packs
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 md:grid-cols-3">
          {[
            { icon: ShieldCheck, t: "Dossier suivi", d: "Retrouvez les étapes et pièces de votre dossier dans votre espace." },
            { icon: MessageCircle, t: "Accompagnement", d: "Orientation, démarches administratives et préparation de l’installation." },
            { icon: MapPin, t: "Découverte du Rwanda", d: "Repères pour explorer Kigali, les parcs nationaux et le lac Kivu." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex gap-4">
              <Icon className="mt-1 h-6 w-6 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-primary">Six piliers</p>
            <h2 className="mt-3 max-w-2xl text-4xl font-medium md:text-5xl">Tout ce dont vous avez besoin, au même endroit.</h2>
          </div>
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3">
          {pillars.map((p) => (
            <Link key={p.key} to={p.to} className="group bg-card p-8 transition hover:bg-secondary/60">
              <span className="font-display text-5xl text-sun">{p.key}</span>
              <h3 className="mt-6 text-2xl font-medium">{p.title}</h3>
              <p className="mt-3 text-muted-foreground">{p.text}</p>
              <ArrowRight className="mt-6 h-5 w-5 text-primary transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-7xl px-5 py-24">
          <p className="eyebrow text-sun">Votre parcours</p>
          <h2 className="mt-3 max-w-2xl text-4xl font-medium md:text-5xl">De la candidature à votre premier week-end au lac Kivu.</h2>
          <ol className="mt-16 grid gap-10 md:grid-cols-5">
            {journey.map((j) => (
              <li key={j.step} className="border-t border-ink-foreground/20 pt-6">
                <p className="font-display text-4xl text-sun">{j.step}</p>
                <p className="eyebrow mt-4 opacity-60">{j.when}</p>
                <p className="mt-2 text-xl font-display">{j.title}</p>
                <p className="mt-2 text-sm opacity-75">{j.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 md:grid-cols-2">
        <img src={students} alt="Étudiants internationaux sur un campus de Kigali" loading="lazy" width={1200} height={912} className="aspect-[4/3] w-full rounded-3xl object-cover shadow-soft" />
        <div>
          <p className="eyebrow text-primary">Pour qui ?</p>
          <h2 className="mt-3 text-4xl font-medium">Étudiants, stagiaires, familles et universités.</h2>
          <ul className="mt-8 space-y-5">
            {[
              ["Étudiants internationaux", "Admission, visa, logement, banque, intégration."],
              ["Échanges & stages", "Logement meublé temporaire, SIM, transport, tourisme."],
              ["Familles", "Suivi en ligne du dossier et tranquillité d'esprit."],
              ["Universités partenaires", "Un canal d'acquisition et un service d'accueil externalisé."],
            ].map(([t, d]) => (
              <li key={t} className="border-b border-border pb-5">
                <p className="font-semibold">{t}</p>
                <p className="text-muted-foreground">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-5 pb-24">
        <div className="mx-auto max-w-7xl rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground md:py-20">
          <h2 className="mx-auto max-w-2xl text-4xl font-medium md:text-5xl">Votre rentrée à Kigali commence ici.</h2>
          <p className="mx-auto mt-4 max-w-lg opacity-80">Présentez votre projet, comparez les services et contactez-nous pour préparer les prochaines étapes.</p>
          <Link to="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-sun px-7 py-3.5 font-semibold text-sun-foreground">
            Créer mon dossier <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
