import { toast } from "sonner";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import { describeEntityImport, handleEntityFileUpload } from "../utils";

/** The hidden file field behind "Upload"; click it to choose a file. */
export default function EntityUploadInput({
  ref,
  parentId,
}: {
  ref: React.Ref<HTMLInputElement>;
  /** What the content is added to; without it, it stands on its own. */
  parentId?: string;
}) {
  const invalidateEntities = useInvalidateEntities();
  return (
    <input
      ref={ref}
      type="file"
      aria-label="Upload content"
      accept="application/zip,.zip,application/json,.json"
      className="hidden"
      onChange={(e) =>
        toast.promise(
          handleEntityFileUpload(e, parentId).then((result) => {
            void invalidateEntities();
            return result;
          }),
          {
            success: describeEntityImport,
            error: (err) =>
              err instanceof Error ? err.message : "Entity upload failed.",
            loading: "Uploading...",
          },
        )
      }
    />
  );
}
