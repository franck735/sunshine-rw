import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { kindLabel, statusLabel, statusTone } from "@/lib/dossiers";
import type { Database } from "@/integrations/supabase/types";

type Status = Database["public"]["Enums"]["dossier_status"];

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Administration — Murakaza" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

function Admin() {
  const { isAdmin, ready } = useAuth();
  const [tab, setTab] = useState<"dossiers" | "demandes">("dossiers");
  if (!ready) return <p className="p-16 text-center text-muted-foreground">Chargement…</p>;
  if (!isAdmin) return <p className="p-16 text-center">Accès réservé à l'équipe Murakaza.</p>;
  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <p className="eyebrow text-primary">Administration</p>
      <h1 className="mt-2 text-4xl font-medium">Tableau de bord</h1>
      <div className="mt-8 flex gap-2">
        {(["dossiers", "demandes"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === t ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
            {t === "dossiers" ? "Dossiers étudiants" : "Demandes de contact"}
          </button>
        ))}
      </div>
      {tab === "dossiers" ? <Dossiers /> : <Demandes />}
    </section>
  );
}

function Dossiers() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin-dossiers"],
    queryFn: async () => {
      const [{ data: d, error }, { data: p }] = await Promise.all([
        supabase.from("dossiers").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("id, full_name"),
      ]);
      if (error) throw error;
      const names = new Map((p ?? []).map((x) => [x.id, x.full_name]));
      return (d ?? []).map((x) => ({ ...x, student: names.get(x.user_id) ?? "Étudiant" }));
    },
  });

  async function update(id: string, status: Status, admin_note: string) {
    const { error } = await supabase.from("dossiers").update({ status, admin_note: admin_note.slice(0, 1000) || null, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error("Mise à jour impossible"); return; }
    toast.success("Dossier mis à jour");
    qc.invalidateQueries({ queryKey: ["admin-dossiers"] });
  }

  if (data.length === 0) return <p className="mt-8 rounded-2xl bg-secondary p-8 text-center text-muted-foreground">Aucun dossier.</p>;
  return (
    <div className="mt-8 space-y-4">
      {data.map((d) => (
        <form
          key={d.id}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            update(d.id, f.get("status") as Status, String(f.get("note") ?? ""));
          }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{kindLabel[d.kind]} · {d.student}</p>
              <h2 className="mt-1 text-lg font-medium">{d.title}</h2>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[d.status]}`}>{statusLabel[d.status]}</span>
          </div>
          {d.details && <p className="mt-2 text-sm text-muted-foreground">{d.details}</p>}
          <div className="mt-4 grid gap-3 md:grid-cols-[200px_1fr_auto]">
            <select name="status" defaultValue={d.status} className="rounded-lg border border-input bg-background px-3 py-2">
              {Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input name="note" defaultValue={d.admin_note ?? ""} maxLength={1000} placeholder="Message pour l'étudiant" className="rounded-lg border border-input bg-background px-3 py-2" />
            <button className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Enregistrer</button>
          </div>
        </form>
      ))}
    </div>
  );
}

function Demandes() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin-requests"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_requests").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  async function toggle(id: string, handled: boolean) {
    await supabase.from("contact_requests").update({ handled }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-requests"] });
  }
  if (data.length === 0) return <p className="mt-8 rounded-2xl bg-secondary p-8 text-center text-muted-foreground">Aucune demande.</p>;
  return (
    <div className="mt-8 space-y-4">
      {data.map((r) => (
        <article key={r.id} className={`rounded-2xl border border-border bg-card p-6 ${r.handled ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-medium">{r.full_name} <span className="text-sm text-muted-foreground">· {r.email}</span></h2>
              <p className="text-sm text-muted-foreground">{[r.profile_type, r.country, r.pack, r.arrival].filter(Boolean).join(" · ")}</p>
            </div>
            <button onClick={() => toggle(r.id, !r.handled)} className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold">
              {r.handled ? "Rouvrir" : "Marquer traitée"}
            </button>
          </div>
          {r.message && <p className="mt-3 text-sm">{r.message}</p>}
          <p className="mt-2 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("fr-FR")}</p>
        </article>
      ))}
    </div>
  );
}
