import { GridSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="conteneur py-12 md:py-16">
      <Skeleton className="mb-4 h-4 w-32" />
      <Skeleton className="mb-12 h-20 w-2/3" />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="hidden space-y-4 lg:col-span-3 lg:block">
          <Skeleton className="h-10" />
          <Skeleton className="h-24" />
          <Skeleton className="h-32" />
        </div>
        <div className="lg:col-span-9">
          <GridSkeleton />
        </div>
      </div>
    </div>
  );
}
