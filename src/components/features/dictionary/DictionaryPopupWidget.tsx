/**
 * DictionaryPopupWidget - Quick Lookup Popup
 *
 * Phase 8: User Story 7 (US7) - Quick Lookup Popup Widget
 * Tasks: T117-T124
 *
 * Purpose: Global dictionary popup accessible from any page
 * Features:
 * - Keyboard shortcut (Ctrl/Cmd+Shift+D) - T115
 * - Modal overlay with search - T113, T116
 * - Focus trap and restoration - T117, T118
 * - Full-screen on mobile - T122
 * - Click-outside-to-close - T121
 * - Context menu integration - T119
 * - Scrollable results - T123
 * - ARIA labels - T124
 */

"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ExternalLinkIcon, SearchIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import {
  createFocusTrap,
  createFocusRestoration,
  getAriaAnnouncer,
} from "@/lib/accessibility/focus-management";
import { useQuery } from "@tanstack/react-query";
import { quickLookup } from "@/app/(app)/dictionary/lookup-actions";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { useDebounce } from "@/hooks/use-debounce";
import { plainText } from "@/lib/ai/rag/text";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useDictionaryFilters } from "@/hooks/use-dictionary-filters";
import { SearchMode } from "@/lib/dictionary/types";
import {
  DICTIONARY_LOOKUP_EVENT,
  type DictionaryLookupEventDetail,
} from "@/lib/dictionary/popup-event";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  SearchIcon as SearchFullIcon,
  TargetIcon,
  ZapIcon,
} from "lucide-react";

export function DictionaryPopupWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const popupRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const focusRestorationRef = useRef(createFocusRestoration());
  const router = useRouter();
  const isMobile = useMediaQuery("(max-width: 768px)");

  // T225: Get search mode from filters (synced with main page)
  const { filters, updateFilter } = useDictionaryFilters();
  const searchMode = filters.searchMode || SearchMode.FULLTEXT;

  // T225: Dynamic placeholder based on search mode
  const getPlaceholder = () => {
    switch (searchMode) {
      case SearchMode.KEY_EXACT:
        return "Type exact word...";
      case SearchMode.KEY_PREFIX:
        return "Type word prefix...";
      case SearchMode.FULLTEXT:
      default:
        return "Search dictionary...";
    }
  };

  // T115: Keyboard shortcut listener (Ctrl/Cmd+Shift+D)
  useKeyboardShortcut({
    shortcut: { key: "D", ctrl: true, meta: true, shift: true },
    onTrigger: () => {
      // Only enable on desktop (not mobile)
      if (!isMobile) {
        openPopup();
      }
    },
    enabled: true,
  });

  const language = useLanguageAtomValue();
  const typed = searchQuery.trim();
  const lookedUp = useDebounce(typed, 250);
  const lookupMode =
    searchMode === SearchMode.KEY_EXACT
      ? "exact"
      : searchMode === SearchMode.KEY_PREFIX
        ? "prefix"
        : "all";
  const {
    data: results = [],
    isFetching,
    error,
  } = useQuery({
    queryKey: ["dictionary-quick-lookup", lookedUp, lookupMode, language],
    queryFn: () => quickLookup(lookedUp, lookupMode, language),
    enabled: isOpen && lookedUp.length > 0,
    staleTime: QUERY_STALE_TIME_LONG,
    retry: 1,
  });
  // also while the typing has not settled: what is shown is for another word
  const isLoading = typed.length > 0 && (isFetching || lookedUp !== typed);

  // T118: Focus restoration - save focus when opening
  const openPopup = useCallback((prefilledText?: string) => {
    focusRestorationRef.current.save();
    setIsOpen(true);
    if (prefilledText) {
      setSearchQuery(prefilledText);
    }

    // T124: Announce to screen readers
    getAriaAnnouncer().announce("Dictionary popup opened");
  }, []);

  // Allow any page (e.g. Reader tap-to-define) to open the lookup popup with a word
  useEffect(() => {
    const handleLookupEvent = (event: Event) => {
      const detail = (event as CustomEvent<DictionaryLookupEventDetail>).detail;
      if (detail?.word) {
        openPopup(detail.word);
      }
    };
    window.addEventListener(DICTIONARY_LOOKUP_EVENT, handleLookupEvent);
    return () => {
      window.removeEventListener(DICTIONARY_LOOKUP_EVENT, handleLookupEvent);
    };
  }, [openPopup]);

  // T118: Focus restoration - restore focus when closing
  const closePopup = useCallback(() => {
    setIsOpen(false);
    setSearchQuery("");
    setSelectedText("");

    // T124: Announce to screen readers
    getAriaAnnouncer().announce("Dictionary popup closed");

    // Restore focus to trigger element
    setTimeout(() => {
      focusRestorationRef.current.restore();
    }, 100);
  }, []);

  // T117: Implement focus trap when popup is open
  useEffect(() => {
    if (!isOpen || !popupRef.current) return;

    const cleanup = createFocusTrap(popupRef.current);

    // T117: Handle Escape key to close
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePopup();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      cleanup();
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, closePopup]);

  // Focus search input when popup opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // T119: Context menu integration - "Look up in dictionary"
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const selection = window.getSelection();
      const selectedText = selection?.toString().trim();

      if (selectedText && selectedText.length > 0) {
        setSelectedText(selectedText);
      }
    };

    const handleContextMenuOpen = (e: Event) => {
      if (selectedText) {
        // Add custom context menu item (would need additional library for full implementation)
        // For now, we'll capture the selection and allow user to open popup manually
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("contextmenu", handleContextMenuOpen);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("contextmenu", handleContextMenuOpen);
    };
  }, [selectedText]);

  // T120: Open in full dictionary page
  const handleOpenInFullPage = () => {
    closePopup();
    router.push(`/dictionary?search=${encodeURIComponent(searchQuery)}`);
  };

  // T121: Click-outside-to-close is handled by Dialog component default behavior

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closePopup()}>
      <DialogContent
        ref={popupRef}
        className={`
          ${
            isMobile
              ? "w-full h-full max-w-full max-h-full rounded-none p-safe-area" // T122: Full-screen on mobile with safe-area
              : "max-w-[400px] max-h-[600px]" // Desktop: max 400px width
          }
          flex flex-col gap-4
        `}
        aria-label="Dictionary Quick Lookup" // T124: ARIA labels
        aria-describedby="popup-description"
      >
        {/* the dialog brings its own close button */}
        <DialogHeader>
          <DialogTitle id="popup-title">Quick Dictionary Lookup</DialogTitle>
        </DialogHeader>

        <p id="popup-description" className="sr-only">
          Search for dictionary entries. Press Escape to close.
        </p>

        {/* T225: Search Mode Selector - Responsive (dropdown mobile, segmented desktop) */}
        {isMobile ? (
          <Select
            value={searchMode}
            onValueChange={(value) =>
              updateFilter("searchMode", value as SearchMode)
            }
          >
            <SelectTrigger className="w-full" aria-label="Search mode">
              <SelectValue placeholder="Search mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SearchMode.FULLTEXT}>
                <div className="flex items-center gap-2">
                  <SearchFullIcon className="h-4 w-4" />
                  <span>Full-Text Search</span>
                </div>
              </SelectItem>
              <SelectItem value={SearchMode.KEY_EXACT}>
                <div className="flex items-center gap-2">
                  <TargetIcon className="h-4 w-4" />
                  <span>Exact Match</span>
                </div>
              </SelectItem>
              <SelectItem value={SearchMode.KEY_PREFIX}>
                <div className="flex items-center gap-2">
                  <ZapIcon className="h-4 w-4" />
                  <span>Prefix Match</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <ButtonGroup className="w-full">
            <Button
              variant={
                searchMode === SearchMode.FULLTEXT ? "default" : "outline"
              }
              size="sm"
              onClick={() => updateFilter("searchMode", SearchMode.FULLTEXT)}
              className="flex-1 gap-1.5"
              aria-label="Full-text search mode"
            >
              <SearchFullIcon className="h-3.5 w-3.5" />
              <span className="text-xs">Full-Text</span>
            </Button>
            <Button
              variant={
                searchMode === SearchMode.KEY_EXACT ? "default" : "outline"
              }
              size="sm"
              onClick={() => updateFilter("searchMode", SearchMode.KEY_EXACT)}
              className="flex-1 gap-1.5"
              aria-label="Exact match search mode"
            >
              <TargetIcon className="h-3.5 w-3.5" />
              <span className="text-xs">Exact</span>
            </Button>
            <Button
              variant={
                searchMode === SearchMode.KEY_PREFIX ? "default" : "outline"
              }
              size="sm"
              onClick={() => updateFilter("searchMode", SearchMode.KEY_PREFIX)}
              className="flex-1 gap-1.5"
              aria-label="Prefix match search mode"
            >
              <ZapIcon className="h-3.5 w-3.5" />
              <span className="text-xs">Prefix</span>
            </Button>
          </ButtonGroup>
        )}

        {/* T116: Search input within popup */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              type="text"
              placeholder={getPlaceholder()}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              aria-label="Dictionary search input" // T124
            />
          </div>
        </div>

        {/* T120: Open in full dictionary link */}
        {searchQuery && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenInFullPage}
            className="w-full shrink-0"
            aria-label="Open in full dictionary page" // T124
          >
            <ExternalLinkIcon className="mr-2 h-4 w-4" />
            Open in Full Dictionary
          </Button>
        )}

        {/* T123: Scrollable results area with proper overflow */}
        <div
          className={`
            overflow-y-auto overflow-x-hidden
            ${isMobile ? "flex-1" : "max-h-96"} // T123: vh-based height mobile, max-h-96 desktop
            -mx-4 px-4
            overscroll-contain // T123: momentum scrolling
          `}
          role="region"
          aria-label="Dictionary search results" // T124
          aria-live="polite" // T124: Announce result changes
        >
          {isLoading && (
            <div className="text-center py-8 text-muted-foreground">
              Searching...
            </div>
          )}

          {error && (
            <div className="text-center py-8 text-destructive">
              Error loading results. Please try again.
            </div>
          )}

          {!isLoading && !error && typed && results.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No results found for &quot;{searchQuery}&quot;
            </div>
          )}

          {!isLoading && !error && typed && results.length > 0 && (
            <div className="space-y-2">
              {results.map((result) => (
                <div
                  key={result.id}
                  className="p-3 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => {
                    router.push(`/dictionary/${result.id}`);
                    closePopup();
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">
                        {result.word}
                      </div>
                      {result.description && (
                        <div className="text-xs mt-1 line-clamp-3 text-muted-foreground">
                          {plainText(result.description)}
                        </div>
                      )}
                    </div>
                    {result.origin && (
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {result.origin}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Helper text */}
        <div className="text-xs text-muted-foreground text-center">
          {!isMobile && (
            <p>
              Press{" "}
              <kbd className="px-1 py-0.5 bg-muted rounded">Ctrl+Shift+D</kbd>{" "}
              to open this popup from anywhere
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DictionaryPopupWidget;
