import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/SiteLayout";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Préparer mon arrivée — Murakaza" },
      { name: "description", content: "Décrivez votre projet d'études à Kigali et recevez un plan personnalisé sous 24 h." },
      { property: "og:title", content: "Préparer mon arrivée — Murakaza" },
      { property: "og:description", content: "Créez votre dossier d'accompagnement pour Kigali." },
    ],
  }),
  component: Page,
});

const field = "mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal";

function Page() {
  const [sent, setSent] = useState(false);
  return (
    <>
      <PageHero eyebrow="Commencer" title="Parlez-nous de votre projet." text="Un conseiller vous répond sous 24 h avec un plan d'arrivée personnalisé." />
      <section className="mx-auto max-w-3xl px-5 py-16">
        {sent ? (
          <div className="rounded-3xl bg-secondary p-10 text-center">
            <h2 className="text-3xl font-medium">Merci, demande reçue !</h2>
            <p className="mt-3 text-muted-foreground">Nous revenons vers vous très vite.</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              toast.success("Demande envoyée");
            }}
            className="grid gap-5 rounded-3xl border border-border bg-card p-8 md:grid-cols-2"
          >
            <label className="text-sm font-semibold">Nom complet<input required className={field} /></label>
            <label className="text-sm font-semibold">Email<input required type="email" className={field} /></label>
            <label className="text-sm font-semibold">Pays d'origine<input className={field} /></label>
            <label className="text-sm font-semibold">Je suis
              <select className={field}><option>Étudiant(e)</option><option>Stagiaire / jeune travailleur</option><option>Parent</option><option>Université partenaire</option></select>
            </label>
            <label className="text-sm font-semibold">Pack souhaité
              <select className={field}><option>Je ne sais pas encore</option><option>Essentiel</option><option>Confort</option><option>Premium</option></select>
            </label>
            <label className="text-sm font-semibold">Arrivée prévue<input type="month" className={field} /></label>
            <label className="text-sm font-semibold md:col-span-2">Votre projet<textarea rows={4} className={field} /></label>
            <button className="rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground md:col-span-2">Envoyer ma demande</button>
          </form>
        )}
      </section>
    </>
  );
}
