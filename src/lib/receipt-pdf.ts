import { PDFDocument, StandardFonts } from 'pdf-lib';
import type { PackReceipt } from './finance';
export async function receiptPdf(receipt: PackReceipt) {
 const doc = await PDFDocument.create(); doc.setTitle(`Recu ${receipt.id} - Sunrise Ltd`);
 const page = doc.addPage([420, 680]); const regular = await doc.embedFont(StandardFonts.Helvetica); const bold = await doc.embedFont(StandardFonts.HelveticaBold);
 const clean = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]/g, ' ');
 function line(text: string, y: number, size = 11, strong = false) {
  const font = strong ? bold : regular; let current = ''; let row = y;
  for (const word of clean(text).split(' ')) { const next = current ? `${current} ${word}` : word; if (font.widthOfTextAtSize(next, size) > 344 && current) { page.drawText(current, { x: 38, y: row, size, font }); current = word; row -= size + 5; } else current = next; }
  page.drawText(current, { x: 38, y: row, size, font }); return row - size - 12;
 }
 let y = line('SUNRISE LTD', 628, 20, true); y = line("Recu de paiement - Pack d'accompagnement", y, 12);
 y = line('PAIEMENT CONFIRME', y - 18, 16, true); y = line(`Numero : ${receipt.id}`, y - 12);
 y = line(`Date : ${new Date(receipt.issued_at).toLocaleString('fr-FR')}`, y); y = line(`Beneficiaire : ${receipt.owner_name}`, y); y = line(`Email : ${receipt.owner_email}`, y);
 y = line(`Dossier : ${receipt.dossier_title}`, y); y = line(`ID dossier : ${receipt.dossier_id}`, y, 9); y = line(`Methode : ${receipt.method}`, y); y = line(`Reference : ${receipt.reference}`, y);
 y = line(`Pack ${receipt.pack_name} (quantite : 1)`, y - 15, 12, true); y = line(`TOTAL PAYE : ${(receipt.amount_cents / 100).toFixed(2)} USD`, y - 5, 16, true);
 line("Paiement verifie par l'equipe Sunrise Ltd.", Math.min(y - 18, 80), 10);
 return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' });
}
export function downloadReceipt(blob: Blob, receipt: PackReceipt) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${receipt.id}.pdf`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30_000); }
