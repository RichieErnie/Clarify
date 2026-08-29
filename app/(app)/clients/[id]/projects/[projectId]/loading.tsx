import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading skeleton for a project's detail page — back link, title/actions, the
 * description and billing cards, and the task list, mirroring the real layout.
 */
export default function ProjectDetailLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Skeleton className="h-4 w-36" />
        <div className="mt-2 flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-5 w-20 rounded-lg" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-24" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-16" />
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-8 w-28" />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-8 w-24" />
        </div>
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-border divide-y">
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-3 sm:px-6">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3.5 w-52" />
                </div>
                <Skeleton className="h-6 w-24 shrink-0 rounded-lg" />
                <Skeleton className="size-8 shrink-0 rounded-md" />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
