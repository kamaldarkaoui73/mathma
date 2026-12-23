import { DocumentGridSkeleton, Skeleton } from "@/components/ui/loading-skeleton";

export default function Loading() {
  return (
    <div className="mathma-container space-y-8 py-12">
      <div className="space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-2/3 max-w-md" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <DocumentGridSkeleton count={6} />
    </div>
  );
}
