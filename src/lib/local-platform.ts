import { packs } from "./data";
import { financialDossiers, type PackReceipt } from "./finance";
export type LocalRole = "student" | "admin" | "super_admin";
export type LocalAccount = {
  id: string;
  email: string;
  full_name: string;
  country: string | null;
  profile: StudentProfile | null;
  role: LocalRole;
  created_at: string;
  salt: string;
  password_hash: string;
  account_consent_at?: string | null;
};
export type LocalPublicAccount = Omit<LocalAccount, "salt" | "password_hash">;
export type StudentProfile = {
  full_name: string;
  date_of_birth: string;
  nationality: string;
  country_of_origin: string;
  country_of_residence: string;
  phone: string;
  passport_number: string;
  passport_expiry: string;
  estimated_arrival: string;
  purpose: "etudes" | "travail" | "tourisme" | "autre";
  purpose_details: string;
};
export type LocalMessage = { id: string; dossier_id: string; sender_id: string; recipient_id: string; body: string; created_at: string; read_at: string | null };
export type LocalNotification = { id: string; user_id: string; dossier_id: string; kind: "message" | "status" | "claimed" | "deliverable"; text: string; created_at: string; read_at: string | null };
export type LocalAttachment = { id: string; dossier_id: string; owner_id: string; name: string; type: string; size: number; kind: "passport" | "deliverable" | "supporting" | "payment_proof"; created_at: string };
export type LocalDossier = {
  id: string;
  user_id: string;
  kind: "admission" | "visa" | "logement" | "vie_pratique";
  title: string;
  details: string | null;
  status: "soumis" | "en_cours" | "documents_requis" | "valide" | "refuse";
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  student_profile: StudentProfile | null;
  assigned_admin_id: string | null;
  assigned_at: string | null;
  archived_at?: string | null;
  package_id: "essentiel" | "confort" | "premium";
  payment_status: "unpaid" | "submitted" | "approved" | "rejected";
  payment_reference: string | null;
  amount_cents?: number;
  reason_for_visit: string;
  travel_plan: string;
  requested_help: string;
  data_consent_at: string | null;
  data_consent_version: string | null;
};
export type LocalContactRequest = {
  id: string;
  full_name: string;
  email: string;
  country: string | null;
  profile_type: string | null;
  pack: string | null;
  arrival: string | null;
  message: string | null;
  handled: boolean;
  created_at: string;
};

type LocalDatabase = { receipts?: PackReceipt[]; accounts: LocalAccount[]; dossiers: LocalDossier[]; contact_requests: LocalContactRequest[]; messages: LocalMessage[]; notifications: LocalNotification[]; settings: { whatsapp_phone: string; payment_phone?: string; payment_name?: string; payment_operator?: string }; seed_version: number };
const DB_KEY = "murakaza.local.v1";
const SESSION_KEY = "murakaza.local.session.v1";
const AUTH_EVENT = "murakaza:auth-changed";
const FILE_DB = "murakaza.local-files.v1";
const FILE_STORE = "attachments";

// Seeded password verifiers use PBKDF2-SHA256 (180,000 rounds); passwords are never saved in local storage.
const seedAccounts: Array<Pick<LocalAccount, "id" | "email" | "full_name" | "role" | "salt" | "password_hash">> = [
  { id: "local-owner", email: "francknyengele735@gmail.com", full_name: "Franck Nyengele", role: "super_admin", salt: "murakaza-owner-local-v1", password_hash: "fd5512a2849febecd1db16707c6109ee9858c57504d2a7afb0780b801d74fc39" },
  { id: "local-admin-1", email: "admin1@gmail.com", full_name: "Administrateur 1", role: "admin", salt: "murakaza-admin1-local-v1", password_hash: "9da651297fcd977ad4e56583315dd70ed26e085c144c82cdf43d168b5bc308fb" },
  { id: "local-admin-2", email: "admin2@gmail.com", full_name: "Administrateur 2", role: "admin", salt: "murakaza-admin2-local-v1", password_hash: "ce36667d53125d1ffdb98434ab64deeb2f1806d6b6121cd5f59b1a497c236b2d" },
  { id: "local-student", email: "utilisateur@gmail.com", full_name: "Utilisateur", role: "student", salt: "murakaza-user-local-v1", password_hash: "c6a3704aea085733f259bf913add12c0e98f44afcdfc84cf289c52a73cdc8852" },
];

let memoryDb: LocalDatabase = { accounts: [], dossiers: [], contact_requests: [], messages: [], notifications: [], settings: { whatsapp_phone: "" }, seed_version: 2 };
function storageAvailable() { return typeof window !== "undefined" && !!window.localStorage; }
function readDb(): LocalDatabase {
  if (!storageAvailable()) return memoryDb;
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    const db = raw ? JSON.parse(raw) as Partial<LocalDatabase> : {};
    const accounts = Array.isArray(db.accounts) ? db.accounts : [];
    const syncSeedAccounts = db.seed_version !== 2;
    for (const seed of seedAccounts) {
      const existing = accounts.find((account) => account.email.toLowerCase() === seed.email);
      if (existing) {
        if (syncSeedAccounts) Object.assign(existing, seed);
        existing.profile ??= null;
      }
      else accounts.push({ ...seed, country: null, profile: null, created_at: new Date().toISOString() });
    }
    const ready = { accounts, receipts: db.receipts ?? [], dossiers: (Array.isArray(db.dossiers) ? db.dossiers : []).map((dossier) => ({ ...dossier, student_profile: dossier.student_profile ?? null, assigned_admin_id: dossier.assigned_admin_id ?? null, assigned_at: dossier.assigned_at ?? null, archived_at: dossier.archived_at ?? null, package_id: dossier.package_id ?? "essentiel", payment_status: dossier.payment_status ?? "unpaid", payment_reference: dossier.payment_reference ?? null, reason_for_visit: dossier.reason_for_visit ?? "", travel_plan: dossier.travel_plan ?? "", requested_help: dossier.requested_help ?? "", data_consent_at: dossier.data_consent_at ?? null, data_consent_version: dossier.data_consent_version ?? null })), contact_requests: Array.isArray(db.contact_requests) ? db.contact_requests : [], messages: Array.isArray(db.messages) ? db.messages : [], notifications: Array.isArray(db.notifications) ? db.notifications : [], settings: { whatsapp_phone: db.settings?.whatsapp_phone ?? "", payment_phone: db.settings?.payment_phone ?? "", payment_name: db.settings?.payment_name ?? "", payment_operator: db.settings?.payment_operator ?? "" }, seed_version: 2 };
    if (raw !== JSON.stringify(ready)) writeDb(ready);
    else memoryDb = ready;
    return ready;
  } catch {
    throw new Error("Le stockage local est inaccessible ou illisible. Vérifiez les réglages de stockage de ce navigateur.");
  }
}
function writeDb(db: LocalDatabase) {
  memoryDb = db;
  if (storageAvailable()) window.localStorage.setItem(DB_KEY, JSON.stringify(db));
}
function id() { return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function hashPassword(password: string, salt: string) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"])
    .then((key) => crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 180000 }, key, 256))
    .then((bits) => Array.from(new Uint8Array(bits), (v) => v.toString(16).padStart(2, "0")).join(""));
}
function requireStorage() { if (!storageAvailable()) throw new Error("Cette action nécessite le navigateur de l’application."); }
function dispatchAuthChanged() { if (typeof window !== "undefined") window.dispatchEvent(new Event(AUTH_EVENT)); }
function currentFrom(db: LocalDatabase) {
  if (!storageAvailable()) return null;
  const currentId = window.sessionStorage.getItem(SESSION_KEY);
  const account = db.accounts.find((candidate) => candidate.id === currentId);
  if (!account) return null;
  const { salt: _salt, password_hash: _hash, ...publicAccount } = account;
  return publicAccount;
}
function notify(db: LocalDatabase, userId: string, dossierId: string, kind: LocalNotification["kind"], text: string) {
  db.notifications.unshift({ id: id(), user_id: userId, dossier_id: dossierId, kind, text, created_at: new Date().toISOString(), read_at: null });
}
function openFileDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (!storageAvailable() || !window.indexedDB) return reject(new Error("Le stockage local des fichiers n’est pas disponible dans ce navigateur."));
    const request = window.indexedDB.open(FILE_DB, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(FILE_STORE)) request.result.createObjectStore(FILE_STORE, { keyPath: "id" }); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Impossible d’ouvrir le coffre-fichiers local."));
  });
}
function fileRequest<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  return openFileDb().then((db) => new Promise<T>((resolve, reject) => {
    const tx = db.transaction(FILE_STORE, mode); const req = run(tx.objectStore(FILE_STORE));
    let result: T | undefined;
    req.onsuccess = () => { result = req.result; };
    req.onerror = () => reject(req.error ?? new Error("Opération de fichier impossible."));
    tx.oncomplete = () => { db.close(); resolve(result as T); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Écriture de fichier impossible.")); };
    tx.onerror = () => reject(tx.error ?? new Error("Écriture de fichier impossible."));
  }));
}

export const localPlatform = {
  authEvent: AUTH_EVENT,
  async getCurrentAccount() { return currentFrom(readDb()); },
  async getSettings() { return readDb().settings; },
  async updateWhatsAppPhone(phone: string) {
    const db = readDb(); const actor = currentFrom(db); if (actor?.role !== "super_admin") throw new Error("Seul le super administrateur peut modifier ce réglage.");
    db.settings.whatsapp_phone = phone.replace(/[^\d+]/g, "").slice(0, 20); writeDb(db);
  },
  async updatePaymentDetails(details: { payment_phone: string; payment_name: string; payment_operator: string }) {
    const db = readDb(); const actor = currentFrom(db); if (actor?.role !== "super_admin") throw new Error("Seul le super administrateur peut modifier les coordonnées de paiement.");
    db.settings.payment_phone = details.payment_phone.trim().slice(0, 30); db.settings.payment_name = details.payment_name.trim().slice(0, 100); db.settings.payment_operator = details.payment_operator.trim().slice(0, 60); writeDb(db);
  },
  async signIn(email: string, password: string) {
    requireStorage();
    const account = readDb().accounts.find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase());
    if (!account || (await hashPassword(password, account.salt)) !== account.password_hash) throw new Error("Email ou mot de passe incorrect.");
    window.sessionStorage.setItem(SESSION_KEY, account.id);
    dispatchAuthChanged();
    const { salt: _salt, password_hash: _hash, ...publicAccount } = account;
    return publicAccount;
  },
  async signUp(email: string, password: string, fullName: string, consentAccepted: boolean) {
    requireStorage();
    if (!consentAccepted) throw new Error("Vous devez autoriser l’utilisation de vos données pour créer votre compte.");
    const db = readDb();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.accounts.some((account) => account.email.toLowerCase() === normalizedEmail)) throw new Error("Un compte existe déjà avec cet email.");
    const salt = id();
    const account: LocalAccount = { id: id(), email: normalizedEmail, full_name: fullName.trim() || "Étudiant", country: null, profile: null, role: "student", created_at: new Date().toISOString(), account_consent_at: new Date().toISOString(), salt, password_hash: await hashPassword(password, salt) };
    db.accounts.push(account);
    writeDb(db);
    window.sessionStorage.setItem(SESSION_KEY, account.id);
    dispatchAuthChanged();
    const { salt: _salt, password_hash: _hash, ...publicAccount } = account;
    return publicAccount;
  },
  async signOut() { if (storageAvailable()) window.sessionStorage.removeItem(SESSION_KEY); dispatchAuthChanged(); },
  async getDossiers(userId?: string) {
    const db = readDb(); const actor = currentFrom(db); if (!actor) return [];
    const visible = actor.role === "super_admin" ? db.dossiers : actor.role === "admin" ? db.dossiers.filter((d) => !d.assigned_admin_id || d.assigned_admin_id === actor.id) : db.dossiers.filter((d) => d.user_id === actor.id);
    return visible.filter((dossier) => !userId || dossier.user_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at));
  },
  async updateProfile(profile: StudentProfile) {
    const db = readDb(); const account = currentFrom(db); if (!account) throw new Error("Connectez-vous pour enregistrer votre profil.");
    if (account.role !== "student") throw new Error("Seul un utilisateur peut modifier son profil étudiant.");
    const stored = db.accounts.find((candidate) => candidate.id === account.id); if (!stored) throw new Error("Compte introuvable."); stored.profile = profile; stored.full_name = profile.full_name; stored.country = profile.country_of_origin; writeDb(db);
  },
  async createDossier(input: Pick<LocalDossier, "kind" | "title" | "details" | "package_id" | "reason_for_visit" | "travel_plan" | "requested_help"> & { student_profile: StudentProfile; consentAccepted: boolean }) {
    const db = readDb(); const account = currentFrom(db); if (!account) throw new Error("Connectez-vous pour créer un dossier.");
    if (account.role !== "student") throw new Error("Le dossier doit être créé depuis un compte utilisateur.");
    if (!input.consentAccepted) throw new Error("Autorisez la collecte et l’utilisation de ces données avant de créer le dossier.");
    const now = new Date().toISOString(); const storedAccount = db.accounts.find((candidate) => candidate.id === account.id); if (!storedAccount) throw new Error("Compte introuvable.");
    storedAccount.profile = input.student_profile; storedAccount.full_name = input.student_profile.full_name; storedAccount.country = input.student_profile.country_of_origin;
    const { consentAccepted: _consentAccepted, ...dossierInput } = input;
    const dossierId = id(); db.dossiers.unshift({ ...dossierInput, id: dossierId, user_id: account.id, details: input.details || null, data_consent_at: now, data_consent_version: "2026-10-29", status: "soumis", admin_note: null, created_at: now, updated_at: now, assigned_admin_id: null, assigned_at: null, payment_status: "unpaid", payment_reference: null, amount_cents: Math.round((packs.find(p => p.id === input.package_id)?.price ?? 0) * 100) });
    for (const admin of db.accounts.filter((candidate) => candidate.role === "admin" || candidate.role === "super_admin")) notify(db, admin.id, dossierId, "status", `Nouveau dossier reçu : ${input.title}`);
    writeDb(db); return dossierId;
  },
  async updateDossier(dossierId: string, status: LocalDossier["status"], note: string) {
    const db = readDb(); const actor = currentFrom(db); const index = db.dossiers.findIndex((d) => d.id === dossierId); if (index < 0) throw new Error("Dossier introuvable.");
    const dossier = db.dossiers[index]; if (!dossier) throw new Error("Dossier introuvable.");
    if (!actor || (actor.role !== "admin" && actor.role !== "super_admin") || (actor.role === "admin" && dossier.assigned_admin_id !== actor.id) || (actor.role === "super_admin" && dossier.assigned_admin_id !== actor.id)) throw new Error("Vous devez prendre ce dossier en charge avant de le modifier.");
    if (!note.trim()) throw new Error("Ajoutez un compte rendu avant d’enregistrer le traitement.");
    if ((status === "valide" || status === "refuse") && dossier.payment_status !== "approved") throw new Error("Confirmez le paiement du pack avant de finaliser le dossier.");
    if (status === "valide") {
      const files = await fileRequest<Array<LocalAttachment & { blob: Blob }>>("readonly", (store) => store.getAll());
      if (!files.some((file) => file.dossier_id === dossierId && file.kind === "deliverable")) throw new Error("Joignez le document traité avant de finaliser le dossier.");
    }
    db.dossiers[index] = { ...dossier, status, admin_note: note.slice(0, 1000) || null, updated_at: new Date().toISOString() };
    notify(db, dossier.user_id, dossier.id, status === "valide" ? "deliverable" : "status", status === "valide" ? "Votre dossier est traité." : `Le statut de votre dossier a été mis à jour : ${status}.`); writeDb(db);
  },
  async submitPayment(dossierId: string, reference: string) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
    if (!actor || !dossier || dossier.user_id !== actor.id || actor.role !== "student") throw new Error("Seul le propriétaire du dossier peut soumettre le paiement.");
    if (dossier.payment_status === "approved") throw new Error("Ce paiement est déjà confirmé.");
    if (!reference.trim()) throw new Error("Saisissez la référence de transaction.");
    const files = await fileRequest<Array<LocalAttachment & { blob: Blob }>>("readonly", (store) => store.getAll());
    if (!files.some((file) => file.dossier_id === dossierId && file.kind === "payment_proof")) throw new Error("Joignez une preuve de paiement avant de soumettre.");
    dossier.payment_status = "submitted"; dossier.payment_reference = reference.trim().slice(0, 100); dossier.updated_at = new Date().toISOString();
    for (const admin of db.accounts.filter((candidate) => candidate.role === "admin" || candidate.role === "super_admin")) notify(db, admin.id, dossier.id, "status", `Paiement soumis pour vérification : ${dossier.title}`);
    writeDb(db);
  },
  async decidePayment(dossierId: string, approved: boolean) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
    if (!actor || !dossier || (actor.role !== "admin" && actor.role !== "super_admin") || dossier.assigned_admin_id !== actor.id) throw new Error("Seul le traitant assigné peut vérifier ce paiement.");
    if (dossier.payment_status !== "submitted") throw new Error("Aucun paiement n’attend de vérification.");
    dossier.payment_status = approved ? "approved" : "rejected"; dossier.updated_at = new Date().toISOString();
    if (approved) {
      const owner = db.accounts.find(a => a.id === dossier.user_id); const pack = packs.find(p => p.id === dossier.package_id);
      db.receipts ??= [];
      if (!db.receipts.some(r => r.dossier_id === dossier.id)) db.receipts.push({ id: `SL-${new Date().getUTCFullYear()}-${id().replace(/-/g, "").slice(0, 10).toUpperCase()}`, dossier_id: dossier.id, owner_id: dossier.user_id, owner_name: dossier.student_profile?.full_name ?? owner?.full_name ?? "Utilisateur", owner_email: owner?.email ?? "", dossier_title: dossier.title, pack_name: pack?.name ?? dossier.package_id, amount_cents: dossier.amount_cents ?? Math.round((pack?.price ?? 0) * 100), currency: "USD", issued_at: dossier.updated_at, method: db.settings.payment_operator || "Mobile money", reference: dossier.payment_reference ?? "", processed_by_id: actor.id, processed_by_name: actor.full_name, sent_at: dossier.updated_at });
      notify(db, dossier.user_id, dossier.id, "deliverable", "Votre reçu de paiement est disponible dans Mes reçus.");
    }
    notify(db, dossier.user_id, dossier.id, "status", approved ? "Votre paiement a été confirmé. Le traitement de votre dossier peut continuer." : "Votre justificatif de paiement doit être corrigé puis soumis à nouveau."); writeDb(db);
  },
  async getFinance() {
    const db = readDb(); const actor = currentFrom(db); if (!actor || actor.role === "student") throw new Error("Accès équipe requis.");
    const dossiers = financialDossiers(db.dossiers, actor); const ids = new Set(dossiers.map(d => d.id));
    return { dossiers, receipts: (db.receipts ?? []).filter(r => ids.has(r.dossier_id)) };
  },
  async getReceipts(dossierId?: string) {
    const db = readDb(); const actor = currentFrom(db); if (!actor) return [];
    const ids = new Set(financialDossiers(db.dossiers, actor).map(d => d.id));
    return (db.receipts ?? []).filter(r => ids.has(r.dossier_id) && (!dossierId || r.dossier_id === dossierId));
  },
  async sendReceipt(receiptId: string) {
    const db = readDb(); const actor = currentFrom(db); const receipt = db.receipts?.find(r => r.id === receiptId);
    const dossier = receipt && db.dossiers.find(d => d.id === receipt.dossier_id);
    if (!actor || !receipt || !dossier || (actor.role !== "super_admin" && !(actor.role === "admin" && dossier.assigned_admin_id === actor.id))) throw new Error("Envoi non autorisé.");
    receipt.sent_at = new Date().toISOString(); notify(db, receipt.owner_id, receipt.dossier_id, "deliverable", `Reçu ${receipt.id} envoyé dans votre espace. Vous pouvez le télécharger.`); writeDb(db);
  },
  async archiveDossier(dossierId: string, archived: boolean) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((d) => d.id === dossierId);
    if (!actor || !dossier || (actor.role !== "admin" && actor.role !== "super_admin") || dossier.assigned_admin_id !== actor.id) throw new Error("Seul le traitant assigné peut classer ce dossier.");
    if (archived && dossier.status !== "valide" && dossier.status !== "refuse") throw new Error("Terminez le traitement avant de classer ce dossier.");
    dossier.archived_at = archived ? new Date().toISOString() : null; dossier.updated_at = new Date().toISOString(); writeDb(db);
  },
  async claimDossier(dossierId: string) {
    const claim = () => {
      const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
      if (!actor || (actor.role !== "admin" && actor.role !== "super_admin")) throw new Error("Seuls les administrateurs peuvent prendre un dossier.");
      if (!dossier) throw new Error("Dossier introuvable.");
      if (dossier.assigned_admin_id && dossier.assigned_admin_id !== actor.id) throw new Error("Ce dossier est déjà pris en charge par un autre administrateur.");
      if (!dossier.assigned_admin_id) { dossier.assigned_admin_id = actor.id; dossier.assigned_at = new Date().toISOString(); dossier.status = "en_cours"; dossier.updated_at = new Date().toISOString(); notify(db, dossier.user_id, dossier.id, "claimed", `${actor.full_name} prend votre dossier en charge. Vous pouvez lui écrire dans la messagerie.`); writeDb(db); }
    };
    if (typeof navigator !== "undefined" && navigator.locks) await navigator.locks.request(`murakaza-claim-${dossierId}`, claim);
    else claim();
  },
  async getMessages(dossierId: string) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
    if (!actor || !dossier || (actor.id !== dossier.user_id && actor.id !== dossier.assigned_admin_id)) throw new Error("Cette conversation est réservée à l’utilisateur et au traitant assigné.");
    return db.messages.filter((message) => message.dossier_id === dossierId).sort((a, b) => a.created_at.localeCompare(b.created_at));
  },
  async getAssignedAdmin(dossierId: string) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
    if (!actor || !dossier || actor.id !== dossier.user_id || !dossier.assigned_admin_id) return null;
    const assigned = db.accounts.find((account) => account.id === dossier.assigned_admin_id);
    return assigned ? { id: assigned.id, full_name: assigned.full_name, email: assigned.email } : null;
  },
  async sendMessage(dossierId: string, body: string) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId); const text = body.trim();
    if (!actor || !dossier || !text) throw new Error("Message vide ou dossier introuvable.");
    if (actor.id !== dossier.user_id && actor.id !== dossier.assigned_admin_id) throw new Error("Seuls l’utilisateur et son traitant assigné peuvent échanger ici.");
    if (!dossier.assigned_admin_id) throw new Error("La messagerie s’ouvre après la prise en charge du dossier.");
    const recipient_id = actor.id === dossier.user_id ? dossier.assigned_admin_id : dossier.user_id;
    db.messages.push({ id: id(), dossier_id: dossierId, sender_id: actor.id, recipient_id, body: text.slice(0, 4000), created_at: new Date().toISOString(), read_at: null });
    notify(db, recipient_id, dossierId, "message", `Nouveau message de ${actor.full_name}.`); writeDb(db);
  },
  async markMessagesRead(dossierId: string) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
    if (!actor || !dossier || (actor.id !== dossier.user_id && actor.id !== dossier.assigned_admin_id)) return;
    const unread = db.messages.some((message) => message.dossier_id === dossierId && message.recipient_id === actor.id && !message.read_at) || db.notifications.some((notification) => notification.user_id === actor.id && notification.dossier_id === dossierId && notification.kind === "message" && !notification.read_at);
    if (!unread) return;
    const now = new Date().toISOString(); db.messages = db.messages.map((message) => message.dossier_id === dossierId && message.recipient_id === actor.id && !message.read_at ? { ...message, read_at: now } : message);
    db.notifications = db.notifications.map((notification) => notification.user_id === actor.id && notification.dossier_id === dossierId && notification.kind === "message" && !notification.read_at ? { ...notification, read_at: now } : notification); writeDb(db);
  },
  async getNotifications() { const db = readDb(); const actor = currentFrom(db); return actor ? db.notifications.filter((item) => item.user_id === actor.id).sort((a, b) => b.created_at.localeCompare(a.created_at)) : []; },
  async markNotificationsRead() { const db = readDb(); const actor = currentFrom(db); if (!actor) return; const now = new Date().toISOString(); db.notifications = db.notifications.map((item) => item.user_id === actor.id && !item.read_at ? { ...item, read_at: now } : item); writeDb(db); },
  async unreadCount() { const db = readDb(); const actor = currentFrom(db); return actor ? db.notifications.filter((item) => item.user_id === actor.id && !item.read_at).length : 0; },
  async saveAttachment(dossierId: string, file: File, kind: LocalAttachment["kind"]) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
    if (!actor || !dossier) throw new Error("Dossier introuvable.");
    const isUser = actor.id === dossier.user_id && (kind === "passport" || kind === "supporting" || kind === "payment_proof");
    const isTreatingAdmin = (actor.id === dossier.assigned_admin_id || actor.role === "super_admin") && (actor.role === "admin" || actor.role === "super_admin") && kind !== "passport";
    if (!isUser && !isTreatingAdmin) throw new Error("Vous n’êtes pas autorisé à joindre un fichier à ce dossier.");
    if (file.size > 10 * 1024 * 1024) throw new Error("Le fichier dépasse la limite de 10 Mo.");
    const attachment: LocalAttachment = { id: id(), dossier_id: dossierId, owner_id: actor.id, name: file.name, type: file.type || "application/octet-stream", size: file.size, kind, created_at: new Date().toISOString() };
    await fileRequest<IDBValidKey>("readwrite", (store) => store.put({ ...attachment, blob: file }));
    if (kind === "deliverable") notify(db, dossier.user_id, dossier.id, "deliverable", `Un document traité est disponible : ${file.name}`);
    writeDb(db); return attachment;
  },
  async getAttachments(dossierId: string) {
    const db = readDb(); const actor = currentFrom(db); const dossier = db.dossiers.find((item) => item.id === dossierId);
    const canReviewUnassigned = actor?.role === "admin" && !dossier?.assigned_admin_id;
    if (!actor || !dossier || (actor.id !== dossier.user_id && actor.id !== dossier.assigned_admin_id && actor.role !== "super_admin" && !canReviewUnassigned)) throw new Error("Accès au dossier refusé.");
    return fileRequest<Array<LocalAttachment & { blob: Blob }>>("readonly", (store) => store.getAll()).then((all) => all.filter((item) => item.dossier_id === dossierId && !(actor.id === dossier.user_id && item.kind === "deliverable" && (dossier.payment_status !== "approved" || dossier.status !== "valide"))).map(({ blob: _blob, ...metadata }) => metadata));
  },
  async downloadAttachment(attachmentId: string) {
    const db = readDb(); const actor = currentFrom(db); const record = await fileRequest<(LocalAttachment & { blob: Blob }) | undefined>("readonly", (store) => store.get(attachmentId));
    if (!record) throw new Error("Fichier introuvable dans ce navigateur.");
    const dossier = db.dossiers.find((item) => item.id === record.dossier_id);
    const canReviewUnassigned = actor?.role === "admin" && !dossier?.assigned_admin_id;
    if (!actor || !dossier || (actor.id !== dossier.user_id && actor.id !== dossier.assigned_admin_id && actor.role !== "super_admin" && !canReviewUnassigned)) throw new Error("Téléchargement non autorisé.");
    if (actor.id === dossier.user_id && record.kind === "deliverable" && (dossier.payment_status !== "approved" || dossier.status !== "valide")) throw new Error("Le dossier traité sera accessible après confirmation du paiement et validation du traitement.");
    const url = URL.createObjectURL(record.blob); const link = document.createElement("a"); link.href = url; link.download = record.name; link.style.display = "none"; document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  },
  async getAccounts() {
    const db = readDb(); const actor = currentFrom(db);
    if (!actor || (actor.role !== "admin" && actor.role !== "super_admin")) return [];
    return db.accounts.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)).map(({ salt: _salt, password_hash: _hash, profile: _profile, ...account }) => ({ ...account, profile: null }));
  },
  async assignAdmin(accountId: string, enabled: boolean) {
    const db = readDb(); const actor = currentFrom(db); if (actor?.role !== "super_admin") throw new Error("Seul le super administrateur peut gérer les accès.");
    const target = db.accounts.find((account) => account.id === accountId); if (!target || target.role === "super_admin") throw new Error("Ce rôle ne peut pas être modifié.");
    target.role = enabled ? "admin" : "student"; writeDb(db);
  },
  async submitContact(input: Omit<LocalContactRequest, "id" | "handled" | "created_at">) {
    const db = readDb(); db.contact_requests.unshift({ ...input, id: id(), handled: false, created_at: new Date().toISOString() }); writeDb(db);
  },
  async getContactRequests() { const db = readDb(); const actor = currentFrom(db); return actor && actor.role !== "student" ? db.contact_requests.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)) : []; },
  async markContactHandled(requestId: string, handled: boolean) {
    const db = readDb(); const actor = currentFrom(db); if (!actor || (actor.role !== "admin" && actor.role !== "super_admin")) throw new Error("Accès administrateur requis.");
    const request = db.contact_requests.find((item) => item.id === requestId); if (!request) throw new Error("Demande introuvable."); request.handled = handled; writeDb(db);
  },
  async count(table: "dossiers" | "contact_requests" | "accounts") { const db = readDb(); return db[table].length; },
};
