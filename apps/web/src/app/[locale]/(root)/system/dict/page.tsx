import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "d1",
    id: "1",
    name: "系统状态",
    type: "sys_status",
    status: "正常",
    remark: "启用/停用",
    createdAt: "2024-05-01 12:00",
  },
  {
    key: "d2",
    id: "2",
    name: "公告类型",
    type: "notice_type",
    status: "正常",
    remark: "通知/公告/提醒",
    createdAt: "2024-05-02 09:10",
  },
];

export default async function DictPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.dict"),
    getTranslations("AdminPages.dict"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 100 },
    { accessorKey: "name", header: t("name"), width: 180 },
    { accessorKey: "type", header: t("type"), width: 160 },
    { accessorKey: "status", header: t("status"), width: 120 },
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
      key: "type",
      label: tPage("filters.type.label"),
      placeholder: tPage("filters.type.placeholder"),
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
    { key: "type", label: t("type"), placeholder: t("type") },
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
