import { RefreshCw } from "lucide-react";
import PaginationDDLB from "@/components/blocks/SimplePaginationDDLB";
import { Button } from "@/components/ui/button";

type ListFooterProps = React.ComponentProps<typeof PaginationDDLB> & {
  onRefresh: () => void;
};

/** Under a list on the home page: its pages, and a way to load it again. */
export default function ListFooter({ onRefresh, ...pages }: ListFooterProps) {
  return (
    <div className="flex items-center justify-between gap-2 text-muted-foreground">
      <Button
        type="button"
        variant="ghost"
        className="-ml-2 h-10 px-3"
        onClick={onRefresh}
      >
        <RefreshCw className="size-4" /> Refresh
      </Button>
      <PaginationDDLB {...pages} />
    </div>
  );
}
