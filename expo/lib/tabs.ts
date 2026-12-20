import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface TabDef {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
}

// La seule liste des onglets : le téléphone et l'aperçu la lisent tous les deux.
export const TABS: TabDef[] = [
  { name: "index", title: "Accueil", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "formations", title: "Formations", sf: { default: "graduationcap", selected: "graduationcap.fill" }, md: "school" },
  { name: "calendrier", title: "Calendrier", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today" },
  { name: "paiements", title: "Paiements", sf: { default: "creditcard", selected: "creditcard.fill" }, md: "credit_card" },
  { name: "profil", title: "Profil", sf: { default: "person", selected: "person.fill" }, md: "person" },
];
