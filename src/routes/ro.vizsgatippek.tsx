import { createFileRoute } from "@tanstack/react-router";
import { pageBySlug, siteContentQuery } from "@/lib/cms";
import { TipsPage } from "@/pages/vizsgatippek";

export const Route = createFileRoute("/ro/vizsgatippek")({
  loader: async ({ context }) =>
    pageBySlug(await context.queryClient.ensureQueryData(siteContentQuery), "/vizsgatippek", "ro"),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.meta_title || loaderData?.title || "Vizsgatippek – Driving Zone" },
      { name: "description", content: loaderData?.meta_description || loaderData?.intro || "" },
      { property: "og:title", content: loaderData?.meta_title || loaderData?.title || "" },
      { property: "og:description", content: loaderData?.meta_description || loaderData?.intro || "" },
    ],
  }),
  component: TipsPage,
});
