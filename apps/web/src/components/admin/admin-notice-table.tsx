"use client";

import { useMemo } from "react";
import { ManagementTableClient } from "./management-table-client";
import { ManagementField } from "./management-table";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { NoticeDTO } from "@/server/auth/notices";

type StatusOption = { label: string; value: string; status?: string };
type TypeOption = { label: string; value: string; status?: string };

type Props = {
  initialNotices: NoticeDTO[];
  statusOptions: StatusOption[];
  typeOptions: TypeOption[];
  labels: {
    columns: Record<string, string>;
    pageTitle: string;
    pageDescription: string;
    actions: Record<string, string>;
    filters: {
      title: { label: string; placeholder: string };
      type: { label: string; placeholder: string };
      status: { label: string; placeholder: string };
    };
  };
};

const formatTimestamp = (iso?: string) =>
  iso ? iso.replace("T", " ").replace("Z", "") : "";

const toRow = (notice: NoticeDTO): DataTableRow => ({
  key: notice.id,
  id: notice.id,
  title: notice.title,
  type: notice.type,
  status: notice.status,
  statusLabel: notice.statusLabel ?? notice.status,
  creator: notice.createdBy ?? "",
  createdAt: formatTimestamp(notice.createdAt),
});

// Shared fetch helper for CRUD calls with error translation.
const request = async (
  url: string,
  init?: RequestInit & { method?: "GET" | "POST" | "PUT" | "DELETE" }
) => {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data?.message ||
      (res.status === 401
        ? "未登录或登录已过期"
        : res.status === 403
          ? "无权限执行该操作"
          : "请求失败");
    throw new Error(message);
  }
  return data;
};

export function AdminNoticeTable({
  initialNotices,
  statusOptions,
  typeOptions,
  labels,
}: Props) {
  const rows = useMemo(() => initialNotices.map(toRow), [initialNotices]);
  const statusSelectOptions = statusOptions
    .filter(option => (option.status ?? "active") === "active")
    .map(option => ({
      label: option.label,
      value: option.value,
    }));
  const typeSelectOptions = typeOptions
    .filter(option => (option.status ?? "active") === "active")
    .map(option => ({
      label: option.label,
      value: option.value,
    }));

  const columns: DataTableColumn[] = [
    { accessorKey: "id", header: labels.columns.id, width: 120 },
    { accessorKey: "title", header: labels.columns.title, width: 220 },
    { accessorKey: "type", header: labels.columns.type, width: 140 },
    {
      accessorKey: "status",
      header: labels.columns.status,
      width: 140,
      cell: row => (row.statusLabel as string) ?? row.status,
    },
    { accessorKey: "creator", header: labels.columns.creator, width: 160 },
    { accessorKey: "createdAt", header: labels.columns.createdAt, width: 180 },
    { key: "actions", header: labels.actions.actionColumnLabel, width: 180 },
  ];

  const searchFields: SearchField[] = [
    {
      key: "title",
      label: labels.filters.title.label,
      placeholder: labels.filters.title.placeholder,
    },
    {
      key: "type",
      label: labels.filters.type.label,
      placeholder: labels.filters.type.placeholder,
    },
    {
      key: "status",
      label: labels.filters.status.label,
      placeholder: labels.filters.status.placeholder,
    },
  ];

  const formFields: ManagementField[] = [
    { key: "title", label: labels.columns.title, required: true },
    {
      key: "type",
      label: labels.columns.type,
      type: "select",
      options: typeSelectOptions,
      defaultValue: typeSelectOptions[0]?.value,
      required: true,
    },
    {
      key: "status",
      label: labels.columns.status,
      type: "select",
      options: statusSelectOptions,
      defaultValue: statusSelectOptions[0]?.value,
      required: true,
    },
    {
      key: "content",
      label: "内容",
      placeholder: "请输入公告内容",
    },
  ];

  // Create handler sends new notice payload.
  const createNotice = async (values: Record<string, string>) => {
    if (!values.title) {
      throw new Error("公告标题必填");
    }
    const payload = {
      title: values.title,
      type: values.type || typeSelectOptions[0]?.value || "notice",
      status: values.status || statusSelectOptions[0]?.value,
      content: values.content,
    };
    const data = await request("/api/admin/notices", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return toRow(data.data as NoticeDTO);
  };

  // Update handler for inline edits.
  const updateNoticeRow = async (
    key: string,
    values: Record<string, string>
  ) => {
    const payload = {
      title: values.title,
      type: values.type,
      status: values.status,
      content: values.content,
    };
    const data = await request(`/api/admin/notices/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return toRow(data.data as NoticeDTO);
  };

  // Delete multiple notices via bulk API.
  const deleteNoticeRows = async (keys: Set<string>) => {
    await request("/api/admin/notices", {
      method: "DELETE",
      body: JSON.stringify({ ids: Array.from(keys) }),
    });
  };

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">{labels.pageTitle}</h1>
        <p className="text-muted-foreground">{labels.pageDescription}</p>
      </div>

      <ManagementTableClient
        columns={columns}
        initialRows={rows}
        searchFields={searchFields}
        searchActions={{
          query: labels.actions.query,
          reset: labels.actions.reset,
        }}
        toolbarActions={{
          create: labels.actions.create,
          bulkDelete: labels.actions.bulkDelete,
          bulkUpdate: labels.actions.bulkUpdate,
          export: labels.actions.export,
        }}
        rowActionLabels={{
          edit: labels.actions.edit,
          delete: labels.actions.delete,
          actionColumnLabel: labels.actions.actionColumnLabel,
        }}
        formFields={formFields}
        entityName={labels.pageTitle}
        bulkUpdateField={{
          key: "status",
          label: labels.columns.status,
          type: "select",
          options: statusSelectOptions,
          defaultValue: statusSelectOptions[0]?.value,
        }}
        columnMinWidth={120}
        onCreateRow={createNotice}
        onUpdateRow={updateNoticeRow}
        onDeleteRows={deleteNoticeRows}
        onBulkUpdateRows={async (keys, value) => {
          for (const key of keys) {
            await updateNoticeRow(key, { status: value });
          }
        }}
      />
    </div>
  );
}
