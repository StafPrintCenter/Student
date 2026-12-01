import { useQuery } from "@tanstack/react-query";
import { studentFetch } from "@/lib/api/resolve-url";
import { parseApiError } from "@/lib/api/error";
import type { APIStudentGlobalSearchResult } from "@/data/globalSearch";

export async function fetchStudentGlobalSearch(
  query: string,
): Promise<APIStudentGlobalSearchResult[]> {
  const params = new URLSearchParams({ query });
  const response = await studentFetch(`/api/student/search?${params.toString()}`);
  if (!response.ok) {
    throw await parseApiError(response, "Impossible d'effectuer la recherche globale.");
  }
  const payload: { data: APIStudentGlobalSearchResult[] } = await response.json();
  return payload.data;
}

export function useStudentGlobalSearch(term: string, enabled = true) {
  const normalizedTerm = term.trim();
  const query = useQuery({
    queryKey: ["student-global-search", normalizedTerm],
    queryFn: () => fetchStudentGlobalSearch(normalizedTerm),
    enabled: enabled && normalizedTerm.length >= 2,
    staleTime: 30_000,
  });

  return {
    items: query.data ?? [],
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
  };
}
