import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchReaderVerses } from "@/app/(app)/entities/[entityId]/read/actions";
import type { ReaderOutline } from "@/lib/db/reader";
import {
  hasOfflinePack,
  MAX_PACK_VERSES,
  offlineSupported,
  removeOfflinePack,
  saveOfflinePack,
} from "@/lib/offline-packs";

const savedText = ({
  verses,
  recordings,
  recordingsKept,
}: Awaited<ReturnType<typeof saveOfflinePack>>) => {
  const text = `Kept on this device: ${verses} ${verses === 1 ? "verse" : "verses"}`;
  if (recordings === 0) return text;
  return recordingsKept === recordings
    ? `${text} with ${recordings === 1 ? "the recording" : `all ${recordings} recordings`}`
    : `${text} and ${recordingsKept} of ${recordings} recordings`;
};

/** Keeps what is being read on this device, for when there is no connection. */
export function useOfflinePack(outline: ReaderOutline, title: string) {
  const { id } = outline;
  const [supported, setSupported] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void hasOfflinePack(id)
      .catch(() => false)
      .then((kept) => {
        if (!active) return;
        setSupported(offlineSupported());
        setSaved(kept);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const setKept = async (keep: boolean) => {
    setBusy(true);
    try {
      if (keep) {
        const done = await saveOfflinePack({
          outline,
          title,
          fetchVerses: fetchReaderVerses,
        });
        toast.success(savedText(done));
      } else {
        await removeOfflinePack(id);
        toast.success("Removed from this device");
      }
      setSaved(keep);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not keep this offline",
      );
    } finally {
      setBusy(false);
    }
  };

  return {
    supported,
    saved,
    busy,
    tooLong: outline.total > MAX_PACK_VERSES,
    setKept,
  };
}

export type OfflinePackControls = ReturnType<typeof useOfflinePack>;
