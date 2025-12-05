import { AdminNoticeTable } from "@/components/admin/admin-notice-table";
import { getTranslations } from "next-intl/server";
import {
  listNoticeStatuses,
  listNoticeTypes,
  listNotices,
} from "@/server/auth/notices";

export default async function NoticePage() {
  const [t, tPage, tCommon, notices, statusDicts, typeDicts] =
    await Promise.all([
      getTranslations("AdminColumns.notice"),
      getTranslations("AdminPages.notice"),
      getTranslations("AdminCommon"),
      listNotices({ page: 1, pageSize: 50 }),
      listNoticeStatuses(),
      listNoticeTypes(),
    ]);

  return (
    <AdminNoticeTable
      initialNotices={notices.items}
      statusOptions={statusDicts.map(dict => ({
        label: dict.label,
        value: dict.code,
        status: dict.status,
      }))}
      typeOptions={typeDicts.map(dict => ({
        label: dict.label,
        value: dict.code,
        status: dict.status,
      }))}
      labels={{
        columns: {
          id: t("id"),
          title: t("title"),
          type: t("type"),
          status: t("status"),
          creator: t("creator"),
          createdAt: t("createdAt"),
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
          title: {
            label: tPage("filters.title.label"),
            placeholder: tPage("filters.title.placeholder"),
          },
          type: {
            label: tPage("filters.type.label"),
            placeholder: tPage("filters.type.placeholder"),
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
