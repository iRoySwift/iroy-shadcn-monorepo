import { SearchField } from "@/components/admin/search-box";
import { listMenus } from "@/server/auth/menus";
import { listDictionary } from "@/server/auth/dictionaries";
import { AdminMenuTable } from "@/components/admin/admin-menu-table";
import { getTranslations } from "next-intl/server";

export default async function MenuPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.menu"),
    getTranslations("AdminPages.menu"),
    getTranslations("AdminCommon"),
  ]);
  const menus = await listMenus();
  const visibleDict = await listDictionary("sys_menu_visible");
  const visibleOptions = visibleDict.map(item => ({
    label: item.label,
    value: item.id,
  }));
  const searchFields: SearchField[] = [
    {
      key: "name",
      label: tPage("filters.name.label"),
      placeholder: tPage("filters.name.placeholder"),
    },
    {
      key: "status",
      label: tPage("filters.status.label"),
      type: "select",
      options: visibleOptions,
      placeholder: tPage("filters.status.placeholder"),
    },
    {
      key: "type",
      label: tPage("filters.type.label"),
      placeholder: tPage("filters.type.placeholder"),
    },
  ];

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">{tPage("title")}</h1>
        <p className="text-muted-foreground">{tPage("description")}</p>
      </div>

      <AdminMenuTable
        initialMenus={menus}
        columnLabels={{
          name: t("name"),
          order: t("order"),
          path: t("path"),
          type: t("type"),
          visible: t("visible"),
          perm: t("perm"),
          icon: "图标",
          parent: "父级菜单",
        }}
        visibleOptions={visibleOptions}
        searchFields={searchFields}
        searchActions={{
          query: tCommon("actions.query"),
          reset: tCommon("actions.reset"),
        }}
        toolbarActions={{
          create: tCommon("actions.create"),
          export: tCommon("actions.export"),
        }}
        rowActionLabels={{
          edit: tPage("actions.edit"),
          delete: tPage("actions.delete"),
          actionColumnLabel: tCommon("actionColumnLabel"),
        }}
        entityName={tPage("title")}
      />
    </div>
  );
}
