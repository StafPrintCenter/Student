// Rappels de session, d'échéance et de paiement : la liste est recalculée depuis les données, le système suit.
import { useQuery } from "@tanstack/react-query";

import { useNotificationPermission, defineNotifications, type Planned } from "./os/notifications";
import { clock, fcfa } from "./format";
import { q } from "./queries";

export const reminders = defineNotifications({
  session: { label: "Rappels de session" },
  deadline: { label: "Échéances de devoirs et d'examens" },
  payment: { label: "Rappels de paiement", hiddenPreview: "Rappel de paiement" },
});

type Kind = "session" | "deadline" | "payment";
const HOUR = 3600_000;

export function Reminders() {
  const { allowed } = useNotificationPermission();
  const calendar = useQuery(q.calendar);
  const summary = useQuery(q.paymentSummary);

  const list: Planned<Kind>[] = [];
  if (allowed) {
    for (const e of calendar.data ?? []) {
      const start = new Date(e.start);
      const deadline = e.kind === "assignment" || e.kind === "exam";
      list.push({
        id: `event-${e.uuid}`,
        kind: deadline ? "deadline" : "session",
        title: deadline ? `À rendre demain : ${e.title}` : `${e.title} à ${clock(start)}`,
        body: e.location,
        at: new Date(start.getTime() - (deadline ? 24 : 1) * HOUR),
      });
    }
    for (const row of summary.data?.rows ?? []) {
      if (row.enrollment.amount_due <= 0) continue;
      list.push({
        id: `payment-${row.enrollment.uuid}`,
        kind: "payment",
        title: `Solde de ${fcfa(row.enrollment.amount_due)} à régler`,
        body: row.training.title,
        at: new Date(new Date(row.due_date).getTime() - 72 * HOUR),
      });
    }
  }
  reminders.useSchedule(list);
  return null;
}
