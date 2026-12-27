import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface ShobhikaTextProps extends HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  className?: string;
  bold?: boolean;
}

/**
 * Sanskrit text in the app's Devanagari face, Tiro Devanagari Sanskrit.
 * The name is from the Shobhika font, which the app does not include.
 */
export function ShobhikaText({
  children,
  className,
  bold = false,
  ...props
}: ShobhikaTextProps) {
  return (
    <span
      className={cn("font-shobhika", { "font-bold": bold }, className)}
      {...props}
    >
      {children}
    </span>
  );
}
