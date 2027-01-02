"use client";

import { useParams } from "next/navigation";
import AnalysisStudio from "@/components/sanscript/analysis/AnalysisStudio";

export default function EntityAnalyzePage() {
  const params = useParams();
  const entityId = params.entityId as string;

  return (
    <main className="min-w-0 flex-1 p-2 sm:p-4">
      <AnalysisStudio entityId={entityId} />
    </main>
  );
}
