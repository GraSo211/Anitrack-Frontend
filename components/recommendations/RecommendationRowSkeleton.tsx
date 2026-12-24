import Skeleton from "@/components/general-components/Skeleton";

export default function RecommendationRowSkeleton() {
  return (
    <div data-testid="recommendation-skeleton" className="flex gap-3 overflow-hidden">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex w-40 shrink-0 flex-col gap-3 sm:w-48">
          <Skeleton className="aspect-[2/3] w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
}
