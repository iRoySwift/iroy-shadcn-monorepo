import { ManagementField } from "@/components/admin/management-table";
import { ManagementTableClient } from "@/components/admin/management-table-client";
import { DataTableRow } from "@/components/admin/data-table";
import { SearchField } from "@/components/admin/search-box";
import { getTranslations } from "next-intl/server";

const rows: DataTableRow[] = [
  {
    key: "group",
    name: "集团",
    order: "1",
    status: "正常",
    createdAt: "2024-01-01",
    children: [
      {
        key: "company1",
        name: "华北分公司",
        order: "1-1",
        status: "正常",
        createdAt: "2024-02-01",
        children: [
          {
            key: "dept1",
            name: "技术部",
            order: "1-1-1",
            status: "正常",
            createdAt: "2024-02-15",
          },
        ],
      },
      {
        key: "company2",
        name: "华南分公司",
        order: "1-2",
        status: "正常",
        createdAt: "2024-03-01",
      },
    ],
  },
];

export default async function DeptPage() {
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.dept"),
    getTranslations("AdminPages.dept"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "name", header: t("name"), width: 200 },
    { accessorKey: "order", header: t("order"), width: 140 },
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
      key: "status",
      label: tPage("filters.status.label"),
      placeholder: tPage("filters.status.placeholder"),
    },
  ];
  const formFields: ManagementField[] = [
    { key: "name", label: t("name"), placeholder: t("name") },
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
    { key: "createdAt", label: t("createdAt"), placeholder: t("createdAt") },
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
