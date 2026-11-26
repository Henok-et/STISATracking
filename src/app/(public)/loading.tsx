import { Skeleton } from '@/components/ui/skeleton';
import { CenteredSpinner } from '@/components/ui/centered-spinner';

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <CenteredSpinner show />
      {/* Hero skeleton */}
      <div className="glass rounded-3xl border p-6 sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex gap-2">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-32 rounded-full" />
          </div>
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-5 w-2/3 max-w-md" />
        </div>
        <div className="mt-8 flex justify-center lg:col-span-5 lg:mt-0">
          <Skeleton className="size-64 rounded-full" />
        </div>
      </div>

      {/* Tabs + stats cards skeleton */}
      <div className="flex gap-2">
        <Skeleton className="h-9 w-28 rounded-full" />
        <Skeleton className="h-9 w-32 rounded-full" />
        <Skeleton className="h-9 w-36 rounded-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-44 rounded-2xl" />
      </div>
    </div>
  );
}

