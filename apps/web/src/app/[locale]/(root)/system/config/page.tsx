import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "c1",
    id: "1",
    name: "默认主题",
    keyName: "sys.theme",
    keyValue: "dark",
    system: "是",
    remark: "全局主题模式",
    createdAt: "2024-06-10 08:00",
  },
  {
    key: "c2",
    id: "2",
    name: "登录失败锁定",
    keyName: "sys.login.lock",
    keyValue: "5",
    system: "否",
    remark: "失败 5 次锁定",
    createdAt: "2024-06-12 10:30",
  },
];

export default async function ConfigPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.config"),
    getTranslations("AdminPages.config"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 100 },
    { accessorKey: "name", header: t("name"), width: 160 },
    { accessorKey: "keyName", header: t("keyName"), width: 180 },
    { accessorKey: "keyValue", header: t("keyValue"), width: 160 },
    { accessorKey: "system", header: t("system"), width: 120 },
    { accessorKey: "remark", header: t("remark"), width: 200 },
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
      key: "keyName",
      label: tPage("filters.keyName.label"),
      placeholder: tPage("filters.keyName.placeholder"),
    },
    {
      key: "system",
      label: tPage("filters.system.label"),
      placeholder: tPage("filters.system.placeholder"),
    },
  ];
  const formFields: ManagementField[] = [
    { key: "id", label: t("id"), placeholder: t("id") },
    { key: "name", label: t("name"), placeholder: t("name") },
    { key: "keyName", label: t("keyName"), placeholder: t("keyName") },
    { key: "keyValue", label: t("keyValue"), placeholder: t("keyValue") },
    {
      key: "system",
      label: t("system"),
      type: "select",
      options: [
        { label: "是", value: "是" },
        { label: "否", value: "否" },
      ],
      defaultValue: "否",
    },
    { key: "remark", label: t("remark"), placeholder: t("remark") },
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
          key: "keyValue",
          label: t("keyValue"),
          placeholder: t("keyValue"),
        }}
        columnMinWidth={120}
      />
    </div>
  );
}
