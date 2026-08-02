import { createFileRoute } from "@tanstack/react-router";
import { pageBySlug, siteContentQuery } from "@/lib/cms";
import { ApplyPage } from "@/pages/jelentkezes";

export const Route = createFileRoute("/ro/jelentkezes")({
  loader: async ({ context }) =>
    pageBySlug(await context.queryClient.ensureQueryData(siteContentQuery), "/jelentkezes", "ro"),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.meta_title || loaderData?.title || "Jelentkezés – Driving Zone" },
      { name: "description", content: loaderData?.meta_description || loaderData?.intro || "" },
      { property: "og:title", content: loaderData?.meta_title || loaderData?.title || "" },
      { property: "og:description", content: loaderData?.meta_description || loaderData?.intro || "" },
    ],
  }),
  component: ApplyPage,
});
