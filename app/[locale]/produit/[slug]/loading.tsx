import { Skeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="conteneur py-8 md:py-12" role="status">
      <Skeleton className="mb-8 h-4 w-48" />
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="flex gap-4 lg:col-span-7">
          <div className="hidden flex-col gap-3 md:flex">
            <Skeleton className="h-24 w-20" />
            <Skeleton className="h-24 w-20" />
          </div>
          <Skeleton className="aspect-[5/4] flex-1" />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-8 w-24" />
          <div className="flex gap-3">
            <Skeleton className="h-11 w-11 rounded-full" />
            <Skeleton className="h-11 w-11 rounded-full" />
          </div>
          <Skeleton className="h-12" />
          <Skeleton className="h-40" />
        </div>
      </div>
    </div>
  );
}
