import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatFCFA } from "@/lib/format";

interface LockedAccessAlertProps {
  minRatioPercent: number;
  paidProgressLimit: number;
  nextPaymentAmount: number;
  accessUnlocked: boolean;
}

export function LockedAccessAlert({
  minRatioPercent,
  paidProgressLimit,
  nextPaymentAmount,
  accessUnlocked,
}: LockedAccessAlertProps) {
  return (
    <Card className="border-warning/40 bg-warning/5">
      <CardContent className="flex items-start gap-4 p-4 text-sm text-warning-foreground">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
        <div className="space-y-1">
          <p className="font-semibold">Contenu débloqué progressivement</p>
          <p className="text-xs opacity-90">
            {accessUnlocked
              ? `Vos paiements autorisent l'accès jusqu'à ${paidProgressLimit}% du contenu.`
              : `Pour commencer, réglez l'acompte minimum requis (${minRatioPercent}% du total).`}
            {nextPaymentAmount > 0 &&
              ` La suite sera accessible après avoir terminé les leçons précédentes et réglé le prochain palier de ${formatFCFA(nextPaymentAmount)}.`}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
