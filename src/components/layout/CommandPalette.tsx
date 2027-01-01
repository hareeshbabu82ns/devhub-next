"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BookA,
  BookOpen,
  FolderOpen,
  Home,
  Library,
  Loader2,
  Orbit,
  Search,
  Settings,
  Sparkles,
  Telescope,
  User,
} from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguageAtomValue } from "@/hooks/use-config";
import {
  EMPTY_GLOBAL_SEARCH_RESULTS,
  type GlobalSearchResults,
} from "@/lib/global-search-types";

const EMPTY_RESULTS: GlobalSearchResults = EMPTY_GLOBAL_SEARCH_RESULTS;

const NAV_COMMANDS = [
  { label: "Dashboard", href: "/dashboard", icon: Home, keywords: "home today panchangam" },
  { label: "Library", href: "/entities", icon: Library, keywords: "books texts stotrams chapters" },
  { label: "Gods", href: "/entities?type=GOD&offset=0", icon: BookOpen, keywords: "deities devata" },
  { label: "Authors", href: "/entities?type=AUTHOR&offset=0", icon: User, keywords: "poets rishis sages" },
  { label: "Ask AI", href: "/ask", icon: Sparkles, keywords: "chat assistant rag question" },
  { label: "Universe", href: "/universe", icon: Orbit, keywords: "graph 3d network knowledge" },
  { label: "Canon", href: "/universe/canon", icon: Telescope, keywords: "visvarupa packs texts" },
  { label: "Dictionary", href: "/dictionary", icon: BookA, keywords: "lexicon word meaning sanskrit" },
  { label: "Assets", href: "/assets", icon: FolderOpen, keywords: "images audio files uploads" },
  { label: "Scraper", href: "/scraper", icon: Search, keywords: "import sahitya sacred texts" },
  { label: "Settings · AI", href: "/settings/ai", icon: Sparkles, keywords: "providers models api key" },
  { label: "Settings · General", href: "/settings/general", icon: Settings, keywords: "theme paper board accent language" },
  { label: "Settings · Profile", href: "/settings/profile", icon: User, keywords: "account name email" },
];

/** The item a fresh set of results starts on */
const firstResult = ({ entities, dictionary, concepts }: GlobalSearchResults) =>
  entities[0]
    ? `entity-${entities[0].id}`
    : dictionary[0]
      ? `dict-${dictionary[0].id}`
      : concepts[0]
        ? `concept-${concepts[0].key}`
        : null;

export function CommandPalette() {
  const router = useRouter();
  const language = useLanguageAtomValue();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<GlobalSearchResults>(EMPTY_RESULTS);
  const [selected, setSelected] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  const cancelInFlight = React.useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen) {
        cancelInFlight();
        setQuery("");
        setResults(EMPTY_RESULTS);
        setLoading(false);
        setError(null);
      }
    },
    [cancelInFlight],
  );

  const handleQueryChange = React.useCallback(
    (nextQuery: string) => {
      setQuery(nextQuery);
      setError(null);
      if (nextQuery.trim().length < 2) {
        cancelInFlight();
        setResults(EMPTY_RESULTS);
        setLoading(false);
      }
    },
    [cancelInFlight],
  );

  // Global ⌘K / Ctrl+K listener
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        handleOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, handleOpenChange]);

  // Debounced, abortable HTTP search across Library, Dictionary, and Universe
  React.useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) return;

    const timer = window.setTimeout(() => {
      cancelInFlight();
      const controller = new AbortController();
      abortRef.current = controller;
      const timeout = window.setTimeout(() => controller.abort(), 6000);

      setLoading(true);
      setError(null);

      const url = `/api/search?q=${encodeURIComponent(trimmed)}&lang=${encodeURIComponent(language)}`;
      fetch(url, { signal: controller.signal, cache: "no-store" })
        .then(async (res) => {
          if (!res.ok) {
            throw new Error(`Search failed (${res.status})`);
          }
          return (await res.json()) as GlobalSearchResults;
        })
        .then((data) => {
          if (abortRef.current === controller) {
            setResults(data);
            // results load in above what was highlighted until now; Enter
            // should open the best of them, not "Ask AI" further down
            const first = firstResult(data);
            if (first) setSelected(first);
          }
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") {
            if (abortRef.current === controller) {
              setError("Search timed out. Try a more specific term.");
            }
            return;
          }
          if (abortRef.current === controller) {
            setResults(EMPTY_RESULTS);
            setError("Could not reach search right now.");
          }
        })
        .finally(() => {
          window.clearTimeout(timeout);
          if (abortRef.current === controller) {
            abortRef.current = null;
            setLoading(false);
          }
        });
    }, 180);

    return () => {
      window.clearTimeout(timer);
      cancelInFlight();
    };
  }, [open, query, language, cancelInFlight]);

  const navigate = React.useCallback(
    (href: string) => {
      handleOpenChange(false);
      router.push(href);
    },
    [handleOpenChange, router],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const matchingNav = React.useMemo(() => {
    if (!normalizedQuery) return NAV_COMMANDS;
    return NAV_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(normalizedQuery) ||
        item.keywords.includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const hasServerResults =
    results.entities.length > 0 ||
    results.dictionary.length > 0 ||
    results.concepts.length > 0;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Search library, dictionary, and universe"
        title="Search (⌘K)"
        className="h-9 shrink-0 gap-2 border-border/60 bg-muted/40 px-2.5 text-muted-foreground hover:text-foreground lg:w-48 lg:justify-between"
      >
        <span className="flex items-center gap-2">
          <Search className="size-4" />
          <span className="hidden text-xs lg:inline">Search…</span>
        </span>
        <kbd className="pointer-events-none hidden rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground lg:inline-block">
          ⌘K
        </kbd>
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="overflow-hidden p-0 sm:max-w-xl">
          <DialogTitle className="sr-only">Global Search</DialogTitle>
          <DialogDescription className="sr-only">
            Search library texts, dictionary words, Universe concepts, or jump to a page.
          </DialogDescription>
          <Command
            shouldFilter={false}
            value={selected}
            onValueChange={setSelected}
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-4 [&_[cmdk-input-wrapper]_svg]:w-4 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-2.5 [&_[cmdk-item]_svg]:h-4 [&_[cmdk-item]_svg]:w-4"
          >
            <CommandInput
              placeholder="Search books, deities, dictionary words, concepts, or pages…"
              value={query}
              onValueChange={handleQueryChange}
            />
            <CommandList className="max-h-[min(65vh,460px)]">
              {loading && (
                <div className="flex items-center gap-2 px-4 py-3 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" />
                  Searching…
                </div>
              )}

              {!loading && error && (
                <div className="px-4 py-3 text-xs text-destructive">
                  {error}
                </div>
              )}

              {!loading &&
                !error &&
                normalizedQuery.length >= 2 &&
                !hasServerResults &&
                matchingNav.length === 0 && (
                  <CommandEmpty>No matches found for &ldquo;{query.trim()}&rdquo;.</CommandEmpty>
                )}

              {results.entities.length > 0 && (
                <CommandGroup heading="Library">
                  {results.entities.map((entity) => (
                    <CommandItem
                      key={`entity-${entity.id}`}
                      value={`entity-${entity.id}`}
                      onSelect={() => navigate(entity.href)}
                      className="gap-3"
                    >
                      <Library className="shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{entity.title}</div>
                        {entity.subtitle && (
                          <div className="truncate text-xs text-muted-foreground">
                            {entity.subtitle}
                          </div>
                        )}
                      </div>
                      <CommandShortcut className="tracking-normal">
                        {entity.typeLabel}
                      </CommandShortcut>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {results.dictionary.length > 0 && (
                <CommandGroup heading="Dictionary">
                  {results.dictionary.map((entry) => (
                    <CommandItem
                      key={`dict-${entry.id}`}
                      value={`dict-${entry.id}`}
                      onSelect={() => navigate(entry.href)}
                      className="gap-3"
                    >
                      <BookA className="shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{entry.word}</div>
                        {entry.description && (
                          <div className="truncate text-xs text-muted-foreground">
                            {entry.description}
                          </div>
                        )}
                      </div>
                      <CommandShortcut className="uppercase tracking-normal">
                        {entry.origin}
                      </CommandShortcut>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {results.concepts.length > 0 && (
                <CommandGroup heading="Universe">
                  {results.concepts.map((concept) => (
                    <CommandItem
                      key={`concept-${concept.key}`}
                      value={`concept-${concept.key}`}
                      onSelect={() => navigate(concept.href)}
                      className="gap-3"
                    >
                      <Orbit className="shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2 truncate font-medium">
                          <span className="truncate">{concept.label}</span>
                          {concept.original && (
                            <span className="font-deva text-xs text-muted-foreground">
                              {concept.original}
                            </span>
                          )}
                        </div>
                        {concept.en && (
                          <div className="truncate text-xs text-muted-foreground">
                            {concept.en}
                          </div>
                        )}
                      </div>
                      <CommandShortcut className="capitalize tracking-normal">
                        {concept.kind}
                      </CommandShortcut>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {hasServerResults && matchingNav.length > 0 && <CommandSeparator />}

              {matchingNav.length > 0 && (
                <CommandGroup heading="Navigate">
                  {matchingNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <CommandItem
                        key={item.href}
                        value={`nav-${item.href}`}
                        onSelect={() => navigate(item.href)}
                        className="gap-3"
                      >
                        <Icon className="shrink-0 text-muted-foreground" />
                        <span>{item.label}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              )}

              {normalizedQuery.length >= 2 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="More">
                    <CommandItem
                      value="ask-ai-search"
                      onSelect={() =>
                        navigate(`/ask?q=${encodeURIComponent(query.trim())}`)
                      }
                      className="gap-3"
                    >
                      <Sparkles className="shrink-0 text-primary" />
                      <span className="truncate">
                        Ask AI about &ldquo;{query.trim()}&rdquo;
                      </span>
                    </CommandItem>
                    <CommandItem
                      value="dict-full-search"
                      onSelect={() =>
                        navigate(
                          `/dictionary?search=${encodeURIComponent(query.trim())}`,
                        )
                      }
                      className="gap-3"
                    >
                      <BookA className="shrink-0 text-muted-foreground" />
                      <span className="truncate">
                        Search all dictionaries for &ldquo;{query.trim()}&rdquo;
                      </span>
                    </CommandItem>
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
