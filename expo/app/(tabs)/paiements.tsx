import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";

import { ErrorState, Icon, Pill, PrimaryButton, ProgressBar, Row, ScreenSkeleton, Surface, TabHeader, useTabPadding } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { paymentApi } from "@/lib/api";
import type { Payment, PaymentMethod } from "@/lib/api/types";
import { remainingToUnlock } from "@/lib/api/utils";
import { coverFor } from "@/lib/covers";
import { amount as groups, fcfa, shortDate } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { canPrint, printPdf, receiptHtml } from "@/lib/pdf";
import { q } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const methods = [
  { id: "mtn", label: "MTN Mobile Money", api: "mobile_money", icon: "phone" },
  { id: "moov", label: "Moov Money", api: "mobile_money", icon: "phone" },
  { id: "card", label: "Carte bancaire", api: "card", icon: "creditcard" },
] as const satisfies readonly { id: string; label: string; api: PaymentMethod; icon: "phone" | "creditcard" }[];

const methodNames: Record<PaymentMethod, string> = {
  mobile_money: "Mobile Money",
  card: "Carte bancaire",
  bank_transfer: "Virement",
  cash: "Espèces",
};

const digits = (s: string) => s.replace(/\D/g, "");

export default function Payments() {
  const pad = useTabPadding();
  const c = useThemeColors();
  const toast = useToast();
  const queryClient = useQueryClient();
  const summary = useQuery(q.paymentSummary);
  const history = useQuery(q.payments);
  const dashboard = useQuery(q.dashboard);

  const rows = summary.data?.rows ?? [];
  const owing = rows.filter((r) => r.enrollment.amount_due > 0);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);
  const row = owing.find((r) => r.enrollment.uuid === enrollmentId) ?? owing[0] ?? rows[0];
  const due = row?.enrollment.amount_due ?? 0;
  const paid = row?.enrollment.amount_paid ?? 0;
  const unlock = row ? remainingToUnlock(row.enrollment, row.training) : 0;

  const [amountText, setAmountText] = useState("");
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("mtn");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Le montant proposé : l'acompte tant que le contenu est verrouillé, sinon le solde.
  const rowId = row?.enrollment.uuid;
  useEffect(() => {
    if (rowId) setAmountText(String(unlock > 0 ? unlock : due));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowId, due]);
  const studentPhone = dashboard.data?.student.phone;
  useEffect(() => {
    if (studentPhone) setPhone((p) => p || studentPhone);
  }, [studentPhone]);

  const value = Number(digits(amountText) || 0);
  const chosen = methods.find((m) => m.id === method)!;
  const mobile = chosen.api === "mobile_money";

  const pay = useMutation({
    mutationFn: () => paymentApi.create({ enrollment_uuid: row!.enrollment.uuid, amount: value, method: chosen.api }),
    onSuccess: async (p) => {
      success();
      toast.show({ message: `Paiement de ${fcfa(p.amount)} enregistré`, symbol: "checkmark.circle.fill" });
      await queryClient.invalidateQueries();
    },
    onError: () => setError("Le paiement n'a pas abouti. Vérifiez votre réseau, puis réessayez."),
  });

  const submit = () => {
    if (!row) return;
    if (value <= 0) return setError("Saisissez un montant.");
    if (value > due) return setError(`Le montant dépasse le reste à payer (${fcfa(due)}).`);
    if (mobile && digits(phone).length < 8) return setError("Saisissez le numéro Mobile Money à débiter.");
    setError(null);
    pay.mutate();
  };

  const presets = [
    ...(unlock > 0 ? [{ label: "Acompte 25 %", value: unlock }] : []),
    ...(due > 1 ? [{ label: "Moitié", value: Math.round(due / 2) }] : []),
    { label: "Solde", value: due },
  ];
  const titleOf = (p: Payment) => rows.find((r) => r.training.uuid === p.training_uuid)?.training.title ?? "Formation";
  const receipt = async (p: Payment) => {
    if (!dashboard.data) return;
    try {
      await printPdf(receiptHtml(p, titleOf(p), dashboard.data.student));
    } catch {
      toast.show({ message: "Le reçu n'a pas pu être ouvert" });
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={history.data ?? []}
        keyExtractor={(p) => p.uuid}
        contentInsetAdjustmentBehavior="automatic"
        {...keyboardScrollProps}
        contentContainerStyle={{ ...readable, ...pad, paddingHorizontal: 20 }}
        ItemSeparatorComponent={() => <View className="h-hairline bg-border" />}
        ListHeaderComponent={
          <View className="gap-inset pb-stack">
            <TabHeader />
            <Text accessibilityRole="header" className="font-display text-[34px] leading-[42px]">
              Paiements
            </Text>
            {summary.isPending ? (
              <ScreenSkeleton />
            ) : summary.isError ? (
              <ErrorState message="Vos paiements n'ont pas pu être chargés." onRetry={summary.refetch} />
            ) : !row ? (
              <Text className="text-muted-foreground">Vos paiements apparaîtront ici après votre première inscription.</Text>
            ) : (
              <>
                {owing.length > 1 ? (
                  <View className="flex-row flex-wrap gap-stack">
                    {owing.map((r) => {
                      const selected = r.enrollment.uuid === row.enrollment.uuid;
                      return (
                        <Pressable
                          key={r.enrollment.uuid}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          onPress={() => setEnrollmentId(r.enrollment.uuid)}
                          className={cn(
                            "min-h-[44px] justify-center rounded-full px-inset active:opacity-80",
                            selected ? "bg-primary" : "border-hairline border-border bg-card",
                          )}
                        >
                          <Text className={cn("font-body-medium", selected ? "text-primary-foreground" : "text-foreground")}>{r.training.title}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}

                <Surface className="gap-item">
                  <View className="flex-row items-center gap-item">
                    <Image source={coverFor(row.training.uuid)} style={{ width: 48, height: 48, borderRadius: 12 }} contentFit="cover" />
                    <View className="flex-1">
                      <Text className="font-body-semibold text-[17px] leading-[22px]">{row.training.title}</Text>
                      <Text variant="caption">Formation certifiante · STAF Learn</Text>
                    </View>
                  </View>
                  <Row label="Total" value={fcfa(paid + due)} />
                  <Row label="Payé" value={fcfa(paid)} />
                  <Row label="Reste" value={fcfa(due)} strong />
                  <ProgressBar value={paid + due > 0 ? (paid / (paid + due)) * 100 : 0} />
                  {unlock > 0 ? (
                    <Text className="text-muted-foreground">
                      Encore {fcfa(unlock)} pour atteindre l'acompte de 25 % et ouvrir les leçons.
                    </Text>
                  ) : null}
                </Surface>

                {due > 0 ? (
                  <Surface className="gap-item">
                    <Text className="font-display text-[20px] leading-[26px]">Payer maintenant</Text>
                    <View className="flex-row items-center gap-stack rounded-control border-hairline border-border bg-background px-inset">
                      <Input
                        value={groups(value)}
                        onChangeText={(t) => setAmountText(digits(t))}
                        accessibilityLabel="Montant à payer en francs CFA"
                        keyboardType="number-pad"
                        className="min-h-[56px] flex-1 bg-transparent px-0 font-body-semibold text-[22px]"
                      />
                      <Text className="font-body-medium text-muted-foreground">FCFA</Text>
                    </View>
                    <View className="flex-row flex-wrap gap-stack">
                      {presets.map((p) => (
                        <Pressable
                          key={p.label}
                          accessibilityRole="button"
                          onPress={() => setAmountText(String(p.value))}
                          className={cn(
                            "min-h-[44px] justify-center rounded-full px-inset active:opacity-80",
                            value === p.value ? "bg-primary/15" : "bg-muted",
                          )}
                        >
                          <Text className={cn("font-body-medium", value === p.value && "text-primary")}>{p.label}</Text>
                        </Pressable>
                      ))}
                    </View>
                    <View className="gap-stack">
                      {methods.map((m) => {
                        const selected = m.id === method;
                        return (
                          <Pressable
                            key={m.id}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: selected }}
                            onPress={() => setMethod(m.id)}
                            className={cn(
                              "min-h-[52px] flex-row items-center gap-item rounded-control border px-inset active:opacity-80",
                              selected ? "border-primary bg-primary/10" : "border-border bg-background",
                            )}
                          >
                            <Icon name={m.icon} size={20} color={selected ? c.primary : c.mutedForeground} />
                            <Text className={cn("flex-1 font-body-medium text-[17px] leading-[22px]", selected && "text-primary")}>{m.label}</Text>
                            {selected ? <Icon name="checkmark.circle.fill" size={20} color={c.primary} /> : null}
                          </Pressable>
                        );
                      })}
                    </View>
                    {mobile ? (
                      <View className="gap-stack">
                        <Text className="font-body-medium text-muted-foreground">Numéro {chosen.label}</Text>
                        <Input
                          value={phone}
                          onChangeText={setPhone}
                          accessibilityLabel="Numéro Mobile Money"
                          placeholder="+229 01 00 00 00 00"
                          placeholderTextColor={c.mutedForeground}
                          keyboardType="phone-pad"
                          textContentType="telephoneNumber"
                          autoComplete="tel"
                          className="min-h-[52px] border-hairline border-border bg-background font-body text-[17px]"
                        />
                      </View>
                    ) : null}
                    {error ? <Text className="text-destructive">{error}</Text> : null}
                    <PrimaryButton label={`Payer ${fcfa(value)}`} onPress={submit} loading={pay.isPending} />
                  </Surface>
                ) : (
                  <Text className="text-muted-foreground">Tout est réglé pour cette formation.</Text>
                )}
              </>
            )}
            <Text className="mt-inset font-display text-[22px] leading-[28px]">Historique</Text>
            {history.isPending ? <ScreenSkeleton /> : null}
          </View>
        }
        ListEmptyComponent={
          history.isSuccess ? <Text className="text-muted-foreground">Vos paiements apparaîtront ici.</Text> : undefined
        }
        renderItem={({ item: p }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Paiement de ${fcfa(p.amount)} le ${shortDate(p.paid_at)}${canPrint ? ", ouvrir le reçu" : ""}`}
            disabled={!canPrint}
            onPress={() => receipt(p)}
            className="min-h-[64px] flex-row items-center gap-item py-item active:opacity-70"
          >
            <View className="flex-1 gap-inline">
              <Text className="font-body-semibold text-[17px] leading-[22px]">{fcfa(p.amount)}</Text>
              <Text variant="caption">
                {shortDate(p.paid_at)} · {methodNames[p.method]} · {p.reference}
              </Text>
            </View>
            <Pill label={p.status === "paid" ? "Validé" : "En attente"} tone={p.status === "paid" ? "success" : "warning"} />
            {canPrint ? <Icon name="doc.text" size={20} color={c.mutedForeground} /> : null}
          </Pressable>
        )}
      />
    </KeyboardAvoidingView>
  );
}
