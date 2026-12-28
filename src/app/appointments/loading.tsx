import { LoadingPage, Skeleton } from "@/components/loading-page";

export default function AppointmentsLoading() {
  return (
    <LoadingPage active="/appointments" label="Loading appointments">
      <Skeleton className="h-20" />
      <Skeleton className="h-36" />
      {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16" />)}
    </LoadingPage>
  );
}
