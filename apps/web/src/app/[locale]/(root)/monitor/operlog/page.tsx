import { AdminOperLogTable } from "@/components/admin/admin-operlog-table";
import { getTranslations } from "next-intl/server";
import { listOperLogs, listOperStatuses } from "@/server/auth/oper-logs";

export default async function OperLogPage() {
  const [t, tPage, tCommon, logs, statusDicts] = await Promise.all([
    getTranslations("AdminColumns.operlog"),
    getTranslations("AdminPages.operlog"),
    getTranslations("AdminCommon"),
    listOperLogs({ page: 1, pageSize: 50 }),
    listOperStatuses(),
  ]);

  return (
    <AdminOperLogTable
      initialLogs={logs.items}
      statusOptions={statusDicts.map(dict => ({
        label: dict.label,
        value: dict.code,
        status: dict.status,
      }))}
      labels={{
        columns: {
          id: t("id"),
          module: t("module"),
          action: t("action"),
          user: t("user"),
          dept: t("dept"),
          addr: t("addr"),
          location: t("location"),
          status: t("status"),
          time: t("time"),
          cost: t("cost"),
        },
        pageTitle: tPage("title"),
        pageDescription: tPage("description"),
        actions: {
          edit: tPage("actions.edit"),
          delete: tPage("actions.delete"),
          create: tCommon("actions.create"),
          bulkUpdate: tCommon("actions.bulkUpdate"),
          bulkDelete: tCommon("actions.bulkDelete"),
          export: tCommon("actions.export"),
          query: tCommon("actions.query"),
          reset: tCommon("actions.reset"),
          actionColumnLabel: tCommon("actionColumnLabel"),
        },
        filters: {
          module: {
            label: tPage("filters.module.label"),
            placeholder: tPage("filters.module.placeholder"),
          },
          user: {
            label: tPage("filters.user.label"),
            placeholder: tPage("filters.user.placeholder"),
          },
          status: {
            label: tPage("filters.status.label"),
            placeholder: tPage("filters.status.placeholder"),
          },
        },
      }}
    />
  );
}
