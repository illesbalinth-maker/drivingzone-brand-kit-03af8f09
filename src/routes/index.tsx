import { createFileRoute } from "@tanstack/react-router";
import { localeContent, pageBySlug, siteContentQuery } from "@/lib/cms";
import { approvedReviewsQuery } from "@/lib/reviews";
import { HomePage } from "@/pages/index";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    void context.queryClient.ensureQueryData(approvedReviewsQuery);
    const content = await context.queryClient.ensureQueryData(siteContentQuery);
    return { page: pageBySlug(content, "/"), settings: localeContent(content).settings };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.settings ?? {};
    const title = loaderData?.page.meta_title || s["hero_title"] || "Driving Zone";
    const description = loaderData?.page.meta_description || s["hero_subtitle"] || "";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: HomePage,
});
