import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ListSearchBar } from "@/components/site";
import { CatalogCard } from "./";
import {
  useStudentTrainingsList,
  useTrainingsCatalog,
  useSubscribeToTraining,
} from "@/stores/useTrainingsStore";
import type { APIPublicTrainingCatalogItem } from "@/data/trainings";

export interface CatalogFilters {
  query: string;
  category?: string;
  sortBy: "default" | "alpha" | "price" | "duration" | "level" | "enrollment";
  sortDir: "asc" | "desc";
  availableOnly: boolean;
  catalogPage: number;
}

interface CatalogTabProps {
  filters: CatalogFilters;
  onChange: (filters: Partial<CatalogFilters>) => void;
}

export function CatalogTab({ filters, onChange }: CatalogTabProps) {
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  const { items, meta, isLoading, isError } = useTrainingsCatalog({
    page: filters.catalogPage,
    perPage: 12,
    query: filters.query || undefined,
    category: filters.category,
    sortBy: filters.sortBy,
    sortDir: filters.sortDir,
    availableOnly: filters.availableOnly,
  });
  const { items: categoryItems } = useTrainingsCatalog({ perPage: 100 });
  const categories = useMemo(
    () =>
      Array.from(
        new Map(
          categoryItems.flatMap((training) =>
            training.themeSlug && training.theme
              ? [[training.themeSlug, training.theme] as const]
              : [],
          ),
        ),
      ),
    [categoryItems],
  );
  const { items: myEnrollments } = useStudentTrainingsList();
  const enrolledIds = useMemo(
    () => new Set(myEnrollments.map((e) => e.trainingId)),
    [myEnrollments],
  );

  const subscribeMutation = useSubscribeToTraining();

  const handleSubscribe = (t: APIPublicTrainingCatalogItem) => {
    subscribeMutation.mutate(t.id, {
      onSuccess: () => toast.success("Inscription enregistrée."),
      onError: (err) =>
        toast.error(err instanceof Error ? err.message : "Erreur lors de l'inscription"),
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ListSearchBar
          value={queryInput}
          placeholder="Rechercher une formation…"
          onChange={setQueryInput}
          onSearch={() => onChange({ query: queryInput.trim(), catalogPage: 1 })}
          className="sm:col-span-2"
        />
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={filters.category ?? "all"}
          onChange={(event) =>
            onChange({
              category: event.target.value === "all" ? undefined : event.target.value,
              catalogPage: 1,
            })
          }
          aria-label="Filtrer par catégorie"
        >
          <option value="all">Toutes les catégories</option>
          {categories.map(([slug, name]) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={`${filters.sortBy}:${filters.sortDir}`}
          onChange={(event) => {
            const [sortBy, sortDir] = event.target.value.split(":") as [
              CatalogFilters["sortBy"],
              CatalogFilters["sortDir"],
            ];
            onChange({ sortBy, sortDir, catalogPage: 1 });
          }}
          aria-label="Trier le catalogue"
        >
          <option value="default:asc">Ordre par défaut</option>
          <option value="alpha:asc">Titre, A à Z</option>
          <option value="alpha:desc">Titre, Z à A</option>
          <option value="price:asc">Prix croissant</option>
          <option value="price:desc">Prix décroissant</option>
          <option value="duration:asc">Durée croissante</option>
          <option value="duration:desc">Durée décroissante</option>
          <option value="level:asc">Niveau croissant</option>
          <option value="level:desc">Niveau décroissant</option>
          <option value="enrollment:asc">Statut d'inscription, A à Z</option>
          <option value="enrollment:desc">Statut d'inscription, Z à A</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.availableOnly}
            onChange={(event) => onChange({ availableOnly: event.target.checked, catalogPage: 1 })}
          />
          Places disponibles uniquement
        </label>
      </div>
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">Impossible de charger le catalogue.</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucune formation ne correspond à ces filtres.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <CatalogCard
              key={t.id}
              training={t}
              already={enrolledIds.has(t.id)}
              busy={subscribeMutation.isPending}
              submitting={subscribeMutation.isPending && subscribeMutation.variables === t.id}
              onSubscribe={() => handleSubscribe(t)}
            />
          ))}
        </div>
      )}
      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={filters.catalogPage <= 1}
            onClick={() => onChange({ catalogPage: filters.catalogPage - 1 })}
          >
            Précédent
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {meta.current_page} / {meta.last_page}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={filters.catalogPage >= meta.last_page}
            onClick={() => onChange({ catalogPage: filters.catalogPage + 1 })}
          >
            Suivant
          </Button>
        </div>
      )}
    </div>
  );
}
