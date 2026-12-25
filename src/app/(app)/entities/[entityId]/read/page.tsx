"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Loader from "@/components/utils/loader";
import SimpleAlert from "@/components/utils/SimpleAlert";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { readerPosition } from "@/hooks/use-reader-settings";
import { fetchReaderOutline } from "./actions";
import Reader from "./Reader";

/** A whole book or chapter as one continuous text. `?verse=` opens it there. */
const Page = () => {
  const { entityId } = useParams<{ entityId: string }>();
  const verseId = useSearchParams().get("verse") ?? undefined;

  const { data, isLoading, error } = useQuery({
    queryKey: ["entity", entityId, "reader-outline", verseId],
    queryFn: () => fetchReaderOutline(entityId, verseId),
    staleTime: QUERY_STALE_TIME_LONG,
  });

  if (isLoading) return <Loader />;
  if (error) return <SimpleAlert title={error.message} />;
  if (!data) return <SimpleAlert title="This content no longer exists" />;
  if (data.total === 0) return <SimpleAlert title="There are no verses here yet" />;

  // a verse id in the address wins over where reading stopped last time
  const isVerse = !!verseId || data.id !== entityId;
  const start = isVerse
    ? data.start
    : Math.min(readerPosition(data.id), data.total - 1);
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
