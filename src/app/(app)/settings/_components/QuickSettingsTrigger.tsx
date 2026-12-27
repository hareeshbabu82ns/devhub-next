import LanguageSelector from "@/components/blocks/language-selector";
import PanchangamPlaceSelector from "@/components/blocks/panchangam-place-selector";
import PanchangamTimelineViewSelector from "@/components/blocks/panchangam-timeline-view-selector";
import QueryResultsLimitSelector from "@/components/blocks/result-limit-selector";
import TextSizeSelector from "@/components/blocks/text-size-selector";
import ThemePicker from "@/components/blocks/theme-picker";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  LANGUAGE_MEANING_SELECT_KEY,
  LANGUAGE_SELECT_KEY,
} from "@/lib/constants";
import { CogIcon as SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickSettingsTriggerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** For its button. */
  className?: string;
}

export default function QuickSettingsTrigger({
  className,
  ...sheet
}: QuickSettingsTriggerProps) {
  return (
    <Sheet {...sheet}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="Quick settings"
          aria-label="Quick settings"
          className={cn("size-10 touch-manipulation", className)}
        >
          <SettingsIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Quick Settings</SheetTitle>
        </SheetHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 py-4 pl-2 sm:pl-4">
          <p className="self-center text-sm sm:text-base">Results Page Size:</p>
          <QueryResultsLimitSelector />
          <p className="self-center text-sm sm:text-base">Text Size:</p>
          <TextSizeSelector />
          <p className="self-center text-sm sm:text-base">Language:</p>
          <LanguageSelector storageKey={LANGUAGE_SELECT_KEY} />
          <p className="self-center text-sm sm:text-base">Meaning Language:</p>
          <LanguageSelector storageKey={LANGUAGE_MEANING_SELECT_KEY} />
          <p className="self-center text-sm sm:text-base">Panchangam Place:</p>
          <PanchangamPlaceSelector />
          <p className="self-center text-sm sm:text-base">Timeline View:</p>
          <PanchangamTimelineViewSelector />
        </div>
        <div className="border-t px-2 pt-4 pb-6 sm:px-4">
          <ThemePicker />
        </div>
      </SheetContent>
    </Sheet>
  );
}
