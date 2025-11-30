import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    id: "1",
    name: "管理员",
    key: "admin",
    scope: "全部数据",
    order: "1",
    status: "正常",
    createdAt: "2024-10-01 08:00",
  },
  {
    id: "2",
    name: "运营",
    key: "ops",
    scope: "本部门",
    order: "2",
    status: "正常",
    createdAt: "2024-10-05 12:22",
  },
];

export default async function RolePage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.role"),
    getTranslations("AdminPages.role"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 100 },
    { accessorKey: "name", header: t("name"), width: 160 },
    { accessorKey: "key", header: t("key"), width: 140 },
    { accessorKey: "scope", header: t("scope"), width: 140 },
    { accessorKey: "order", header: t("order"), width: 100 },
    { accessorKey: "status", header: t("status"), width: 120 },
    { accessorKey: "createdAt", header: t("createdAt"), width: 180 },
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
      key: "key",
      label: tPage("filters.key.label"),
      placeholder: tPage("filters.key.placeholder"),
    },
    {
      key: "status",
      label: tPage("filters.status.label"),
      placeholder: tPage("filters.status.placeholder"),
    },
  ];
  const formFields: ManagementField[] = [
    { key: "id", label: t("id"), placeholder: t("id") },
    { key: "name", label: t("name"), placeholder: t("name") },
    { key: "key", label: t("key"), placeholder: t("key") },
    { key: "scope", label: t("scope"), placeholder: t("scope") },
    { key: "order", label: t("order"), placeholder: t("order") },
    {
      key: "status",
      label: t("status"),
      type: "select",
      options: [
        { label: "正常", value: "正常" },
        { label: "停用", value: "停用" },
      ],
      defaultValue: "正常",
    },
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
          bulkUpdate: tCommon("actions.bulkUpdate"),
          bulkDelete: tCommon("actions.bulkDelete"),
          export: tCommon("actions.export"),
        }}
        rowActionLabels={{
          edit: tPage("actions.edit"),
          delete: tPage("actions.delete"),
          actionColumnLabel: tCommon("actionColumnLabel"),
        }}
        formFields={formFields}
        entityName={tPage("title")}
        bulkUpdateField={{
          key: "status",
          label: t("status"),
          type: "select",
          options: [
            { label: "正常", value: "正常" },
            { label: "停用", value: "停用" },
          ],
        }}
        columnMinWidth={120}
      />
    </div>
  );
}
