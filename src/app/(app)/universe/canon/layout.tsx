import type { ReactNode } from "react";
import Link from "next/link";
import { canonFontVars } from "@/components/features/canon/canon-fonts";
import { Attribution } from "@/components/features/canon/bits";
import "@/components/features/canon/canon.css";

export const metadata = { title: "Canon · Universe" };

/** The Canon: Viśvarūpa's packs, read from data/visvarupa, in the bookplate & celestial look. */
export default function CanonLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`canon ${canonFontVars} -m-4 min-h-[calc(100vh-4rem)] px-5 pb-10 pt-5 md:px-10`}>
      <nav className="mb-6 flex items-center gap-3 text-xs" style={{ color: "var(--cn-text-3)" }}>
        <Link href="/universe" className="hover:underline">
          Universe
        </Link>
        <span>/</span>
        <Link href="/universe/canon" className="cn-eyebrow hover:underline">
          Canon
        </Link>
        <span className="ml-auto">
          <Link href="/scraper?section=visvarupa" className="hover:underline">
            Import packs →
          </Link>
        </span>
      </nav>
      <div className="mx-auto max-w-[1320px]">
        {children}
        <Attribution />
      </div>
    </div>
  );
}
