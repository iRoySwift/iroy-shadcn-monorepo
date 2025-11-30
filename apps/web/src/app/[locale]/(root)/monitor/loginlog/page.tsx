import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "l1",
    id: "5001",
    loginName: "admin",
    address: "10.0.0.1",
    location: "上海",
    browser: "Chrome",
    os: "macOS",
    status: "成功",
    message: "登录成功",
    time: "2024-08-02 08:20",
  },
  {
    key: "l2",
    id: "5002",
    loginName: "ops",
    address: "10.0.0.5",
    location: "北京",
    browser: "Edge",
    os: "Windows",
    status: "失败",
    message: "密码错误",
    time: "2024-08-02 09:10",
  },
];

export default async function LoginLogPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.loginlog"),
    getTranslations("AdminPages.loginlog"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 120 },
    { accessorKey: "loginName", header: t("loginName"), width: 140 },
    { accessorKey: "address", header: t("address"), width: 140 },
    { accessorKey: "location", header: t("location"), width: 140 },
    { accessorKey: "browser", header: t("browser"), width: 140 },
    { accessorKey: "os", header: t("os"), width: 120 },
    { accessorKey: "status", header: t("status"), width: 120 },
    { accessorKey: "message", header: t("message"), width: 200 },
    { accessorKey: "time", header: t("time"), width: 180 },
    {
      accessorKey: "actions",
      header: tCommon("actionColumnLabel"),
      width: 200,
    },
  ];
  const searchFields: SearchField[] = [
    {
      key: "loginName",
      label: tPage("filters.loginName.label"),
      placeholder: tPage("filters.loginName.placeholder"),
    },
    {
      key: "status",
      label: tPage("filters.status.label"),
      placeholder: tPage("filters.status.placeholder"),
    },
    {
      key: "browser",
      label: tPage("filters.browser.label"),
      placeholder: tPage("filters.browser.placeholder"),
    },
  ];
  const formFields: ManagementField[] = [
    { key: "id", label: t("id"), placeholder: t("id") },
    { key: "loginName", label: t("loginName"), placeholder: t("loginName") },
    { key: "address", label: t("address"), placeholder: t("address") },
    { key: "location", label: t("location"), placeholder: t("location") },
    { key: "browser", label: t("browser"), placeholder: t("browser") },
    { key: "os", label: t("os"), placeholder: t("os") },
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
    { key: "message", label: t("message"), placeholder: t("message") },
    { key: "time", label: t("time"), placeholder: t("time") },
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
