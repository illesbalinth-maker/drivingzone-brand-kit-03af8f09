import { createFileRoute } from "@tanstack/react-router";
import { pageBySlug, siteContentQuery } from "@/lib/cms";
import { ReviewsPage } from "@/pages/velemenyek";

export const Route = createFileRoute("/ro/velemenyek")({
  loader: async ({ context }) =>
    pageBySlug(await context.queryClient.ensureQueryData(siteContentQuery), "/velemenyek", "ro"),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.meta_title || loaderData?.title || "Vélemények – Driving Zone" },
      { name: "description", content: loaderData?.meta_description || loaderData?.intro || "" },
      { property: "og:title", content: loaderData?.meta_title || loaderData?.title || "" },
      { property: "og:description", content: loaderData?.meta_description || loaderData?.intro || "" },
    ],
  }),
  component: ReviewsPage,
});
