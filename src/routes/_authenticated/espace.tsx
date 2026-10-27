import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { kindLabel, statusLabel, statusTone } from "@/lib/dossiers";

export const Route = createFileRoute("/_authenticated/espace")({
  head: () => ({ meta: [{ title: "Mon espace — Murakaza" }, { name: "robots", content: "noindex" }] }),
  component: Espace,
});

const schema = z.object({
  kind: z.enum(["admission", "visa", "logement", "vie_pratique"]),
  title: z.string().trim().min(2, "Titre trop court").max(150),
  details: z.string().trim().max(2000),
});
const field = "mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal";

function Espace() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: dossiers = [] } = useQuery({
    queryKey: ["my-dossiers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("dossiers").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = schema.safeParse({ kind: f.get("kind"), title: f.get("title"), details: f.get("details") ?? "" });
    if (!p.success) { toast.error(p.error.issues[0]?.message ?? "Erreur"); return; }
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("dossiers").insert({ ...p.data, user_id: u.user!.id });
    if (error) { toast.error("Impossible de créer le dossier"); return; }
    toast.success("Dossier créé");
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["my-dossiers"] });
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-primary">Mon espace</p>
          <h1 className="mt-2 text-4xl font-medium">Mes dossiers</h1>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
          {open ? "Fermer" : "Nouveau dossier"}
        </button>
      </div>

      {open && (
        <form onSubmit={create} className="mt-8 grid gap-4 rounded-3xl border border-border bg-card p-7 md:grid-cols-2">
          <label className="text-sm font-semibold">Type
            <select name="kind" className={field}>
              {Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Titre<input name="title" required maxLength={150} className={field} placeholder="Ex. Admission Master CMU Africa" /></label>
          <label className="text-sm font-semibold md:col-span-2">Détails<textarea name="details" rows={3} maxLength={2000} className={field} /></label>
          <button className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground md:col-span-2">Envoyer</button>
        </form>
      )}

      <div className="mt-10 space-y-4">
        {dossiers.length === 0 && <p className="rounded-2xl bg-secondary p-8 text-center text-muted-foreground">Aucun dossier pour l'instant. Créez le premier !</p>}
        {dossiers.map((d) => (
          <article key={d.id} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{kindLabel[d.kind]}</p>
                <h2 className="mt-1 text-xl font-medium">{d.title}</h2>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[d.status]}`}>{statusLabel[d.status]}</span>
            </div>
            {d.details && <p className="mt-3 text-sm text-muted-foreground">{d.details}</p>}
            {d.admin_note && <p className="mt-3 rounded-lg bg-secondary p-3 text-sm"><b>Message de votre conseiller :</b> {d.admin_note}</p>}
            <p className="mt-3 text-xs text-muted-foreground">Créé le {new Date(d.created_at).toLocaleDateString("fr-FR")}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
