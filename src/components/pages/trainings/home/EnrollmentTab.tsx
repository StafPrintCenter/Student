import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { EmptyState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ListSearchBar } from "@/components/site";
import { EnrollmentCard } from "./EnrollmentCard";
import { useStudentTrainingsList } from "@/stores/useTrainingsStore";
import {
  trainingEnrollmentStatusMap,
  trainingPaymentStatusMap,
  type TrainingEnrollmentStatus,
  type TrainingPaymentStatus,
} from "@/data/trainings";

export interface EnrollmentFilters {
  mineQuery: string;
  mineStatus?: TrainingEnrollmentStatus;
  minePaymentStatus?: TrainingPaymentStatus;
  mineSortBy: "default" | "alpha" | "enrolledAt" | "progress" | "status";
  mineSortDir: "asc" | "desc";
}

interface EnrollmentTabProps {
  filters: EnrollmentFilters;
  onChange: (filters: Partial<EnrollmentFilters>) => void;
}

export function EnrollmentTab({ filters, onChange }: EnrollmentTabProps) {
  const [queryInput, setQueryInput] = useState(filters.mineQuery);
  useEffect(() => setQueryInput(filters.mineQuery), [filters.mineQuery]);

  const { items, isLoading, isError, refetch } = useStudentTrainingsList({
    query: filters.mineQuery || undefined,
    status: filters.mineStatus,
    paymentStatus: filters.minePaymentStatus,
    sortBy: filters.mineSortBy,
    sortDir: filters.mineSortDir,
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ListSearchBar
          value={queryInput}
          placeholder="Rechercher une formation…"
          onChange={setQueryInput}
          onSearch={() => onChange({ mineQuery: queryInput.trim() })}
          className="sm:col-span-2"
        />
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={filters.mineStatus ?? "all"}
          onChange={(event) =>
            onChange({
              mineStatus:
                event.target.value === "all"
                  ? undefined
                  : (event.target.value as TrainingEnrollmentStatus),
            })
          }
          aria-label="Filtrer par statut d'inscription"
        >
          <option value="all">Tous les statuts</option>
          {Object.entries(trainingEnrollmentStatusMap).map(([status, config]) => (
            <option key={status} value={status}>
              {config.label}
            </option>
          ))}
        </select>
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={filters.minePaymentStatus ?? "all"}
          onChange={(event) =>
            onChange({
              minePaymentStatus:
                event.target.value === "all"
                  ? undefined
                  : (event.target.value as TrainingPaymentStatus),
            })
          }
          aria-label="Filtrer par statut de paiement"
        >
          <option value="all">Tous les paiements</option>
          {Object.entries(trainingPaymentStatusMap).map(([status, config]) => (
            <option key={status} value={status}>
              {config.label}
            </option>
          ))}
        </select>
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={`${filters.mineSortBy}:${filters.mineSortDir}`}
          onChange={(event) => {
            const [mineSortBy, mineSortDir] = event.target.value.split(":") as [
              EnrollmentFilters["mineSortBy"],
              EnrollmentFilters["mineSortDir"],
            ];
            onChange({ mineSortBy, mineSortDir });
          }}
          aria-label="Trier les inscriptions"
        >
          <option value="default:desc">Inscription la plus récente</option>
          <option value="default:asc">Inscription la plus ancienne</option>
          <option value="alpha:asc">Formation, A à Z</option>
          <option value="alpha:desc">Formation, Z à A</option>
          <option value="progress:desc">Progression décroissante</option>
          <option value="progress:asc">Progression croissante</option>
          <option value="status:asc">Statut, A à Z</option>
          <option value="status:desc">Statut, Z à A</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : isError ? (
        <div className="space-y-3">
          <p className="text-sm text-destructive">Impossible de charger vos inscriptions.</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Réessayer
          </Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Aucune formation trouvée"
          description="Modifiez vos filtres ou consultez le catalogue pour choisir une formation."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((e) => (
            <EnrollmentCard key={e.enrollmentId} enrollment={e} />
          ))}
        </div>
      )}
    </div>
  );
}
