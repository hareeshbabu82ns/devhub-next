"use client";

import type { XYPosition } from "@xyflow/react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { paletteScore } from "./graph-tools";
import { TEMPLATES, type PlayTemplate } from "./sans-play-templates";
import { NOTE_TOOL, TOOLS, type PlayTool } from "./sans-play-tools";

/** Where the palette was opened from */
export type PaletteTarget = {
  /** Inside the canvas element, in pixels */
  at: XYPosition;
  /** Where on the canvas to put the new node; none: in the middle */
  place?: XYPosition;
  /** Node whose connection was dropped here */
  sourceId?: string;
};

/** Searchable list of everything that can be put on the canvas */
export default function PlayPalette({
  target,
  onClose,
  onTool,
  onTemplate,
}: {
  target: PaletteTarget | null;
  onClose: () => void;
  onTool: (tool: PlayTool) => void;
  onTemplate: (template: PlayTemplate) => void;
}) {
  // a connection needs something that takes text
  const tools = target?.sourceId ? TOOLS : [...TOOLS, NOTE_TOOL];
  return (
    <Popover open={!!target} onOpenChange={(open) => !open && onClose()}>
      <PopoverAnchor asChild>
        <span
          aria-hidden
          className="pointer-events-none absolute size-px"
          style={{ left: target?.at.x ?? 0, top: target?.at.y ?? 0 }}
        />
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-80 max-w-[calc(100vw-1rem)] p-0"
        // the new node takes the focus, not what was focused before
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <Command filter={paletteScore}>
          <CommandInput placeholder="Add a tool…" />
          <CommandList className="max-h-[min(24rem,50dvh)]">
            <CommandEmpty>Nothing found</CommandEmpty>
            <CommandGroup heading="Tools">
              {tools.map((tool) => (
                <CommandItem
                  key={tool.key}
                  value={tool.title}
                  keywords={[tool.description]}
                  onSelect={() => onTool(tool)}
                >
                  <tool.icon className="size-4 shrink-0" />
                  <span className="min-w-0">
                    <span className="block">{tool.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {tool.description}
                    </span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
            {!target?.sourceId && (
              <CommandGroup heading="Start from an example">
                {TEMPLATES.map((template) => (
                  <CommandItem
                    key={template.key}
                    value={template.title}
                    keywords={[template.description]}
                    onSelect={() => onTemplate(template)}
                  >
                    <span className="min-w-0">
                      <span className="block">{template.title}</span>
                      <span className="block text-xs text-muted-foreground">
                        {template.description}
                      </span>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
