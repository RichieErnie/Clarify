import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading skeleton for the clients list — header, the three summary stats, and a
 * handful of placeholder rows, laid out like the real page so nothing jumps.
 */
export default function ClientsLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="gap-1 py-4">
            <div className="flex flex-col gap-2 px-4 sm:px-6">
              <Skeleton className="h-7 w-10" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          </Card>
        ))}
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <ul className="divide-border divide-y">
          {Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="flex items-center gap-4 px-4 py-3.5 sm:px-6">
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3.5 w-56" />
              </div>
              <Skeleton className="h-3.5 w-16 shrink-0" />
              <Skeleton className="size-4 shrink-0 rounded" />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
