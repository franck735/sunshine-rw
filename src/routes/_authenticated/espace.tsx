import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Bell, BriefcaseBusiness, ClipboardCheck, Compass, FilePlus2, Home, MessageCircle, Settings2, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { localPlatform, type LocalDossier, type StudentProfile } from "@/lib/local-platform";
import { kindLabel, statusLabel, statusTone } from "@/lib/dossiers";
import { Conversation, DossierFiles, NotificationList, WhatsAppContact } from "@/components/LocalInbox";
import { packs } from "@/lib/data";

export const Route = createFileRoute("/_authenticated/espace")({
  head: () => ({ meta: [{ title: "Mon espace — Sunrise Ltd" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async () => {
    const account = await localPlatform.getCurrentAccount();
    if (account && account.role !== "student") throw redirect({ to: "/admin" });
  },
  component: Espace,
});

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Nom complet requis").max(120), date_of_birth: z.string().min(1, "Date de naissance requise"),
  nationality: z.string().trim().min(2, "Nationalité requise").max(80), country_of_origin: z.string().trim().min(2, "Pays de provenance requis").max(100),
  country_of_residence: z.string().trim().min(2, "Pays de résidence requis").max(100), phone: z.string().trim().min(6, "Téléphone requis").max(30),
  passport_number: z.string().trim().min(4, "Numéro de passeport requis").max(40), passport_expiry: z.string().min(1, "Expiration du passeport requise"),
  estimated_arrival: z.string().min(1, "Date estimée d’arrivée requise"), purpose: z.enum(["etudes", "travail", "tourisme", "autre"]), purpose_details: z.string().trim().max(1000),
});
const dossierSchema = z.object({ kind: z.enum(["admission", "visa", "logement", "vie_pratique"]), title: z.string().trim().min(2).max(150), details: z.string().trim().max(2000), package_id: z.enum(["essentiel", "confort", "premium"]) });
const field = "mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:ring-2 focus:ring-ring";
type Section = "overview" | "dossiers" | "messages" | "notifications" | "settings";

function Espace() {
  const qc = useQueryClient();
  const [section, setSection] = useState<Section>("overview");
  const [selectedDossier, setSelectedDossier] = useState("");
  const [newDossier, setNewDossier] = useState(false);
  const { data: account } = useQuery({ queryKey: ["my-profile"], queryFn: () => localPlatform.getCurrentAccount() });
  const { data: dossiers = [] } = useQuery({ queryKey: ["my-dossiers"], queryFn: async () => { const a = await localPlatform.getCurrentAccount(); return a ? localPlatform.getDossiers(a.id) : []; }, refetchInterval: 2500 });
  const { data: unread = 0 } = useQuery({ queryKey: ["local-unread"], queryFn: () => localPlatform.unreadCount(), refetchInterval: 2000 });
  const activeDossier = dossiers.find((d) => d.id === selectedDossier) ?? dossiers[0];
  const settings = useQuery({ queryKey: ["platform-settings"], queryFn: () => localPlatform.getSettings() });

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
    const student = profileSchema.safeParse(Object.fromEntries(["full_name", "date_of_birth", "nationality", "country_of_origin", "country_of_residence", "phone", "passport_number", "passport_expiry", "estimated_arrival", "purpose", "purpose_details"].map((key) => [key, f.get(key) ?? ""])));
    const dossier = dossierSchema.safeParse({ kind: f.get("kind"), title: f.get("title"), details: f.get("details") ?? "", package_id: f.get("package_id") });
    const passport = f.get("passport");
    if (!student.success) { toast.error(student.error.issues[0]?.message ?? "Vérifiez vos informations personnelles."); return; }
    if (!dossier.success) { toast.error(dossier.error.issues[0]?.message ?? "Vérifiez les informations du dossier."); return; }
    if (!(passport instanceof File) || !passport.size) { toast.error("Ajoutez la photo de la page d’identité de votre passeport."); return; }
    try {
      const id = await localPlatform.createDossier({ ...dossier.data, student_profile: student.data as StudentProfile });
      await localPlatform.saveAttachment(id, passport, "passport");
      setSelectedDossier(id); setNewDossier(false); setSection("dossiers");
      await Promise.all([qc.invalidateQueries({ queryKey: ["my-dossiers"] }), qc.invalidateQueries({ queryKey: ["my-profile"] })]);
      toast.success("Dossier créé et passeport enregistré sur cet appareil.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Création du dossier impossible."); }
  }

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const result = profileSchema.safeParse(Object.fromEntries(["full_name", "date_of_birth", "nationality", "country_of_origin", "country_of_residence", "phone", "passport_number", "passport_expiry", "estimated_arrival", "purpose", "purpose_details"].map((key) => [key, f.get(key) ?? ""])));
    if (!result.success) { toast.error(result.error.issues[0]?.message ?? "Vérifiez les informations."); return; }
    try { await localPlatform.updateProfile(result.data as StudentProfile); await qc.invalidateQueries({ queryKey: ["my-profile"] }); toast.success("Profil mis à jour."); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Enregistrement impossible."); }
  }

  const menu: Array<{ id: Section; label: string; icon: typeof UserRound; count?: number }> = [
    { id: "overview", label: "Vue d’ensemble", icon: UserRound }, { id: "dossiers", label: "Mes dossiers", icon: ClipboardCheck, count: dossiers.length },
    { id: "messages", label: "Messagerie", icon: MessageCircle }, { id: "notifications", label: "Notifications", icon: Bell, count: unread }, { id: "settings", label: "Paramètres", icon: Settings2 },
  ];
  return <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[250px_1fr] lg:gap-8 lg:px-8">
    <aside className="h-fit rounded-3xl border border-border bg-card p-4 lg:sticky lg:top-24"><div className="px-3 py-3"><p className="eyebrow text-primary">Espace utilisateur</p><h1 className="mt-2 truncate text-xl font-medium">{account?.full_name || "Mon espace"}</h1><p className="mt-1 truncate text-xs text-muted-foreground">{account?.email}</p></div><nav className="mt-4 space-y-1">{menu.map(({ id, label, icon: Icon, count }) => <button key={id} onClick={() => setSection(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${section === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}><Icon className="h-4 w-4"/><span className="flex-1">{label}</span>{Boolean(count) && <span className={`rounded-full px-2 py-0.5 text-xs ${section === id ? "bg-white/20" : "bg-secondary text-foreground"}`}>{count}</span>}</button>)}</nav><p className="mt-5 rounded-xl bg-secondary/70 p-3 text-xs leading-relaxed text-muted-foreground">Vos dossiers et fichiers restent dans le stockage local de ce navigateur.</p></aside>
    <main className="min-w-0">
      {section === "overview" && <>
        <header className="rounded-3xl bg-ink px-7 py-8 text-ink-foreground md:px-10"><p className="eyebrow text-sun">Votre parcours à Kigali</p><h2 className="mt-3 text-3xl font-medium">Bonjour{account?.full_name ? `, ${account.full_name.split(" ")[0]}` : ""}.</h2><p className="mt-2 max-w-xl text-sm opacity-75">Suivez chaque étape de votre installation et échangez avec votre traitant depuis un seul espace.</p><button onClick={() => { setNewDossier(true); setSection("dossiers"); }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-sun px-5 py-3 text-sm font-bold text-ink"><FilePlus2 className="h-4 w-4"/> Créer un dossier</button></header>
        <div className="mt-6 grid gap-4 sm:grid-cols-3"><Metric label="Dossiers" value={dossiers.length} icon={<ClipboardCheck/>}/><Metric label="Documents demandés" value={dossiers.filter((d) => d.status === "documents_requis").length} icon={<ShieldCheck/>}/><Metric label="À lire" value={unread} icon={<Bell/>}/></div>
        <div className="mt-9 flex items-end justify-between gap-4"><div><p className="eyebrow text-primary">Suivi</p><h3 className="mt-2 text-2xl font-medium">Dossiers récents</h3></div><button onClick={() => setSection("dossiers")} className="text-sm font-semibold text-primary">Tout voir</button></div>
        <DossierList dossiers={dossiers.slice(0, 3)} onOpen={(id) => { setSelectedDossier(id); setSection("dossiers"); }}/>
        <section className="mt-10"><p className="eyebrow text-primary">Installation à Kigali</p><div className="mt-4 grid gap-4 sm:grid-cols-3"><Service title="Universités & admission" icon={<Compass/>} to="/universites"/><Service title="Logement vérifié" icon={<Home/>} to="/logement"/><Service title="Services & packs" icon={<BriefcaseBusiness/>} to="/services"/></div></section>
      </>}
      {section === "dossiers" && <><SectionTitle eyebrow="Suivi personnalisé" title="Mes dossiers" action={<button onClick={() => setNewDossier(!newDossier)} className="rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">{newDossier ? "Annuler" : "Nouveau dossier"}</button>}/>
        {newDossier && <form onSubmit={create} className="mt-5 space-y-6 rounded-2xl border border-border bg-card p-5 md:p-7"><div><h3 className="text-lg font-semibold">Informations personnelles et séjour</h3><p className="mt-1 text-sm text-muted-foreground">Ces informations seront visibles par l’administrateur qui prendra votre dossier.</p></div><ProfileFields initial={account?.profile ?? undefined}/><label className="block text-sm font-semibold">Photo ou scan de la page d’identité du passeport<input name="passport" type="file" accept="image/*,application/pdf" required className={`${field} file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2`}/><span className="mt-1 block text-xs font-normal text-muted-foreground">PDF ou image, maximum 10 Mo. Conservé dans le stockage local du navigateur.</span></label><hr className="border-border"/><div className="grid gap-4 md:grid-cols-2"><label className="text-sm font-semibold">Type de dossier<select name="kind" className={field}>{Object.entries(kindLabel).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label className="text-sm font-semibold">Titre<input name="title" required maxLength={150} className={field} placeholder="Ex. Admission en master à Kigali"/></label><label className="text-sm font-semibold md:col-span-2">Précisions<textarea name="details" rows={3} maxLength={2000} className={field} placeholder="Expliquez votre besoin et les prochaines étapes souhaitées."/></label></div><div><h3 className="font-semibold">Choisissez votre pack d’accompagnement</h3><p className="mt-1 text-sm text-muted-foreground">Le traitement démarre après réception et vérification du paiement.</p><div className="mt-3 grid gap-3 md:grid-cols-3">{packs.map((pack, index) => <label key={pack.id} className="cursor-pointer rounded-2xl border border-border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5"><input className="mr-2 accent-primary" type="radio" name="package_id" value={pack.id} defaultChecked={index === 0}/><span className="font-semibold">{pack.name} · ${pack.price}</span><p className="mt-2 text-xs text-muted-foreground">{pack.features.join(" · ")}</p></label>)}</div></div><button className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Créer mon dossier et continuer au paiement</button></form>}
        <DossierList dossiers={dossiers} onOpen={(id) => setSelectedDossier(id)}/>{activeDossier && <DossierDetail dossier={activeDossier} account={account} settingsPhone={settings.data?.whatsapp_phone ?? ""} paymentDetails={settings.data ?? {}}/>}</>}
      {section === "messages" && <><SectionTitle eyebrow="Échange privé" title="Messagerie"/><div className="mt-5 grid gap-4 xl:grid-cols-[250px_1fr]">{dossiers.length === 0 ? <Empty text="Créez un dossier pour démarrer un échange avec votre traitant."/> : <><div className="space-y-2">{dossiers.map((dossier) => <button key={dossier.id} onClick={() => setSelectedDossier(dossier.id)} className={`w-full rounded-xl border p-4 text-left ${activeDossier?.id === dossier.id ? "border-primary bg-primary/5" : "border-border bg-card"}`}><span className="block text-sm font-semibold">{dossier.title}</span><span className="mt-1 block text-xs text-muted-foreground">{dossier.assigned_admin_id ? "Conversation ouverte" : "En attente d’attribution"}</span></button>)}</div>{activeDossier?.assigned_admin_id && account ? <div><Conversation dossier={activeDossier} account={account}/><WhatsAppContact phone={settings.data?.whatsapp_phone ?? ""}/></div> : <Empty text="La messagerie privée s’ouvrira lorsque votre dossier sera pris en charge par un administrateur."/>}</>}</div></>}
      {section === "notifications" && <><NotificationList onOpenDossier={(id) => { setSelectedDossier(id); setSection("dossiers"); }}/></>}
      {section === "settings" && <><SectionTitle eyebrow="Compte utilisateur" title="Paramètres"/><form onSubmit={saveProfile} className="mt-5 space-y-5 rounded-2xl border border-border bg-card p-5 md:p-7"><div><h3 className="text-lg font-semibold">Profil et informations de voyage</h3><p className="mt-1 text-sm text-muted-foreground">Ces informations préremplissent vos prochains dossiers.</p></div><ProfileFields initial={account?.profile ?? undefined}/><button className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Enregistrer mon profil</button></form><div className="mt-5 rounded-2xl bg-secondary/70 p-5 text-sm"><p className="font-semibold">Stockage local</p><p className="mt-1 text-muted-foreground">Les informations restent dans ce navigateur. Elles ne sont pas synchronisées avec d’autres appareils.</p></div></>}
    </main>
  </section>;
}

function ProfileFields({ initial }: { initial?: StudentProfile | null }) {
  const p = initial ?? {} as StudentProfile;
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    <label className="text-sm font-semibold">Nom complet (passeport)<input name="full_name" required defaultValue={p.full_name ?? ""} className={field}/></label>
    <label className="text-sm font-semibold">Date de naissance<input name="date_of_birth" type="date" required defaultValue={p.date_of_birth ?? ""} className={field}/></label>
    <label className="text-sm font-semibold">Nationalité<input name="nationality" required defaultValue={p.nationality ?? ""} className={field}/></label>
    <label className="text-sm font-semibold">Pays d’origine / provenance<input name="country_of_origin" required defaultValue={p.country_of_origin ?? ""} className={field}/></label>
    <label className="text-sm font-semibold">Pays de résidence actuel<input name="country_of_residence" required defaultValue={p.country_of_residence ?? ""} className={field}/></label>
    <label className="text-sm font-semibold">Téléphone / WhatsApp (indicatif international)<input name="phone" type="tel" required defaultValue={p.phone ?? ""} placeholder="+250…" className={field}/></label>
    <label className="text-sm font-semibold">Numéro de passeport<input name="passport_number" required defaultValue={p.passport_number ?? ""} className={field}/></label>
    <label className="text-sm font-semibold">Expiration du passeport<input name="passport_expiry" type="date" required defaultValue={p.passport_expiry ?? ""} className={field}/></label>
    <label className="text-sm font-semibold">Arrivée estimée au Rwanda<input name="estimated_arrival" type="date" required defaultValue={p.estimated_arrival ?? ""} className={field}/></label>
    <label className="text-sm font-semibold sm:col-span-2 xl:col-span-1">Motif du séjour<select name="purpose" defaultValue={p.purpose ?? "etudes"} className={field}><option value="etudes">Études</option><option value="travail">Travail</option><option value="tourisme">Tourisme</option><option value="autre">Autre</option></select></label>
    <label className="text-sm font-semibold sm:col-span-2 xl:col-span-3">Précisions sur le projet<textarea name="purpose_details" rows={2} maxLength={1000} defaultValue={p.purpose_details ?? ""} className={field} placeholder="Université / programme, projet professionnel, itinéraire, etc."/></label>
  </div>;
}
function SectionTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) { return <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-primary">{eyebrow}</p><h2 className="mt-2 text-3xl font-medium">{title}</h2></div>{action}</header>; }
function Metric({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) { return <article className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between text-sm text-muted-foreground">{label}<span className="text-primary">{icon}</span></div><p className="mt-4 text-3xl font-semibold">{value}</p></article>; }
function Empty({ text }: { text: string }) { return <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">{text}</div>; }
function DossierList({ dossiers, onOpen }: { dossiers: LocalDossier[]; onOpen: (id: string) => void }) {
  if (!dossiers.length) return <div className="mt-5"><Empty text="Aucun dossier pour le moment. Créez un dossier pour commencer votre parcours."/></div>;
  return <div className="mt-5 space-y-3">{dossiers.map((d) => <button key={d.id} onClick={() => onOpen(d.id)} className="w-full rounded-2xl border border-border bg-card p-5 text-left transition hover:border-primary/40"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{kindLabel[d.kind]}</p><h3 className="mt-1 text-lg font-medium">{d.title}</h3></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[d.status]}`}>{statusLabel[d.status]}</span></div><p className="mt-2 text-xs text-muted-foreground">Créé le {new Date(d.created_at).toLocaleDateString("fr-FR")} · {d.assigned_admin_id ? "Un traitant vous accompagne" : "En attente d’un traitant"}</p></button>)}</div>;
}
function DossierDetail({ dossier, account, settingsPhone, paymentDetails }: { dossier: LocalDossier; account?: Awaited<ReturnType<typeof localPlatform.getCurrentAccount>>; settingsPhone: string; paymentDetails: { payment_phone?: string; payment_name?: string; payment_operator?: string } }) {
  const { data: assignedAdmin } = useQuery({ queryKey: ["assigned-admin", dossier.id], queryFn: () => localPlatform.getAssignedAdmin(dossier.id), enabled: Boolean(dossier.assigned_admin_id) });
  const pack = packs.find((item) => item.id === dossier.package_id) ?? packs[0];
  return <article className="mt-5 rounded-2xl border border-border bg-card p-5 md:p-7"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="eyebrow text-primary">{kindLabel[dossier.kind]}</p><h3 className="mt-2 text-2xl font-medium">{dossier.title}</h3>{assignedAdmin && <p className="mt-1 text-sm text-muted-foreground">Traitant assigné : {assignedAdmin.full_name}</p>}</div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[dossier.status]}`}>{statusLabel[dossier.status]}</span></div><p className="mt-4 text-sm text-muted-foreground">{dossier.details || "Aucune précision ajoutée."}</p><PaymentSection dossier={dossier} pack={pack} paymentDetails={paymentDetails}/>{dossier.admin_note && <div className="mt-4 rounded-xl bg-secondary p-4"><p className="text-xs font-bold uppercase tracking-wide text-primary">Compte rendu du traitant</p><p className="mt-2 whitespace-pre-wrap text-sm">{dossier.admin_note}</p></div>}<DossierFiles dossier={dossier}/>{dossier.assigned_admin_id && account && <><Conversation dossier={dossier} account={account}/><WhatsAppContact phone={settingsPhone}/></>}</article>;
}
function PaymentSection({ dossier, pack, paymentDetails }: { dossier: LocalDossier; pack: (typeof packs)[number]; paymentDetails: { payment_phone?: string; payment_name?: string; payment_operator?: string } }) {
  const qc = useQueryClient(); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const form = e.currentTarget; const data = new FormData(form); const proof = data.get("proof"); const reference = String(data.get("reference") ?? ""); if (!(proof instanceof File) || !proof.size) { toast.error("Ajoutez le justificatif de paiement."); return; } setBusy(true); try { await localPlatform.saveAttachment(dossier.id, proof, "payment_proof"); await localPlatform.submitPayment(dossier.id, reference); await Promise.all([qc.invalidateQueries({ queryKey: ["my-dossiers"] }), qc.invalidateQueries({ queryKey: ["admin-dossiers"] }), qc.invalidateQueries({ queryKey: ["local-files", dossier.id] })]); toast.success("Paiement soumis pour vérification."); form.reset(); } catch (error) { toast.error(error instanceof Error ? error.message : "Soumission impossible."); } finally { setBusy(false); } }
  return <section className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-primary">Pack {pack.name}</p><h4 className="mt-1 text-2xl font-semibold">${pack.price} USD</h4></div><span className="rounded-full bg-card px-3 py-1 text-xs font-semibold">{dossier.payment_status === "approved" ? "Paiement confirmé" : dossier.payment_status === "submitted" ? "Vérification en cours" : dossier.payment_status === "rejected" ? "Justificatif à corriger" : "Paiement attendu"}</span></div><ul className="mt-3 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">{pack.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul>{dossier.payment_status !== "approved" && <><div className="mt-4 rounded-xl bg-card p-4 text-sm"><p className="font-semibold">Paiement mobile money</p>{paymentDetails.payment_phone ? <p className="mt-1">Envoyez <strong>${pack.price} USD</strong> à <strong>{paymentDetails.payment_phone}</strong>{paymentDetails.payment_operator ? ` · ${paymentDetails.payment_operator}` : ""}{paymentDetails.payment_name ? ` · ${paymentDetails.payment_name}` : ""}. Ajoutez ensuite la référence et le reçu.</p> : <p className="mt-1 text-muted-foreground">Les coordonnées de paiement seront affichées ici dès que l’équipe les aura configurées.</p>}</div>{dossier.payment_status !== "submitted" && <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold">Référence de transaction<input name="reference" required maxLength={100} className={field}/></label><label className="text-sm font-semibold">Reçu ou capture du paiement<input name="proof" type="file" accept="image/*,application/pdf" required className={`${field} file:mr-2 file:rounded-lg file:border-0 file:bg-secondary file:px-2 file:py-1`}/></label><button disabled={busy || !paymentDetails.payment_phone} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50 sm:col-span-2">{busy ? "Envoi…" : "Soumettre le paiement"}</button></form>}</>}</section>;
}
function Service({ title, icon, to }: { title: string; icon: React.ReactNode; to: "/universites" | "/logement" | "/services" }) { return <Link to={to} className="rounded-2xl border border-border bg-card p-5 hover:border-primary/40"><span className="text-primary">{icon}</span><h3 className="mt-3 font-semibold">{title}</h3><span className="mt-2 block text-sm text-muted-foreground">Découvrir →</span></Link>; }
