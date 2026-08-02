import { createFileRoute } from "@tanstack/react-router";
import { pageBySlug, siteContentQuery } from "@/lib/cms";
import { NewsPage } from "@/pages/hirek";

export const Route = createFileRoute("/ro/hirek")({
  loader: async ({ context }) =>
    pageBySlug(await context.queryClient.ensureQueryData(siteContentQuery), "/hirek", "ro"),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.meta_title || loaderData?.title || "Hírek – Driving Zone" },
      { name: "description", content: loaderData?.meta_description || loaderData?.intro || "" },
      { property: "og:title", content: loaderData?.meta_title || loaderData?.title || "" },
      { property: "og:description", content: loaderData?.meta_description || loaderData?.intro || "" },
    ],
  }),
  component: NewsPage,
});
