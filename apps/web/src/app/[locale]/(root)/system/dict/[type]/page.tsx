import { notFound } from "next/navigation";
import { AdminDictEntryTable } from "@/components/admin/admin-dict-entry-table";
import { getTranslations } from "next-intl/server";
import { listDictionary } from "@/server/auth/dictionaries";

export default async function DictEntriesPage({
  params,
}: {
  params: { type: string; locale: string };
}) {
  const { type } = await params;
  if (!type) notFound();
  const entries = await listDictionary(type);
  const tCommon = await getTranslations("AdminCommon");

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">
          字典数据：{decodeURIComponent(type)}
        </h1>
        <p className="text-muted-foreground">
          为字典类型「{decodeURIComponent(type)}」维护编码、名称、排序与状态。
        </p>
      </div>

      <AdminDictEntryTable
        type={decodeURIComponent(type)}
        initialEntries={entries}
        actionColumnLabel={tCommon("actionColumnLabel")}
      />
    </div>
  );
}
