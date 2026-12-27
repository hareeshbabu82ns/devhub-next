import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface MoreMenuProps extends Pick<
  React.ComponentProps<typeof DropdownMenu>,
  "open" | "onOpenChange"
> {
  /** Says whose actions these are, for screen readers and the tooltip. */
  label?: string;
  className?: string;
  contentClassName?: string;
  /** A button of another kind, for a menu that is not about "more". */
  trigger?: React.ReactElement;
  /** `DropdownMenuItem`s; their dialogs belong next to the menu, not in it. */
  children: React.ReactNode;
}

/**
 * The one "⋯" button behind which a page, a picture or a verse keeps its
 * tools, so that the text and the artwork have the screen to themselves.
 */
export default function MoreMenu({
  label = "More actions",
  className,
  contentClassName,
  trigger,
  children,
  ...menu
}: MoreMenuProps) {
  return (
    <DropdownMenu {...menu}>
      <DropdownMenuTrigger asChild>
        {trigger ?? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title={label}
            aria-label={label}
            className={cn("size-10 shrink-0 text-muted-foreground", className)}
          >
            <MoreHorizontal className="size-5" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        collisionPadding={8}
        className={cn(
          "w-64 [&_[role=menuitem]]:min-h-10 [&_[role=menuitem]]:gap-3",
          contentClassName,
        )}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
