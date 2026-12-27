import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScanSearch as AddIcon } from "lucide-react";
import EntitySearchTiles from "./EntitySearchTiles";
import { Entity, EntityTypeEnum } from "@/lib/types";
import type { Dialog as DialogPrimitive } from "radix-ui";

type DialogProps = DialogPrimitive.DialogProps;

interface EntitySearchDlgTriggerProps extends DialogProps {
  forTypes?: EntityTypeEnum[];
  onClick?: (entity: Entity) => void | undefined;
  onDeleteClicked?: (entity: Entity) => void | undefined;
  /** False when it is opened from elsewhere, e.g. a tile. */
  showTrigger?: boolean;
}
export default function EntitySearchDlgTrigger({
  forTypes,
  onClick,
  onDeleteClicked,
  showTrigger = true,
  ...rest
}: EntitySearchDlgTriggerProps) {
  return (
    <Dialog {...rest}>
      {showTrigger && (
        <DialogTrigger asChild>
          <Button variant="outline" type="button" size="icon">
            <AddIcon className="w-6 h-6" />
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:w-5/6 sm:h-5/6 h-full sm:max-w-none flex flex-col overflow-auto">
        <DialogHeader>
          <DialogTitle>Search Entities</DialogTitle>
        </DialogHeader>
        <EntitySearchTiles
          forTypes={forTypes}
          onTileClicked={onClick}
          onDeleteClicked={onDeleteClicked}
        />
      </DialogContent>
    </Dialog>
  );
}
