import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "n1",
    id: "1",
    title: "周末升级维护",
    type: "通知",
    status: "已发布",
    creator: "系统管理员",
    createdAt: "2024-07-01 09:00",
  },
  {
    key: "n2",
    id: "2",
    title: "安全策略更新",
    type: "公告",
    status: "草稿",
    creator: "安全团队",
    createdAt: "2024-07-02 11:20",
  },
];

export default async function NoticePage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.notice"),
    getTranslations("AdminPages.notice"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 100 },
    { accessorKey: "title", header: t("title"), width: 200 },
    { accessorKey: "type", header: t("type"), width: 140 },
    { accessorKey: "status", header: t("status"), width: 120 },
    { accessorKey: "creator", header: t("creator"), width: 160 },
    { accessorKey: "createdAt", header: t("createdAt"), width: 180 },
    {
      accessorKey: "actions",
      header: tCommon("actionColumnLabel"),
      width: 200,
    },
  ];
  const searchFields: SearchField[] = [
    {
      key: "title",
      label: tPage("filters.title.label"),
      placeholder: tPage("filters.title.placeholder"),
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
    { key: "title", label: t("title"), placeholder: t("title") },
    { key: "type", label: t("type"), placeholder: t("type") },
    {
      key: "status",
      label: t("status"),
      type: "select",
      options: [
        { label: "已发布", value: "已发布" },
        { label: "草稿", value: "草稿" },
      ],
      defaultValue: "草稿",
    },
    { key: "creator", label: t("creator"), placeholder: t("creator") },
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
            { label: "已发布", value: "已发布" },
            { label: "草稿", value: "草稿" },
          ],
        }}
        columnMinWidth={120}
      />
    </div>
  );
}
