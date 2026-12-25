"use client";

import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function SimpleAlert({
  title,
  extraMessages,
  variant = "destructive",
  children,
}: {
  title: string;
  extraMessages?: string[];
  variant?:
    | "default"
    | "destructive"
    | null
    | undefined;
  /** What to do about it, e.g. a link */
  children?: ReactNode;
}) {
  return (
    <Alert variant={variant} className="self-start">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      {extraMessages?.map((m, i) => (
        <AlertDescription key={i}>{m}</AlertDescription>
      ))}
      {children && <AlertDescription>{children}</AlertDescription>}
    </Alert>
  );
}
