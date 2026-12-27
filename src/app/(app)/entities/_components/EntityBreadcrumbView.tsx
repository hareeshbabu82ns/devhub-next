"use client";

import { Fragment } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { entityHierarchy } from "../actions";

interface EntityBreadcrumbViewProps {
  entityId: string;
  /** False where the page itself shows the title. */
  withCurrent?: boolean;
  className?: string;
}

/**
 * The way from the book down to an entity, on one line. A phone has room for
 * the nearest part only.
 */
const EntityBreadcrumbView = ({
  entityId,
  withCurrent = true,
  className,
}: EntityBreadcrumbViewProps) => {
  const language = useLanguageAtomValue();
  const { data } = useQuery({
    queryKey: ["entityHierarchy", entityId, language],
    queryFn: () => entityHierarchy({ id: entityId, language }),
    staleTime: QUERY_STALE_TIME_LONG,
  });

  // only a way around: without it the page is still complete
  if (!data?.length) return null;
  const parents = data.slice(0, -1);
  const current = data[data.length - 1];
  if (parents.length === 0 && !withCurrent) return null;

  return (
    <Breadcrumb className={cn("min-w-0", className)}>
      <BreadcrumbList className="flex-nowrap gap-1 sm:gap-1.5">
        {parents.map((entity, i) => (
          <Fragment key={entity.id}>
            {i > 0 && <BreadcrumbSeparator className="max-sm:hidden" />}
            <BreadcrumbItem
              className={cn(
                "min-w-0",
                i < parents.length - 1 && "max-sm:hidden",
              )}
            >
              <BreadcrumbLink asChild>
                <Link
                  href={`/entities/${entity.id}`}
                  replace
                  className="block truncate py-2"
                >
                  {entity.text}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </Fragment>
        ))}
        {withCurrent && (
          <>
            {parents.length > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem className="min-w-0">
              {/* a verse has no title; its first words stand for it */}
              <BreadcrumbPage className="max-w-48 truncate">
                {current.text}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default EntityBreadcrumbView;
