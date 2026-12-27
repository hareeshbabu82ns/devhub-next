import { useEffect, useRef } from "react";
import { rememberPlace } from "@/app/actions/reading-actions";
import type { ReaderOutline } from "@/lib/db/reader";
import { verseAt } from "@/lib/reader";

/** Staying this long at a verse counts as reading it. */
const SETTLE_MS = 2000;

/**
 * Keeps the place in a text for the user, so that it can be resumed from the
 * home page and on other devices. Opening something for a moment does not
 * count, but moving on in it and leaving right away does.
 */
export function useRememberPlace(outline: ReaderOutline, index: number) {
  // the verse that is saved, or the one the text was opened at
  const known = useRef(index);
  const latest = useRef(index);
  useEffect(() => {
    latest.current = index;
  }, [index]);

  const save = useRef(() => {});
  useEffect(() => {
    const { id: entityId, sections, total } = outline;
    save.current = () => {
      const read = latest.current;
      known.current = read;
      const { section, number } = verseAt(sections, read);
      const { id: sectionId, count } = sections[section];
      rememberPlace({
        entityId,
        sectionId,
        number,
        count,
        read: read + 1,
        total,
        // offline or signed out: the next verse tries again
      }).catch(() => {});
    };
  }, [outline]);

  const settled = useRef(false);
  useEffect(() => {
    if (settled.current && known.current === index) return;
    const timer = setTimeout(() => {
      settled.current = true;
      save.current();
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    const leave = () => {
      if (latest.current !== known.current) save.current();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") leave();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      leave();
    };
  }, []);
}
