import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { listApprovedReviews } from "./reviews.functions";
import type { PublicReview } from "./reviews.server";

export type { PublicReview } from "./reviews.server";

export const approvedReviewsQuery = queryOptions({
  queryKey: ["approved-reviews"],
  queryFn: () => listApprovedReviews(),
  staleTime: 0,
  refetchInterval: 15_000,
  refetchIntervalInBackground: false,
  refetchOnWindowFocus: true,
});

/** Visitor submitted reviews that an editor has approved. */
export function useApprovedReviews(): PublicReview[] {
  return useSuspenseQuery(approvedReviewsQuery).data;
}
