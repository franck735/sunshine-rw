import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Download, FileText, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { localPlatform, type LocalDossier, type LocalPublicAccount } from "@/lib/local-platform";

export function Conversation({ dossier, account }: { dossier: LocalDossier; account: LocalPublicAccount }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const { data: messages = [] } = useQuery({ queryKey: ["local-messages", dossier.id], queryFn: () => localPlatform.getMessages(dossier.id), refetchInterval: 1800 });
  useEffect(() => { void localPlatform.markMessagesRead(dossier.id).then(() => qc.invalidateQueries({ queryKey: ["local-notifications"] })); }, [dossier.id, messages.length, qc]);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const body = String(new FormData(form).get("message") ?? "");
    if (!body.trim()) return;
    setBusy(true);
    try { await localPlatform.sendMessage(dossier.id, body); form.reset(); await Promise.all([qc.invalidateQueries({ queryKey: ["local-messages", dossier.id] }), qc.invalidateQueries({ queryKey: ["local-notifications"] })]); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Message non envoyé"); }
    finally { setBusy(false); }
  }
  return <section className="mt-5 rounded-2xl border border-border bg-card">
    <div className="flex items-center gap-3 border-b border-border p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary"><MessageCircle/></span><div><h3 className="font-semibold">Conversation du dossier</h3><p className="text-xs text-muted-foreground">Visible uniquement par l’utilisateur et le traitant assigné.</p></div></div>
    <div className="max-h-80 min-h-36 space-y-3 overflow-y-auto p-4">{messages.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Démarrez la conversation liée à ce dossier.</p> : messages.map((message) => <div key={message.id} className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${message.sender_id === account.id ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}><p className="mb-1 text-[11px] opacity-70">{message.sender_id === account.id ? "Vous" : "Votre interlocuteur"} · {new Date(message.created_at).toLocaleString("fr-FR")}</p><p className="whitespace-pre-wrap">{message.body}</p></div>)}</div>
    <form onSubmit={send} className="flex gap-2 border-t border-border p-3"><input name="message" maxLength={4000} required placeholder="Écrire un message…" className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3 text-sm"/><button disabled={busy} aria-label="Envoyer le message" className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4"/></button></form>
  </section>;
}

export function DossierFiles({ dossier }: { dossier: LocalDossier }) {
  const { data = [] } = useQuery({ queryKey: ["local-files", dossier.id], queryFn: () => localPlatform.getAttachments(dossier.id) });
  if (!data.length) return <p className="mt-3 text-sm text-muted-foreground">Aucun fichier joint pour le moment.</p>;
  return <div className="mt-4 space-y-2">{data.map((file) => <div key={file.id} className="flex items-center justify-between gap-3 rounded-xl bg-secondary/70 p-3"><div className="flex min-w-0 items-center gap-3"><FileText className="h-4 w-4 shrink-0 text-primary"/><div className="min-w-0"><p className="truncate text-sm font-medium">{file.name}</p><p className="text-xs text-muted-foreground">{file.kind === "passport" ? "Passeport" : file.kind === "deliverable" ? "Document traité" : file.kind === "payment_proof" ? "Preuve de paiement" : "Pièce jointe"} · {(file.size / 1024 / 1024).toFixed(1)} Mo</p></div></div><button onClick={() => localPlatform.downloadAttachment(file.id).catch((error) => toast.error(error instanceof Error ? error.message : "Téléchargement impossible"))} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-background" aria-label={`Télécharger ${file.name}`}><Download className="h-4 w-4"/></button></div>)}</div>;
}

export function NotificationList({ onOpenDossier }: { onOpenDossier: (dossierId: string) => void }) {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["local-notifications"], queryFn: () => localPlatform.getNotifications(), refetchInterval: 2000 });
  const unread = data.filter((item) => !item.read_at).length;
  return <section className="rounded-2xl border border-border bg-card">
    <div className="flex items-center justify-between border-b border-border p-5"><div className="flex items-center gap-3"><span className="relative grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary"><Bell/>{unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">{unread}</span>}</span><div><h2 className="text-xl font-medium">Notifications</h2><p className="text-sm text-muted-foreground">Messages et mises à jour de vos dossiers</p></div></div>{unread > 0 && <button onClick={() => localPlatform.markNotificationsRead().then(() => qc.invalidateQueries({ queryKey: ["local-notifications"] }))} className="text-xs font-semibold text-primary">Tout marquer lu</button>}</div>
    {data.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">Vous êtes à jour. Les nouveaux messages et changements de statut apparaîtront ici.</p> : <div className="divide-y divide-border">{data.slice(0, 40).map((item) => <button key={item.id} onClick={() => { void localPlatform.markNotificationsRead().then(() => qc.invalidateQueries({ queryKey: ["local-notifications"] })); onOpenDossier(item.dossier_id); }} className={`flex w-full items-start gap-3 p-4 text-left hover:bg-secondary/60 ${item.read_at ? "opacity-70" : ""}`}><span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.read_at ? "bg-muted" : "bg-primary"}`}/><span className="min-w-0"><span className="block text-sm">{item.text}</span><span className="mt-1 block text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString("fr-FR")} · Ouvrir le dossier</span></span></button>)}</div>}
  </section>;
}

export function WhatsAppContact({ phone, label = "Continuer sur WhatsApp" }: { phone: string; label?: string }) {
  const digits = phone.replace(/\D/g, "");
  if (!/^\+?\d{10,15}$/.test(phone.trim())) return <p className="mt-3 text-xs text-muted-foreground">Le numéro WhatsApp doit être renseigné au format international avec indicatif, par exemple +250…</p>;
  const number = digits;
  return <a href={`https://wa.me/${number}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary hover:bg-secondary"><MessageCircle className="h-4 w-4"/>{label}</a>;
}
