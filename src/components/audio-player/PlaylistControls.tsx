"use client";

import React, { useState } from "react";
import { Moon, Repeat } from "lucide-react";
import {
  MdOutlineRepeat,
  MdOutlineRepeatOn,
  MdOutlineRepeatOneOn,
  MdOutlinePlaylistRemove as ClearIcon,
} from "react-icons/md";
import { cn } from "@/lib/utils";
import { useAudioControls } from "@/hooks/use-audio-controls";
import {
  SLEEP_TIMER_PRESETS,
  useSleepTimer,
} from "@/hooks/use-sleep-timer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import AudioControlButton from "./AudioControlButton";

interface PlaylistControlsProps {
  className?: string;
}

const JAPA_PRESETS = [3, 11, 21, 108] as const;

const REPEAT = {
  off: {
    icon: <MdOutlineRepeat className="size-5" />,
    title: "Repeat is off",
    next: "Repeat the whole queue",
  },
  all: {
    icon: <MdOutlineRepeatOn className="size-5" />,
    title: "Repeating the whole queue",
    next: "Repeat this track only",
  },
  one: {
    icon: <MdOutlineRepeatOneOn className="size-5" />,
    title: "Repeating this track",
    next: "Turn repeat off",
  },
};

/**
 * Queue-level controls: repeat mode (off → queue → one track), Japa repeat-N
 * counter, sleep timer, and clear.
 */
const PlaylistControls: React.FC<PlaylistControlsProps> = ({ className }) => {
  const {
    repeat,
    repeatTarget,
    repeatDone,
    handleCycleRepeat,
    handleSetRepeatTarget,
    handleResetRepeatCount,
    handleClearPlaylist,
    hasSongs,
  } = useAudioControls();
  const { timer, label: sleepLabel, setMinutes, setEndOfTrack, clearTimer } =
    useSleepTimer();

  const [japaOpen, setJapaOpen] = useState(false);
  const [customCount, setCustomCount] = useState("");
  const [sleepOpen, setSleepOpen] = useState(false);

  const mode = REPEAT[repeat];

  return (
    <div
      className={cn("flex items-center justify-around gap-1", className)}
      role="group"
      aria-label="Queue controls"
    >
      <AudioControlButton
        icon={mode.icon}
        label={`${mode.title}. ${mode.next}`}
        title={`${mode.title} — tap to: ${mode.next.toLowerCase()}`}
        onClick={handleCycleRepeat}
        disabled={!hasSongs}
        isActive={repeat !== "off"}
        className="size-9"
      />

      {/* Japa / Repeat-N loop counter */}
      <Popover open={japaOpen} onOpenChange={setJapaOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hasSongs}
            title="Japa / loop count"
            aria-label={
              repeatTarget
                ? `Loop count: ${repeatDone} of ${repeatTarget}`
                : "Set loop count"
            }
            className={cn(
              "h-9 gap-1 px-2 text-xs font-medium tabular-nums",
              repeatTarget && "bg-primary/10 text-primary",
            )}
          >
            <Repeat className="size-3.5" />
            {repeatTarget ? `${repeatDone}/${repeatTarget}` : "×"}
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="center" className="w-56 space-y-3 p-3">
          <div className="space-y-0.5">
            <div className="text-sm font-medium">Japa / Loop Count</div>
            <p className="text-xs text-muted-foreground">
              Stop automatically after N repetitions.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <Button
              type="button"
              variant={!repeatTarget ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs"
              onClick={() => {
                handleSetRepeatTarget(null);
                setJapaOpen(false);
              }}
            >
              Off
            </Button>
            {JAPA_PRESETS.map((n) => (
              <Button
                key={n}
                type="button"
                variant={repeatTarget === n ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs tabular-nums"
                onClick={() => {
                  handleSetRepeatTarget(n);
                  setJapaOpen(false);
                }}
              >
                {n}×
              </Button>
            ))}
          </div>
          <form
            className="flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = parseInt(customCount, 10);
              if (parsed > 0) {
                handleSetRepeatTarget(parsed);
                setCustomCount("");
                setJapaOpen(false);
              }
            }}
          >
            <Input
              type="number"
              min={1}
              max={10008}
              placeholder="Custom count"
              value={customCount}
              onChange={(e) => setCustomCount(e.target.value)}
              className="h-8 text-xs"
            />
            <Button type="submit" size="sm" className="h-8 text-xs">
              Set
            </Button>
          </form>
          {repeatTarget && repeatDone > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-full text-xs"
              onClick={handleResetRepeatCount}
            >
              Reset count ({repeatDone}/{repeatTarget})
            </Button>
          )}
        </PopoverContent>
      </Popover>

      {/* Sleep timer */}
      <Popover open={sleepOpen} onOpenChange={setSleepOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hasSongs}
            title="Sleep timer"
            aria-label={
              sleepLabel ? `Sleep timer: ${sleepLabel}` : "Set sleep timer"
            }
            className={cn(
              "h-9 gap-1 px-2 text-xs font-medium tabular-nums",
              timer.mode !== "off" && "bg-primary/10 text-primary",
            )}
          >
            <Moon className="size-3.5" />
            {sleepLabel && <span>{sleepLabel}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="center" className="w-52 space-y-2 p-3">
          <div className="space-y-0.5">
            <div className="text-sm font-medium">Sleep Timer</div>
            <p className="text-xs text-muted-foreground">
              Pause playback automatically.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              type="button"
              variant={timer.mode === "off" ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs"
              onClick={() => {
                clearTimer();
                setSleepOpen(false);
              }}
            >
              Off
            </Button>
            {SLEEP_TIMER_PRESETS.map((mins) => (
              <Button
                key={mins}
                type="button"
                variant={
                  timer.mode === "duration" && timer.minutes === mins
                    ? "default"
                    : "outline"
                }
                size="sm"
                className="h-8 text-xs tabular-nums"
                onClick={() => {
                  setMinutes(mins);
                  setSleepOpen(false);
                }}
              >
                {mins} min
              </Button>
            ))}
            <Button
              type="button"
              variant={timer.mode === "end-of-track" ? "default" : "outline"}
              size="sm"
              className="col-span-2 h-8 text-xs"
              onClick={() => {
                setEndOfTrack();
                setSleepOpen(false);
              }}
            >
              End of current track
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <AudioControlButton
        icon={<ClearIcon className="size-5" />}
        label="Clear the queue"
        title="Clear the queue"
        onClick={handleClearPlaylist}
        disabled={!hasSongs}
        className="size-9"
      />
    </div>
  );
};

export default React.memo(PlaylistControls);
