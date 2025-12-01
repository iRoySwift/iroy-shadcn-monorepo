import { ManagementField } from "@/components/admin/management-table";
import { SearchField } from "@/components/admin/search-box";
import { RoleTable } from "@/components/admin/role-table";
import { getTranslations } from "next-intl/server";
import { listRoles } from "@/server/auth/roles";

export default async function RolePage() {
  const roles = await listRoles();
  const [t, tPage, tCommon] = await Promise.all([
    getTranslations("AdminColumns.role"),
    getTranslations("AdminPages.role"),
    getTranslations("AdminCommon"),
  ]);
  const columns = [
    { accessorKey: "id", header: t("id"), width: 100 },
    { accessorKey: "name", header: t("name"), width: 160 },
    { accessorKey: "roleKey", header: t("key"), width: 180 },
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
      key: "roleKey",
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
    { key: "name", label: t("name"), placeholder: t("name") },
    { key: "roleKey", label: t("key"), placeholder: t("key") },
    { key: "scope", label: t("scope"), placeholder: t("scope") },
    { key: "order", label: t("order"), placeholder: t("order") },
    {
      key: "status",
      label: t("status"),
      type: "select",
      options: [
        { label: "正常", value: "active" },
        { label: "停用", value: "disabled" },
      ],
      defaultValue: "active",
    },
  ];

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">{tPage("title")}</h1>
        <p className="text-muted-foreground">{tPage("description")}</p>
      </div>

      <RoleTable
        initialRoles={roles}
        columns={columns}
        searchFields={searchFields}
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
            { label: "正常", value: "active" },
            { label: "停用", value: "disabled" },
          ],
          defaultValue: "active",
        }}
        columnMinWidth={120}
      />
    </div>
  );
}
