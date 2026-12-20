import { zodResolver } from "@hookform/resolvers/zod";
import { Image } from "expo-image";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { z } from "zod";

import { Icon, PrimaryButton } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/lib/auth";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

const schema = z.object({
  email: z.string().trim().min(1, "Saisissez votre adresse e-mail.").email("Cette adresse e-mail n'est pas valide."),
  password: z.string().min(6, "Le mot de passe compte au moins 6 caractères."),
});
type Form = z.infer<typeof schema>;

export default function Login() {
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const auth = useAuth();
  const [mode, setMode] = useState<"login" | "activate">("login");
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [failed, setFailed] = useState(false);
  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  const activating = mode === "activate";

  const submit = handleSubmit(async ({ email, password }) => {
    setFailed(false);
    try {
      if (activating) await auth.activate(email.trim(), password);
      else await auth.login(email.trim(), password, remember);
    } catch {
      setFailed(true);
    }
  });

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      {dark ? null : (
        <Image
          source={require("../assets/pen.jpg")}
          style={{ position: "absolute", right: -70, top: insets.top - 30, width: 300, height: 300 }}
          contentFit="cover"
          accessibilityElementsHidden
        />
      )}
      <ScrollView
        {...keyboardScrollProps}
        contentContainerStyle={{ ...readable, paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
      >
        <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
          STAF <Text className="font-display text-[22px] leading-[28px] text-primary">Learn</Text>
        </Text>
        <Text className="font-body-medium text-[13px] leading-[18px] text-muted-foreground">STAF PRINT CENTER · Cotonou</Text>

        <View className="mt-hero gap-stack">
          <View className="h-[2px] w-[32px] bg-primary" />
          <Text className="font-display text-[44px] leading-[52px]">{activating ? "Bienvenue" : "Bon retour"}</Text>
          <Text className="pr-pause text-[17px] leading-[24px] text-muted-foreground">
            {activating
              ? "Choisissez un mot de passe pour activer votre compte apprenant."
              : "Connectez-vous pour reprendre votre apprentissage."}
          </Text>
        </View>

        <View className="mt-group gap-inset">
          <View className="gap-stack">
            <Text className="font-body-medium text-muted-foreground">Adresse e-mail</Text>
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <Input
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  accessibilityLabel="Adresse e-mail"
                  placeholder="vous@exemple.com"
                  placeholderTextColor={c.mutedForeground}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  className="min-h-[52px] border-hairline border-border font-body text-[17px]"
                />
              )}
            />
            {formState.errors.email ? <Text className="text-destructive">{formState.errors.email.message}</Text> : null}
          </View>

          <View className="gap-stack">
            <Text className="font-body-medium text-muted-foreground">
              {activating ? "Nouveau mot de passe" : "Mot de passe"}
            </Text>
            <View className="justify-center">
              <Controller
                control={control}
                name="password"
                render={({ field }) => (
                  <Input
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    accessibilityLabel="Mot de passe"
                    placeholder="6 caractères au moins"
                    placeholderTextColor={c.mutedForeground}
                    secureTextEntry={!show}
                    autoCapitalize="none"
                    autoComplete={activating ? "new-password" : "current-password"}
                    textContentType={activating ? "newPassword" : "password"}
                    onSubmitEditing={submit}
                    className="min-h-[52px] border-hairline border-border pr-[52px] font-body text-[17px]"
                  />
                )}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                onPress={() => setShow((v) => !v)}
                className="absolute right-[4px] h-[44px] w-[44px] items-center justify-center"
              >
                <Icon name={show ? "eye.slash" : "eye"} size={20} color={c.mutedForeground} />
              </Pressable>
            </View>
            {formState.errors.password ? <Text className="text-destructive">{formState.errors.password.message}</Text> : null}
          </View>

          {activating ? null : (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: remember }}
              onPress={() => setRemember((v) => !v)}
              className="min-h-[44px] flex-row items-center gap-item self-start"
            >
              <View
                className={
                  remember
                    ? "h-[24px] w-[24px] items-center justify-center rounded-[7px] bg-primary"
                    : "h-[24px] w-[24px] rounded-[7px] border border-border bg-card"
                }
              >
                {remember ? <Icon name="checkmark" size={16} color={c.primaryForeground} /> : null}
              </View>
              <Text className="text-[17px] leading-[22px]">Se souvenir de moi</Text>
            </Pressable>
          )}

          {failed ? (
            <Text className="text-destructive">
              La connexion n'a pas abouti. Vérifiez vos identifiants et votre réseau, puis réessayez.
            </Text>
          ) : null}

          <PrimaryButton
            label={activating ? "Activer mon compte" : "Se connecter"}
            onPress={submit}
            loading={formState.isSubmitting}
          />

          <View className="flex-row items-center gap-item">
            <View className="h-hairline flex-1 bg-border" />
            <Text className="text-muted-foreground">ou</Text>
            <View className="h-hairline flex-1 bg-border" />
          </View>

          <PrimaryButton
            variant="outline"
            label={activating ? "J'ai déjà un compte" : "Activer mon compte"}
            onPress={() => {
              setFailed(false);
              setMode(activating ? "login" : "activate");
            }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
