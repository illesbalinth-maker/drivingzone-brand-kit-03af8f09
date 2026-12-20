import { z } from "zod";
import { idSchema, reviewStatusSchema, reviewEditSchema, inboxSchema } from "./submission-validation";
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
  .inputValidator((input: {page: number; filter: string}) => inboxSchema.parse(input))
  .handler(async ({data}) => {
    const { listAll } = await import("@/lib/reviews.server");
    return listAll(data.page, data.filter);
  });

export const setReviewStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: { id: string; status?: ReviewStatus; show_on_home?: boolean }) => {
    return z.object({id: idSchema, status: reviewStatusSchema.optional(), show_on_home: z.boolean().optional()}).parse(input);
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
    return z.object({id: idSchema}).parse(input);
  })
  .handler(async ({ data }) => {
    const { removeSubmission } = await import("@/lib/reviews.server");
    return removeSubmission(data.id);
  });

export const editReviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: {id: string; name: string; age: string; text: string; rating: number}) => reviewEditSchema.extend({id: idSchema}).parse(input))
  .handler(async ({data}) => {
    const { editSubmission } = await import("./reviews.server");
    const {id, ...patch} = data;
    return editSubmission(id, patch);
  });
