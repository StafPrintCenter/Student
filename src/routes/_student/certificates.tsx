import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { Award } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, FilePreviewModal, ListSearchBar } from "@/components/site";
import { EmptyState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { CertificateCard, VerifyCertificateDialog } from "@/components/pages/certificates";
import { resolveStorageUrl } from "@/lib/api/file";
import { useStudentTrainingsList } from "@/stores/useTrainingsStore";
import { useDownloadCertificate, useEnrollmentCertificates } from "@/stores/useCertificatesStore";
import type { CertificateEligibilityStatus } from "@/data/certificates";
import { SITE } from "@/data/site";

export const Route = createFileRoute("/_student/certificates")({
  validateSearch: z.object({
    certificateId: z.string().optional(),
    query: z.string().optional(),
    certificateStatus: z.enum(["eligible", "issued", "downloaded", "revoked"]).optional(),
    sortBy: z.enum(["alpha", "issuedAt", "status"]).optional(),
    sortDir: z.enum(["asc", "desc"]).optional(),
  }),
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Mes certificats de formation | ${SITE.name}` },
      {
        name: "description",
        content: `Consultez, téléchargez et faites vérifier les certificats obtenus à l'issue de vos formations chez ${SITE.name}.`,
      },
    ],
  }),
  component: CertificatesPage,
});

function CertificatesPage() {
  const navigate = useNavigate({ from: Route.fullPath });
  const search = Route.useSearch();
  const { certificateId } = search;
  const query = search.query ?? "";
  const [queryInput, setQueryInput] = useState(query);
  useEffect(() => setQueryInput(query), [query]);
  const { items: enrollments, isLoading: enrollmentsLoading } = useStudentTrainingsList();
  const enrollmentIds = useMemo(() => enrollments.map((e) => e.enrollmentId), [enrollments]);
  const { certificates, isLoading: certificatesLoading } = useEnrollmentCertificates(enrollmentIds);

  const [verifyNumber, setVerifyNumber] = useState<string | null>(null);
  const downloadMutation = useDownloadCertificate();

  if (enrollmentsLoading || certificatesLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Formations"
          title="Mes certificats"
          description="Vos certificats de formation."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      </div>
    );
  }

  // Les formations non éligibles n'ont pas de certificat à afficher
  const entries = enrollments.flatMap((enrollment) => {
    const data = certificates[enrollment.enrollmentId];
    return data && data.certificateStatus !== "not_eligible" ? [{ enrollment, data }] : [];
  });
  const filteredEntries = entries
    .filter(({ enrollment, data }) => {
      if (search.certificateStatus && data.certificateStatus !== search.certificateStatus)
        return false;
      const term = query.trim().toLocaleLowerCase("fr");
      if (!term) return true;
      return (
        enrollment.trainingTitle.toLocaleLowerCase("fr").includes(term) ||
        data.certificate?.number.toLocaleLowerCase("fr").includes(term)
      );
    })
    .sort((a, b) => {
      const direction = search.sortDir === "asc" ? 1 : -1;
      if (search.sortBy === "alpha") {
        return (
          direction * a.enrollment.trainingTitle.localeCompare(b.enrollment.trainingTitle, "fr")
        );
      }
      if (search.sortBy === "status") {
        return direction * a.data.certificateStatus.localeCompare(b.data.certificateStatus);
      }
      const aDate = a.data.certificate?.issuedAt ?? a.enrollment.enrolledAt;
      const bDate = b.data.certificate?.issuedAt ?? b.enrollment.enrolledAt;
      return direction * (new Date(aDate).getTime() - new Date(bDate).getTime());
    });
  const notEligibleCount = enrollments.length - entries.length;
  const previewEntry = entries.find(
    ({ data }) =>
      data.certificate?.id === certificateId &&
      (data.certificateStatus === "issued" || data.certificateStatus === "downloaded"),
  );
  const preview = previewEntry?.data.certificate;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Formations"
        title="Mes certificats"
        description="Consultez, téléchargez et faites vérifier les certificats de vos formations."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(12rem,1fr)_minmax(14rem,1fr)]">
        <ListSearchBar
          value={queryInput}
          placeholder="Nom de formation ou numéro de certificat…"
          onChange={setQueryInput}
          onSearch={() =>
            void navigate({
              search: (previous) => ({ ...previous, query: queryInput.trim() || undefined }),
            })
          }
        />
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={search.certificateStatus ?? "all"}
          onChange={(event) =>
            void navigate({
              search: (previous) => ({
                ...previous,
                certificateStatus:
                  event.target.value === "all"
                    ? undefined
                    : (event.target.value as Exclude<CertificateEligibilityStatus, "not_eligible">),
              }),
            })
          }
          aria-label="Filtrer par statut de certificat"
        >
          <option value="all">Tous les statuts</option>
          <option value="eligible">Éligible</option>
          <option value="issued">Délivré</option>
          <option value="downloaded">Téléchargé</option>
          <option value="revoked">Révoqué</option>
        </select>
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={`${search.sortBy ?? "issuedAt"}:${search.sortDir ?? "desc"}`}
          onChange={(event) => {
            const [sortBy, sortDir] = event.target.value.split(":") as [
              "alpha" | "issuedAt" | "status",
              "asc" | "desc",
            ];
            void navigate({ search: (previous) => ({ ...previous, sortBy, sortDir }) });
          }}
          aria-label="Trier les certificats"
        >
          <option value="issuedAt:desc">Date, plus récente</option>
          <option value="issuedAt:asc">Date, plus ancienne</option>
          <option value="alpha:asc">Formation, A à Z</option>
          <option value="alpha:desc">Formation, Z à A</option>
          <option value="status:asc">Statut, A à Z</option>
          <option value="status:desc">Statut, Z à A</option>
        </select>
      </div>

      {filteredEntries.length === 0 ? (
        <EmptyState
          icon={Award}
          title={
            entries.length === 0 ? "Aucun certificat pour le moment" : "Aucun certificat trouvé"
          }
          description={
            entries.length === 0
              ? "Vos certificats apparaîtront ici dès que vous serez éligible à l'issue d'une formation."
              : "Modifiez vos filtres ou votre recherche."
          }
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {filteredEntries.map(({ enrollment, data }) => (
              <CertificateCard
                key={enrollment.enrollmentId}
                enrollment={enrollment}
                data={data}
                onView={() => {
                  const certificate = data.certificate;
                  if (certificate) {
                    void navigate({
                      search: (prev) => ({ ...prev, certificateId: certificate.id }),
                    });
                  }
                }}
                onVerify={() => data.certificate && setVerifyNumber(data.certificate.number)}
              />
            ))}
          </div>
          {notEligibleCount > 0 && (
            <p className="text-xs text-muted-foreground">
              {notEligibleCount} formation{notEligibleCount > 1 ? "s" : ""} pas encore éligible
              {notEligibleCount > 1 ? "s" : ""} au certificat.
            </p>
          )}
        </>
      )}

      <FilePreviewModal
        url={resolveStorageUrl(preview?.downloadUrl)}
        title={preview ? `Certificat ${preview.number}` : ""}
        onClose={() =>
          void navigate({
            search: (prev) => ({ ...prev, certificateId: undefined }),
            replace: true,
          })
        }
        onDownload={() => {
          if (!preview) return;
          downloadMutation.mutate(preview.id, {
            onError: (err) =>
              toast.error(err instanceof Error ? err.message : "Erreur lors du téléchargement"),
          });
        }}
      />

      {verifyNumber && (
        <VerifyCertificateDialog number={verifyNumber} onClose={() => setVerifyNumber(null)} />
      )}
    </div>
  );
}
