"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { OnUseSplit } from "@/components/sanscript/playground/sans-play-graph";

// the canvas is heavy; a verse page only pays for it once it is opened
const EntityPlaygroundDialog = dynamic(
  () => import("@/components/sanscript/playground/entity-playground-dialog"),
  { ssr: false },
);

/** The Sanskrit playground for an entity, with its saved variations */
export default function EntityPlayground({
  open,
  ...dialog
}: {
  entityId: string;
  text: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Offered with every split the reader makes there */
  onUseSplit?: OnUseSplit;
}) {
  // stays mounted after the first use, so closing does not lose unsaved work
  const [used, setUsed] = useState(open);
  if (open && !used) setUsed(true);

  return used && <EntityPlaygroundDialog open={open} {...dialog} />;
}
