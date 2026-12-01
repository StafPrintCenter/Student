import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Database, Search as SearchIcon } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useStudentGlobalSearch } from "@/stores/useGlobalSearchStore";
import { NAV_GROUPS, USER_DROPDOWN_ITEMS } from "./config";
import type { APIStudentGlobalSearchResult } from "@/data/globalSearch";

const PAGE_ITEMS = [
  ...NAV_GROUPS.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label }))),
  ...USER_DROPDOWN_ITEMS.map((item) => ({ ...item, group: "Compte" })),
];

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query.trim(), 300);
  const navigate = useNavigate();

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const search = useStudentGlobalSearch(debouncedQuery, open);

  const pageItems = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query.trim());
    if (!normalizedQuery) return PAGE_ITEMS;
    return PAGE_ITEMS.filter((item) =>
      normalizeSearchText(`${item.label} ${item.group} ${item.to}`).includes(normalizedQuery),
    );
  }, [query]);

  const dataGroups = useMemo(() => {
    const groups = new Map<string, APIStudentGlobalSearchResult[]>();
    for (const result of search.items) {
      const results = groups.get(result.label) ?? [];
      results.push(result);
      groups.set(result.label, results);
    }
    return [...groups.entries()];
  }, [search.items]);

  const openPage = (to: string) => {
    setOpen(false);
    navigate({ to: to as never });
  };

  const openResult = (result: APIStudentGlobalSearchResult) => {
    if (!result.href.startsWith("/") || result.href.startsWith("//")) return;
    setOpen(false);
    navigate({ to: result.href as never });
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-9 justify-start gap-2 px-3 text-muted-foreground"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir la recherche globale"
      >
        <SearchIcon className="size-4" />
        <span className="hidden sm:inline">Rechercher</span>
        <CommandShortcut className="ml-2 hidden sm:inline-flex">Ctrl K</CommandShortcut>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen} shouldFilter={false}>
        <CommandInput
          placeholder="Rechercher une page, une formation, une leçon…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {search.isFetching && debouncedQuery.length >= 2
              ? "Recherche dans les données…"
              : query.trim().length < 2
                ? "Saisissez au moins 2 caractères."
                : "Aucun résultat trouvé."}
          </CommandEmpty>

          {pageItems.length > 0 && (
            <CommandGroup heading="Pages">
              {pageItems.map((item) => (
                <CommandItem
                  key={`${item.group}-${item.to}`}
                  value={`${item.label} ${item.group} ${item.to}`}
                  className="cursor-pointer"
                  onSelect={() => openPage(item.to)}
                >
                  <item.icon className="size-4" />
                  <span>{item.label}</span>
                  <CommandShortcut>{item.group}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {search.isFetching &&
            debouncedQuery.length >= 2 &&
            (pageItems.length > 0 || dataGroups.length > 0) && (
              <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                Recherche dans les données…
              </div>
            )}

          {search.isError && (
            <div className="px-3 py-4 text-center text-sm text-destructive" role="alert">
              {search.error instanceof Error
                ? search.error.message
                : "La recherche dans les données a échoué."}
            </div>
          )}

          {dataGroups.map(([label, results]) => (
            <CommandGroup key={label} heading={label}>
              {results.map((result) => (
                <CommandItem
                  key={`${result.type}-${result.id}`}
                  value={`${result.title} ${result.description} ${result.label}`}
                  className="cursor-pointer"
                  onSelect={() => openResult(result)}
                >
                  <Database className="size-4" />
                  <span className="min-w-0 flex-1 truncate">{result.title}</span>
                  {result.description && (
                    <span className="max-w-[45%] truncate text-xs text-muted-foreground">
                      {result.description}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
