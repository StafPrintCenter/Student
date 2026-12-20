import type { Certificate, Payment, Student } from "./api/types";
import { fcfa, fullDate } from "./format";
import { Print, Sharing } from "./native";

export const canPrint = !!Print;
export const canShare = !!Print && !!Sharing;

const shell = (body: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:Georgia,serif;color:#1f1b16;padding:48px;background:#fffdf9}
h1{font-size:28px;margin:0 0 4px} .brand{color:#a35a14;letter-spacing:2px;font-size:12px;text-transform:uppercase}
table{width:100%;border-collapse:collapse;margin-top:32px} td{padding:10px 0;border-bottom:1px solid #e7dfd3;font-family:Helvetica,Arial,sans-serif;font-size:14px}
td:last-child{text-align:right;font-weight:600} .big{font-size:40px;margin:48px 0 8px;text-align:center} .center{text-align:center}
.frame{border:6px double #a35a14;padding:48px}
</style></head><body>${body}</body></html>`;

const methods: Record<Payment["method"], string> = {
  mobile_money: "Mobile Money",
  card: "Carte bancaire",
  bank_transfer: "Virement",
  cash: "Espèces",
};

export function receiptHtml(p: Payment, trainingTitle: string, student: Student) {
  return shell(`<div class="brand">STAF PRINT CENTER · Cotonou</div><h1>Reçu de paiement</h1>
<table>
<tr><td>Apprenant</td><td>${student.first_name} ${student.last_name}</td></tr>
<tr><td>Formation</td><td>${trainingTitle}</td></tr>
<tr><td>Référence</td><td>${p.reference}</td></tr>
<tr><td>Moyen de paiement</td><td>${methods[p.method]}</td></tr>
<tr><td>Date</td><td>${fullDate(p.paid_at)}</td></tr>
<tr><td>Montant</td><td>${fcfa(p.amount)}</td></tr>
</table>`);
}

export function certificateHtml(cert: Certificate, student: Student) {
  return shell(`<div class="frame"><div class="brand center">STAF PRINT CENTER</div>
<div class="big">Certificat de formation</div>
<p class="center">décerné à</p><h1 class="center">${student.first_name} ${student.last_name}</h1>
<p class="center">pour avoir suivi avec succès la formation</p><h1 class="center">${cert.training_title}</h1>
<p class="center" style="margin-top:48px">N° ${cert.number}${cert.issued_at ? ` · délivré le ${fullDate(cert.issued_at)}` : ""}</p></div>`);
}

/** Ouvre la fenêtre d'impression du système, d'où le PDF s'enregistre. */
export async function printPdf(html: string) {
  if (!Print) throw new Error("unavailable");
  await Print.printAsync({ html });
}

/** Crée le PDF sur le téléphone et ouvre la feuille de partage. */
export async function sharePdf(html: string, title: string) {
  if (!Print || !Sharing) throw new Error("unavailable");
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: title });
}
