import type { LocalDossier, LocalPublicAccount } from './local-platform';
import { packs } from './data';
export type PackReceipt = { id: string; dossier_id: string; owner_id: string; owner_name: string; owner_email: string; dossier_title: string; pack_name: string; amount_cents: number; currency: 'USD'; issued_at: string; method: string; reference: string; processed_by_id?: string; processed_by_name?: string; sent_at: string | null };
export function financialDossiers(dossiers: LocalDossier[], actor: LocalPublicAccount) {
  return dossiers.filter(d => actor.role === 'super_admin' || (actor.role === 'admin' && d.assigned_admin_id === actor.id) || (actor.role === 'student' && d.user_id === actor.id));
}
export function packCents(d: LocalDossier) { return d.amount_cents ?? Math.round((packs.find(p => p.id === d.package_id)?.price ?? 0) * 100); }
export function financeTotals(dossiers: LocalDossier[], receipts: PackReceipt[]) {
  const ids = new Set(dossiers.map(d => d.id)); const paid = receipts.filter(r => ids.has(r.dossier_id));
  return { collected: paid.reduce((s,r) => s + r.amount_cents, 0), pending: dossiers.filter(d => d.payment_status === 'submitted').reduce((s,d) => s + packCents(d), 0), expected: dossiers.filter(d => d.payment_status === 'unpaid' || d.payment_status === 'rejected').reduce((s,d) => s + packCents(d), 0), paidCount: paid.length };
}
export const money = (cents: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' }).format(cents / 100);
