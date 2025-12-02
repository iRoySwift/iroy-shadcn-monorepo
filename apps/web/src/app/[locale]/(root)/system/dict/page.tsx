import { AdminDictTypeTable } from "@/components/admin/admin-dict-type-table";
import { listDictionaryTypes } from "@/server/auth/dictionaries";
import { getTranslations } from "next-intl/server";

export default async function DictPage() {
  const [, tPage] = await Promise.all([
    getTranslations("AdminColumns.dict"),
    getTranslations("AdminPages.dict"),
  ]);
  const types = await listDictionaryTypes();

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">{tPage("title")}</h1>
        <p className="text-muted-foreground">
          {tPage("description")}（点击某一行进入字典数据管理）
        </p>
      </div>

      <AdminDictTypeTable initialTypes={types} />
    </div>
  );
}
