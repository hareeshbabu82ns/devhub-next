"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Loader from "@/components/utils/loader";
import SimpleAlert from "@/components/utils/SimpleAlert";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { fetchReadingPlace } from "@/app/actions/reading-actions";
import { formerReaderPosition } from "@/hooks/use-reader-settings";
import {
  loadOfflinePack,
  packOutline,
  serverOrKept,
} from "@/lib/offline-packs";
import { indexOfVerse } from "@/lib/reader";
import { fetchReaderOutline } from "./actions";
import Reader from "./Reader";

/** A whole book or chapter as one continuous text. `?verse=` opens it there. */
const Page = () => {
  const { entityId } = useParams<{ entityId: string }>();
  const verseId = useSearchParams().get("verse") ?? undefined;

  const { data, isLoading, error } = useQuery({
    queryKey: ["entity", entityId, "reader-outline", verseId],
    queryFn: () =>
      serverOrKept(
        () => fetchReaderOutline(entityId, verseId),
        async () => {
          const pack = await loadOfflinePack(entityId);
          return pack && packOutline(pack, verseId);
        },
      ),
    staleTime: QUERY_STALE_TIME_LONG,
    // offline it is asked as well: the text may be kept on this device
    networkMode: "always",
  });

  // asked for each time: it moves on while reading, also on other devices
  const { data: place, isLoading: findingPlace } = useQuery({
    queryKey: ["reading", "start", entityId],
    queryFn: () => fetchReadingPlace(entityId),
    enabled: !verseId,
    staleTime: Infinity,
    gcTime: 0,
    // not worth waiting for: the text then opens at its beginning
    retry: false,
  });

  if (isLoading || findingPlace) return <Loader />;
  if (error) return <SimpleAlert title={error.message} />;
  if (!data) return <SimpleAlert title="This content no longer exists" />;
  if (data.total === 0) return <SimpleAlert title="There are no verses here yet" />;

  // a verse id in the address wins over where reading stopped last time
  const isVerse = !!verseId || data.id !== entityId;
  let start = data.start;
  if (!isVerse && place) {
    start = place.resumable
      ? indexOfVerse(data.sections, place.sectionId, place.number)
      : 0;
  } else if (!isVerse) {
    start = Math.min(formerReaderPosition(data.id), data.total - 1);
  }
  return (
    <Reader
      key={`${data.id}-${verseId ?? ""}`}
      outline={data}
      initialIndex={start}
      resumed={!isVerse && start > 0}
    />
  );
};

export default Page;
