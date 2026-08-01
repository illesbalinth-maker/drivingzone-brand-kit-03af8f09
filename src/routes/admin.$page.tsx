import { createFileRoute, notFound } from "@tanstack/react-router";

import { adminPageByKey } from "@/lib/admin-pages";
import { ListEditor } from "@/components/admin/ListEditor";
import { PageMetaEditor } from "@/components/admin/PageMetaEditor";
import { SettingsEditor } from "@/components/admin/SettingsEditor";
import { PreviewPane } from "@/components/admin/PreviewPane";

export const Route = createFileRoute("/admin/$page")({
  component: AdminPageEditor,
  notFoundComponent: () => (
    <div className="p-8 text-sm text-muted-foreground">Ez a szerkesztő oldal nem található.</div>
  ),
});

function AdminPageEditor() {
  const { page: key } = Route.useParams();
  const config = adminPageByKey(key);
  if (!config) throw notFound();

  return (
    <div className="flex min-w-0 flex-1 flex-col xl:flex-row">
      <main className="min-w-0 flex-1 space-y-6 p-4 lg:p-8">
        <div>
          <h1 className="text-2xl font-semibold text-ink">{config.label}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{config.description}</p>
        </div>

        {config.blocks.map((block, i) => {
          if (block.kind === "page") {
            return <PageMetaEditor key={i} slug={block.slug} label={block.label} />;
          }
          if (block.kind === "settings") {
            return <SettingsEditor key={i} label={block.label} groups={block.groups} />;
          }
          return (
            <ListEditor
              key={i}
              label={block.label}
              list={block.list}
              itemLabel={block.itemLabel}
              titleField={block.titleField}
              fields={block.fields}
            />
          );
        })}
      </main>
      <PreviewPane path={config.preview} />
    </div>
  );
}
