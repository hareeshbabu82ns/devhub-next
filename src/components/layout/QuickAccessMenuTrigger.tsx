import { useState } from "react";
import {
  BookA as DictionaryIcon,
  CogIcon as SettingsIcon,
  FilePenLineIcon as SanscriptIcon,
  LayoutGrid as MenuIcon,
  ListMusic as QueueIcon,
} from "lucide-react";
import DictionaryTrigger from "@/app/(app)/dictionary/_components/DictionaryDlgTrigger";
import SanscriptConvTrigger from "@/app/(app)/sanscript/_components/SanscriptConvTrigger";
import QuickSettingsTrigger from "@/app/(app)/settings/_components/QuickSettingsTrigger";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePlaylistSheet } from "@/hooks/use-playlist-sheet";
import { PlaylistTrigger } from "../audio-player/PlaylistTrigger";

const ITEM = "min-h-10 touch-manipulation gap-3";

/**
 * The end of the top bar. A wide screen shows the queue, the tools and the
 * settings as three buttons; phones and tablets have them in one menu, so the
 * bar keeps its room for what is playing.
 */
export default function QuickAccessMenuTrigger() {
  const [dictOpen, setDictOpen] = useState(false);
  const [sansConvOpen, setSansConvOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { setIsOpen: setQueueOpen } = usePlaylistSheet();
  return (
    <>
      <PlaylistTrigger className="hidden xl:inline-flex" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            title="Tools and settings"
            aria-label="Tools and settings"
            className="size-10 touch-manipulation"
          >
            <MenuIcon className="size-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem
            onClick={() => setQueueOpen(true)}
            className={`${ITEM} xl:hidden`}
          >
            <QueueIcon /> Queue
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDictOpen(true)} className={ITEM}>
            <DictionaryIcon /> Dictionary
            <DropdownMenuShortcut className="pointer-coarse:hidden">
              ^D
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setSansConvOpen(true)}
            className={ITEM}
          >
            <SanscriptIcon /> Sanscript
            <DropdownMenuShortcut className="pointer-coarse:hidden">
              ^S
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="xl:hidden" />
          <DropdownMenuItem
            onClick={() => setSettingsOpen(true)}
            className={`${ITEM} xl:hidden`}
          >
            <SettingsIcon /> Quick settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <QuickSettingsTrigger
        className="hidden xl:inline-flex"
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
      <DictionaryTrigger
        showTrigger={false}
        open={dictOpen}
        onOpenChange={setDictOpen}
      />
      <SanscriptConvTrigger
        showTrigger={false}
        open={sansConvOpen}
        onOpenChange={setSansConvOpen}
      />
    </>
  );
}
