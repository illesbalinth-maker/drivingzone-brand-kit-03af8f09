import { createServerFn } from "@tanstack/react-start";

import { requireAdmin } from "@/lib/supabase/auth-middleware";
import type { PublicReview, ReviewStatus, ReviewSubmission, SubmitInput } from "@/lib/reviews.server";

export const listApprovedReviews = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicReview[]> => {
    const { listApproved } = await import("@/lib/reviews.server");
    return listApproved();
  },
);

export const submitReview = createServerFn({ method: "POST" })
  .inputValidator((input: SubmitInput) => {
    if (!input || typeof input !== "object") throw new Error("Hibás beküldés.");
    return input;
  })
  .handler(async ({ data }) => {
    const { insertSubmission } = await import("@/lib/reviews.server");
    return insertSubmission(data);
  });

export const listReviewSubmissions = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async (): Promise<ReviewSubmission[]> => {
    const { listAll } = await import("@/lib/reviews.server");
    return listAll();
  });

export const setReviewStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: { id: string; status?: ReviewStatus; show_on_home?: boolean }) => {
    if (!input?.id) throw new Error("Hiányzó azonosító.");
    return input;
  })
  .handler(async ({ data }) => {
    const { updateSubmission } = await import("@/lib/reviews.server");
    const patch: { status?: ReviewStatus; show_on_home?: boolean } = {};
    if (data.status) patch.status = data.status;
    if (typeof data.show_on_home === "boolean") patch.show_on_home = data.show_on_home;
    return updateSubmission(data.id, patch);
  });

export const deleteReviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: { id: string }) => {
    if (!input?.id) throw new Error("Hiányzó azonosító.");
    return input;
  })
  .handler(async ({ data }) => {
    const { removeSubmission } = await import("@/lib/reviews.server");
    return removeSubmission(data.id);
  });
