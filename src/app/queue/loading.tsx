import { LoadingPage, Skeleton } from "@/components/loading-page";

export default function QueueLoading() {
  return (
    <LoadingPage active="/queue" label="Loading queue">
      <div className="grid grid-cols-3 gap-2 md:gap-4">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-11" />)}
      </div>
      <Skeleton className="h-36" />
      {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-[52px]" />)}
    </LoadingPage>
  );
}
