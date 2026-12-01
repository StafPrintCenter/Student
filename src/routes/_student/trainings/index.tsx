import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PageHeader } from "@/components/site";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EnrollmentTab, CatalogTab } from "@/components/pages/trainings/home";
import { SITE } from "@/data/site";

const PAGE_TITLE = `${SITE.tool} - Mes formations et le catalogue | ${SITE.name}`;
const PAGE_DESC = `Suivez vos formations en cours et découvrez les nouvelles formations disponibles chez ${SITE.name}.`;
const trainingSorts = ["default", "alpha", "price", "duration", "level", "enrollment"] as const;
const enrollmentSorts = ["default", "alpha", "enrolledAt", "progress", "status"] as const;

export const Route = createFileRoute("/_student/trainings/")({
  validateSearch: z.object({
    tab: z.enum(["mine", "catalog"]).optional(),
    mineQuery: z.string().optional(),
    mineStatus: z
      .enum(["confirmed", "in_progress", "completed", "waiting_list", "cancelled", "expired"])
      .optional(),
    minePaymentStatus: z.enum(["unpaid", "partial", "paid"]).optional(),
    mineSortBy: z.enum(enrollmentSorts).optional(),
    mineSortDir: z.enum(["asc", "desc"]).optional(),
    query: z.string().optional(),
    category: z.string().optional(),
    sortBy: z.enum(trainingSorts).optional(),
    sortDir: z.enum(["asc", "desc"]).optional(),
    availableOnly: z.boolean().optional(),
    catalogPage: z.number().int().positive().optional(),
  }),
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESC },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TrainingsPage,
});

function TrainingsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const updateSearch = (next: object) => {
    void navigate({ search: (previous) => ({ ...previous, ...next }) });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Formations"
        title="Mes formations"
        description="Suivez vos inscriptions actives et découvrez de nouvelles formations."
      />
      <Tabs
        value={search.tab ?? "mine"}
        onValueChange={(value) => {
          if (value !== "mine" && value !== "catalog") return;
          void navigate({
            search: (previous) => ({ ...previous, tab: value === "mine" ? undefined : value }),
          });
        }}
      >
        <TabsList>
          <TabsTrigger value="mine">Mes inscriptions</TabsTrigger>
          <TabsTrigger value="catalog">Catalogue</TabsTrigger>
        </TabsList>
        <TabsContent value="mine" className="mt-6">
          <EnrollmentTab
            filters={{
              mineQuery: search.mineQuery ?? "",
              mineStatus: search.mineStatus,
              minePaymentStatus: search.minePaymentStatus,
              mineSortBy: search.mineSortBy ?? "default",
              mineSortDir: search.mineSortDir ?? "desc",
            }}
            onChange={updateSearch}
          />
        </TabsContent>
        <TabsContent value="catalog" className="mt-6">
          <CatalogTab
            filters={{
              query: search.query ?? "",
              category: search.category,
              sortBy: search.sortBy ?? "default",
              sortDir: search.sortDir ?? "asc",
              availableOnly: search.availableOnly ?? false,
              catalogPage: search.catalogPage ?? 1,
            }}
            onChange={updateSearch}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
