import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "o1",
    id: "10001",
    module: "用户管理",
    action: "新增",
    user: "Admin",
    dept: "技术中心",
    addr: "10.0.0.1",
    location: "上海",
    status: "成功",
    time: "2024-08-01 10:00",
    cost: "120ms",
  },
  {
    key: "o2",
    id: "10002",
    module: "角色管理",
    action: "删除",
    user: "Ops",
    dept: "运维部",
    addr: "10.0.0.2",
    location: "北京",
    status: "成功",
    time: "2024-08-02 12:10",
    cost: "98ms",
  },
];

export default async function OperLogPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.operlog"),
    getTranslations("AdminPages.operlog"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 120 },
    { accessorKey: "module", header: t("module"), width: 160 },
    { accessorKey: "action", header: t("action"), width: 120 },
    { accessorKey: "user", header: t("user"), width: 140 },
    { accessorKey: "dept", header: t("dept"), width: 160 },
    { accessorKey: "addr", header: t("addr"), width: 160 },
    { accessorKey: "location", header: t("location"), width: 160 },
    { accessorKey: "status", header: t("status"), width: 120 },
    { accessorKey: "time", header: t("time"), width: 180 },
    { accessorKey: "cost", header: t("cost"), width: 120 },
    {
      accessorKey: "actions",
      header: tCommon("actionColumnLabel"),
      width: 200,
    },
  ];
  const searchFields: SearchField[] = [
    {
      key: "module",
      label: tPage("filters.module.label"),
      placeholder: tPage("filters.module.placeholder"),
    },
    {
      key: "user",
      label: tPage("filters.user.label"),
      placeholder: tPage("filters.user.placeholder"),
    },
    {
      key: "status",
      label: tPage("filters.status.label"),
      placeholder: tPage("filters.status.placeholder"),
    },
  ];
  const formFields: ManagementField[] = [
    { key: "id", label: t("id"), placeholder: t("id") },
    { key: "module", label: t("module"), placeholder: t("module") },
    { key: "action", label: t("action"), placeholder: t("action") },
    { key: "user", label: t("user"), placeholder: t("user") },
    { key: "dept", label: t("dept"), placeholder: t("dept") },
    { key: "addr", label: t("addr"), placeholder: t("addr") },
    { key: "location", label: t("location"), placeholder: t("location") },
    {
      key: "status",
      label: t("status"),
      type: "select",
      options: [
        { label: "成功", value: "成功" },
        { label: "失败", value: "失败" },
      ],
      defaultValue: "成功",
    },
    { key: "time", label: t("time"), placeholder: t("time") },
    { key: "cost", label: t("cost"), placeholder: t("cost") },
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
            { label: "成功", value: "成功" },
            { label: "失败", value: "失败" },
          ],
        }}
        columnMinWidth={120}
      />
    </div>
  );
}
