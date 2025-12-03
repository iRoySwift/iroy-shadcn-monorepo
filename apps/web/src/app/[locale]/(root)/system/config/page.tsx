import { getTranslations } from "next-intl/server";

import { ManagementField } from "@/components/admin/management-table";
import { SearchField } from "@/components/admin/search-box";
import { AdminConfigTable } from "@/components/admin/admin-config-table";
import { listConfigs } from "@/server/auth/configs";

export default async function ConfigPage() {
  const [configs, t, tPage, tCommon] = await Promise.all([
    listConfigs(),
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
    { key: "name", label: t("name"), placeholder: t("name"), required: true },
    {
      key: "keyName",
      label: t("keyName"),
      placeholder: t("keyName"),
      required: true,
    },
    {
      key: "keyValue",
      label: t("keyValue"),
      placeholder: t("keyValue"),
      required: true,
    },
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

      <AdminConfigTable
        columns={columns}
        initialConfigs={configs}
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
