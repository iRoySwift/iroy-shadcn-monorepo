import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "1",
    id: "10001",
    name: "王小明",
    dept: "技术中心",
    mobile: "13800000001",
    status: "正常",
    createdAt: "2024-10-21 10:00",
  },
  {
    key: "2",
    id: "10002",
    name: "李晓梅",
    dept: "产品部",
    mobile: "13800000002",
    status: "停用",
    createdAt: "2024-10-19 14:12",
  },
];

export default async function UserPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.user"),
    getTranslations("AdminPages.user"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 120 },
    { accessorKey: "name", header: t("name"), width: 160 },
    { accessorKey: "dept", header: t("dept"), width: 160 },
    { accessorKey: "mobile", header: t("mobile"), width: 170 },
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
      key: "dept",
      label: tPage("filters.dept.label"),
      placeholder: tPage("filters.dept.placeholder"),
    },
    {
      key: "mobile",
      label: tPage("filters.mobile.label"),
      placeholder: tPage("filters.mobile.placeholder"),
    },
  ];
  const formFields: ManagementField[] = [
    {
      key: "id",
      label: t("id"),
      placeholder: t("id"),
    },
    {
      key: "name",
      label: t("name"),
      placeholder: tPage("filters.name.placeholder"),
    },
    {
      key: "dept",
      label: t("dept"),
      placeholder: tPage("filters.dept.placeholder"),
    },
    {
      key: "mobile",
      label: t("mobile"),
      placeholder: tPage("filters.mobile.placeholder"),
    },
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
        bulkResetLabel={tPage("actions.resetPwd")}
        rowResetLabel={tPage("actions.resetPwd")}
        rowActionLabels={{
          edit: tPage("actions.edit"),
          delete: tPage("actions.delete"),
          resetPwd: tPage("actions.resetPwd"),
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
