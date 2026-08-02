import { createFileRoute } from "@tanstack/react-router";
import { pageBySlug, siteContentQuery } from "@/lib/cms";
import { InstructorsPage } from "@/pages/oktatok";

export const Route = createFileRoute("/ro/oktatok")({
  loader: async ({ context }) =>
    pageBySlug(await context.queryClient.ensureQueryData(siteContentQuery), "/oktatok", "ro"),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.meta_title || loaderData?.title || "Oktatók – Driving Zone" },
      { name: "description", content: loaderData?.meta_description || loaderData?.intro || "" },
      { property: "og:title", content: loaderData?.meta_title || loaderData?.title || "" },
      { property: "og:description", content: loaderData?.meta_description || loaderData?.intro || "" },
    ],
  }),
  component: InstructorsPage,
});
