import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ListSearchBar } from "@/components/site";
import { sessionModalityLabels, type SessionModality } from "@/data/sessions";

export interface SessionsFilters {
  query: string;
  modality: SessionModality | "";
  trainingId: string;
  upcomingOnly: boolean;
}

interface SessionsFiltersBarProps {
  filters: SessionsFilters;
  onChange: (next: SessionsFilters) => void;
  onSearch: (query: string) => void;
  trainings: { id: string; title: string }[];
}

const selectClass = "rounded-md border border-input bg-background px-3 py-2 text-sm";

export function SessionsFiltersBar({
  filters,
  onChange,
  onSearch,
  trainings,
}: SessionsFiltersBarProps) {
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  const set = <K extends keyof SessionsFilters>(key: K, value: SessionsFilters[K]) =>
    onChange({ ...filters, [key]: value });

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ListSearchBar
        value={queryInput}
        placeholder="Rechercher une session…"
        onChange={setQueryInput}
        onSearch={() => onSearch(queryInput.trim())}
        className="w-full sm:max-w-md"
      />

      <select
        className={selectClass}
        value={filters.trainingId}
        onChange={(e) => set("trainingId", e.target.value)}
        aria-label="Filtrer par formation"
      >
        <option value="">Toutes les formations</option>
        {trainings.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>

      <select
        className={selectClass}
        value={filters.modality}
        onChange={(e) => set("modality", e.target.value as SessionModality | "")}
        aria-label="Filtrer par modalité"
      >
        <option value="">Toutes les modalités</option>
        {(Object.keys(sessionModalityLabels) as SessionModality[]).map((m) => (
          <option key={m} value={m}>
            {sessionModalityLabels[m]}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <Switch
          id="sessions-upcoming-only"
          checked={filters.upcomingOnly}
          onCheckedChange={(v) => set("upcomingOnly", v)}
        />
        <Label htmlFor="sessions-upcoming-only" className="cursor-pointer text-sm">
          À venir uniquement
        </Label>
      </div>
    </div>
  );
}
