import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { listApprovedReviews } from "./reviews.functions";
import type { PublicReview } from "./reviews.server";

export type { PublicReview } from "./reviews.server";

export const approvedReviewsQuery = queryOptions({
  queryKey: ["approved-reviews"],
  queryFn: () => listApprovedReviews(),
  staleTime: 30_000,
});

/** Visitor submitted reviews that an editor has approved. */
export function useApprovedReviews(): PublicReview[] {
  return useSuspenseQuery(approvedReviewsQuery).data;
}
