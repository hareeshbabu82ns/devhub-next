"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle, Clock } from "lucide-react";
import { ScraperRamayanam } from "./scraper-ramayanam";
import { ScraperMahabharatam } from "./scraper-mahabharatam";
import { ScraperGeneric } from "./scraper-generic";
import { GenericSampleScraper } from "./scraper-generic-sample";
import { ScraperSthotranidhi } from "./scraper-sthotra-nidhi";
import { ScraperSanskritSahitya } from "./scraper-sanskrit-sahitya";
import { ScraperSacredTexts } from "./scraper-sacred-texts";
import { ScraperVisvarupa } from "./scraper-visvarupa";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import { DictionaryManager } from "@/components/features/dictionary/dictionary-manager";

// Define the navigation items
const navItems = [
  {
    id: "sacred-texts",
    label: "Sacred Texts: books & chapters",
    group: "Sacred Texts",
    status: "available",
  },
  {
    id: "ramayanam",
    label: "Ramayanam (legacy)",
    group: "Sacred Texts",
    status: "available",
  },
  {
    id: "mahabharatam",
    label: "Mahabharatam (legacy)",
    group: "Sacred Texts",
    status: "available",
  },
  {
    id: "bhagavatam",
    label: "Bhagavatam",
    group: "Sacred Texts",
    status: "coming-soon",
  },
  { id: "vedas", label: "Vedas", group: "Sacred Texts", status: "coming-soon" },
  {
    id: "upanishads",
    label: "Upanishads",
    group: "Sacred Texts",
    status: "coming-soon",
  },
  {
    id: "sthotranidhi",
    label: "Sthotranidhi",
    group: "Others",
    status: "available",
  },
  {
    id: "sanskrit-sahitya",
    label: "Sanskrit Sahitya: capture & build",
    group: "Others",
    status: "available",
  },
  {
    id: "visvarupa",
    label: "Viśvarūpa packs: select & import",
    group: "Others",
    status: "available",
  },
  {
    id: "dictionaryUploadsSqlite",
    label: "Dictionaries: import & export",
    group: "Tools",
    status: "available",
  },
  {
    id: "generic",
    label: "Generic Scraper",
    group: "Tools",
    status: "available",
  },
  {
    id: "generic-sample",
    label: "Generic Scraper (Sample)",
    group: "Tools",
    status: "available",
  },
  {
    id: "batch",
    label: "Batch Processing",
    group: "Tools",
    status: "coming-soon",
  },
  {
    id: "maintenance",
    label: "Data Maintenance",
    group: "Tools",
    status: "coming-soon",
  },
  // You can add more scraper types here in the future
];

// Tools that fetch any page and write files; their actions check this as well
const adminSections = ["generic", "generic-sample", "sthotranidhi"];

export function ScraperLayout() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";
  const { searchParams, updateSearchParams } = useSearchParamsUpdater();
  const sectionParam = searchParams.get("section");
  const [showPlanned, setShowPlanned] = useState(false);

  const visibleNavItems = showPlanned
    ? navItems
    : navItems.filter((item) => item.status === "available");
  const plannedCount = navItems.filter(
    (item) => item.status !== "available",
  ).length;

  // Initialize state from URL parameter or default to "ramayanam"
  // Find if the section from URL is valid and available
  const isValidSection =
    sectionParam &&
    navItems.some(
      (item) => item.id === sectionParam && item.status === "available",
    );

  // Use the valid section from URL or default to "ramayanam"
  const [activeSection, setActiveSection] = useState(
    isValidSection ? sectionParam : "ramayanam",
  );

  // Handle section change and update URL
  const handleSectionChange = (sectionId: string) => {
    if (sectionId !== activeSection) {
      setActiveSection(sectionId);
      updateSearchParams({ section: sectionId });
    }
  };

  // Handle initial URL parameters on first load
  useEffect(() => {
    // Check if URL has a section parameter but our activeSection doesn't match it
    if (sectionParam && sectionParam !== activeSection) {
      // Only update if it's a valid, available section
      const isValidSection = navItems.some(
        (item) => item.id === sectionParam && item.status === "available",
      );

      if (isValidSection) {
        setActiveSection(sectionParam);
      } else if (activeSection !== "ramayanam") {
        // If section param is invalid, default to ramayanam
        updateSearchParams({ section: "ramayanam" });
      }
    }
    // Only run this effect on first render and when sectionParam changes
  }, [sectionParam]); // eslint-disable-line react-hooks/exhaustive-deps

  // Render the active content based on the selected section
  const renderContent = () => {
    if (adminSections.includes(activeSection) && !isAdmin) {
      return (
        <div className="p-6 text-center">
          <div className="rounded-md border border-dashed p-8 mt-12">
            <h3 className="text-xl font-medium mb-2">Administrators only</h3>
            <p className="text-muted-foreground">
              Ask an administrator to bring in texts with this tool.
            </p>
          </div>
        </div>
      );
    }
    switch (activeSection) {
      case "sacred-texts":
        return <ScraperSacredTexts />;
      case "ramayanam":
        return <ScraperRamayanam />;
      case "mahabharatam":
        return <ScraperMahabharatam />;
      case "dictionaryUploadsSqlite":
        return <DictionaryManager />;
      case "generic":
        return <ScraperGeneric />;
      case "generic-sample":
        return <GenericSampleScraper />;
      case "sthotranidhi":
        return <ScraperSthotranidhi />;
      case "sanskrit-sahitya":
        return <ScraperSanskritSahitya />;
      case "visvarupa":
        return <ScraperVisvarupa />;
      case "bhagavatam":
      case "vedas":
      case "upanishads":
      case "batch":
      case "maintenance":
        return (
          <div className="p-6 text-center">
            <div className="rounded-md border border-dashed p-8 mt-12">
              <h3 className="text-xl font-medium mb-2">Coming Soon</h3>
              <p className="text-muted-foreground">
                This feature is currently under development and will be
                available soon.
              </p>
            </div>
          </div>
        );
      default:
        return <ScraperRamayanam />;
    }
  };

  // Function to render the status indicator
  const renderStatusIndicator = (status: string) => {
    if (status === "available") {
      return <CheckCircle className="h-3.5 w-3.5 text-green-500" />;
    } else if (status === "coming-soon") {
      return <Clock className="h-3.5 w-3.5 text-amber-500" />;
    }
    return null;
  };

  return (
    <div className="flex w-full h-full">
      {/* Left side navigation menu */}
      <div className="w-64 border-r shrink-0">
        <ScrollArea className="h-[calc(100%-3.5rem)]">
          <div className="py-2">
            {/* Group navigation items by their group */}
            {Object.entries(
              visibleNavItems.reduce(
                (groups, item) => {
                  const group = item.group || "Other";
                  return {
                    ...groups,
                    [group]: [...(groups[group] || []), item],
                  };
                },
                {} as Record<string, typeof navItems>,
              ),
            ).map(([groupName, items]) => (
              <div key={groupName} className="mb-4">
                <div className="px-4 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {groupName}
                </div>
                {items.map((item) => (
                  <Button
                    key={item.id}
                    variant="ghost"
                    className={cn(
                      "w-full justify-between px-4 py-2 text-left rounded-none text-sm",
                      activeSection === item.id && "bg-muted font-medium",
                      item.status === "coming-soon" && "opacity-60",
                    )}
                    onClick={() => {
                      if (item.status === "available") {
                        handleSectionChange(item.id);
                      }
                    }}
                    disabled={item.status !== "available"}
                  >
                    <span>{item.label}</span>
                    <span className="flex items-center">
                      {renderStatusIndicator(item.status)}
                    </span>
                  </Button>
                ))}
              </div>
            ))}
            {plannedCount > 0 && (
              <div className="px-4 pb-3">
                <button
                  type="button"
                  onClick={() => setShowPlanned((prev) => !prev)}
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {showPlanned
                    ? "Hide planned sources"
                    : `Show planned sources (${plannedCount})`}
                </button>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Right side content area */}
      <div className="flex-1 px-4 py-2 flex">{renderContent()}</div>
    </div>
  );
}
