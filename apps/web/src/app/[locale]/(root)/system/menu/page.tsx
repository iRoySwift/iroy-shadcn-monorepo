import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "menu1",
    name: "系统管理",
    order: "1",
    path: "/system",
    type: "目录",
    visible: "是",
    perm: "-",
    children: [
      {
        key: "menu1-1",
        name: "用户管理",
        order: "1",
        path: "/system/user",
        type: "菜单",
        visible: "是",
        perm: "system:user:list",
      },
      {
        key: "menu1-2",
        name: "角色管理",
        order: "2",
        path: "/system/role",
        type: "菜单",
        visible: "是",
        perm: "system:role:list",
      },
    ],
  },
];

export default async function MenuPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.menu"),
    getTranslations("AdminPages.menu"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "name", header: t("name"), width: 200 },
    { accessorKey: "order", header: t("order"), width: 120 },
    { accessorKey: "path", header: t("path"), width: 220 },
    { accessorKey: "type", header: t("type"), width: 140 },
    { accessorKey: "visible", header: t("visible"), width: 120 },
    { accessorKey: "perm", header: t("perm"), width: 200 },
    {
      accessorKey: "actions",
      header: tCommon("actionColumnLabel"),
      width: 200,
    },
  ];
  const searchFields: SearchField[] = [
    {
      key: "name",
      label: tPage("filters.name.label"),
      placeholder: tPage("filters.name.placeholder"),
    },
    {
      key: "status",
      label: tPage("filters.status.label"),
      placeholder: tPage("filters.status.placeholder"),
    },
    {
      key: "type",
      label: tPage("filters.type.label"),
      placeholder: tPage("filters.type.placeholder"),
    },
  ];
  const formFields: ManagementField[] = [
    { key: "name", label: t("name"), placeholder: t("name") },
    { key: "order", label: t("order"), placeholder: t("order") },
    { key: "path", label: t("path"), placeholder: t("path") },
    { key: "type", label: t("type"), placeholder: t("type") },
    {
      key: "visible",
      label: t("visible"),
      type: "select",
      options: [
        { label: "是", value: "是" },
        { label: "否", value: "否" },
      ],
      defaultValue: "是",
    },
    { key: "perm", label: t("perm"), placeholder: t("perm") },
  ];

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">{tPage("title")}</h1>
        <p className="text-muted-foreground">{tPage("description")}</p>
      </div>

      <ManagementTableClient
        columns={columns}
        initialRows={rows}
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
        formFields={formFields}
        entityName={tPage("title")}
        columnMinWidth={120}
        selectable={false}
        tree
      />
    </div>
  );
}
