"use client";

import { useMemo } from "react";
import { ManagementTableClient } from "./management-table-client";
import { ManagementField } from "./management-table";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { OperLogDTO } from "@/server/auth/oper-logs";

type StatusOption = { label: string; value: string; status?: string };

type Props = {
  initialLogs: OperLogDTO[];
  statusOptions: StatusOption[];
  labels: {
    columns: Record<string, string>;
    pageTitle: string;
    pageDescription: string;
    actions: Record<string, string>;
    filters: {
      module: { label: string; placeholder: string };
      user: { label: string; placeholder: string };
      status: { label: string; placeholder: string };
    };
  };
};

const formatTimestamp = (iso?: string) =>
  iso ? iso.replace("T", " ").replace("Z", "") : "";

const toRow = (log: OperLogDTO): DataTableRow => ({
  key: log.id,
  id: log.id,
  module: log.module,
  action: log.action,
  user: log.user,
  dept: log.dept ?? "",
  addr: log.addr ?? "",
  location: log.location ?? "",
  status: log.status,
  statusLabel: log.statusLabel ?? log.status,
  time: formatTimestamp(log.time),
  cost: log.cost ?? "",
});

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

export function AdminOperLogTable({
  initialLogs,
  statusOptions,
  labels,
}: Props) {
  const rows = useMemo(() => initialLogs.map(toRow), [initialLogs]);
  const statusSelectOptions = statusOptions
    .filter(option => (option.status ?? "active") === "active")
    .map(option => ({
      label: option.label,
      value: option.value,
    }));

  const columns: DataTableColumn[] = [
    { accessorKey: "id", header: labels.columns.id ?? "", width: 140 },
    { accessorKey: "module", header: labels.columns.module ?? "", width: 180 },
    { accessorKey: "action", header: labels.columns.action ?? "", width: 140 },
    { accessorKey: "user", header: labels.columns.user ?? "", width: 140 },
    { accessorKey: "dept", header: labels.columns.dept ?? "", width: 160 },
    { accessorKey: "addr", header: labels.columns.addr ?? "", width: 160 },
    {
      accessorKey: "location",
      header: labels.columns.location ?? "",
      width: 160,
    },
    {
      accessorKey: "status",
      header: labels.columns.status ?? "",
      width: 120,
      cell: row => (row.statusLabel as string) ?? row.status,
    },
    { accessorKey: "time", header: labels.columns.time ?? "", width: 180 },
    { accessorKey: "cost", header: labels.columns.cost ?? "", width: 120 },
    {
      key: "actions",
      header: labels.actions.actionColumnLabel ?? "",
      width: 180,
    },
  ];

  const searchFields: SearchField[] = [
    {
      key: "module",
      label: labels.filters.module.label ?? "",
      placeholder: labels.filters.module.placeholder,
    },
    {
      key: "user",
      label: labels.filters.user.label ?? "",
      placeholder: labels.filters.user.placeholder,
    },
    {
      key: "status",
      label: labels.filters.status.label ?? "",
      placeholder: labels.filters.status.placeholder,
    },
  ];

  const formFields: ManagementField[] = [
    { key: "module", label: labels.columns.module ?? "", required: true },
    { key: "action", label: labels.columns.action ?? "", required: true },
    { key: "user", label: labels.columns.user ?? "", required: true },
    { key: "dept", label: labels.columns.dept ?? "" },
    { key: "addr", label: labels.columns.addr ?? "" },
    { key: "location", label: labels.columns.location ?? "" },
    {
      key: "status",
      label: labels.columns.status ?? "",
      type: "select",
      options: statusSelectOptions,
      defaultValue: statusSelectOptions[0]?.value,
      required: true,
    },
    { key: "time", label: labels.columns.time ?? "" },
    { key: "cost", label: labels.columns.cost ?? "" },
  ];

  const createLog = async (values: Record<string, string>) => {
    if (!values.module || !values.action || !values.user) {
      throw new Error("模块、操作、用户为必填项");
    }
    const payload = {
      module: values.module,
      action: values.action,
      user: values.user,
      dept: values.dept,
      addr: values.addr,
      location: values.location,
      status: values.status || statusSelectOptions[0]?.value,
      time: values.time,
      cost: values.cost,
    };
    const data = await request("/api/admin/oper-logs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return toRow(data.data as OperLogDTO);
  };

  const updateLog = async (key: string, values: Record<string, string>) => {
    const payload = {
      module: values.module,
      action: values.action,
      user: values.user,
      dept: values.dept,
      addr: values.addr,
      location: values.location,
      status: values.status,
      time: values.time,
      cost: values.cost,
    };
    const data = await request(`/api/admin/oper-logs/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return toRow(data.data as OperLogDTO);
  };

  const deleteLogs = async (keys: Set<string>) => {
    await request("/api/admin/oper-logs", {
      method: "DELETE",
      body: JSON.stringify({ ids: Array.from(keys) }),
    });
  };

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">
          {labels.pageTitle ?? ""}
        </h1>
        <p className="text-muted-foreground">{labels.pageDescription ?? ""}</p>
      </div>

      <ManagementTableClient
        columns={columns}
        initialRows={rows}
        searchFields={searchFields}
        searchActions={{
          query: labels.actions.query ?? "",
          reset: labels.actions.reset ?? "",
        }}
        toolbarActions={{
          create: labels.actions.create ?? "",
          bulkUpdate: labels.actions.bulkUpdate ?? "",
          bulkDelete: labels.actions.bulkDelete ?? "",
          export: labels.actions.export ?? "",
        }}
        rowActionLabels={{
          edit: labels.actions.edit ?? "",
          delete: labels.actions.delete ?? "",
          actionColumnLabel: labels.actions.actionColumnLabel ?? "",
        }}
        formFields={formFields}
        entityName={labels.pageTitle ?? ""}
        bulkUpdateField={{
          key: "status",
          label: labels.columns.status,
          type: "select",
          options: statusSelectOptions,
          defaultValue: statusSelectOptions[0]?.value,
        }}
        columnMinWidth={120}
        onCreateRow={createLog}
        onUpdateRow={updateLog}
        onDeleteRows={deleteLogs}
        onBulkUpdateRows={async (keys, value) => {
          for (const key of keys) {
            await updateLog(key, { status: value });
          }
        }}
      />
    </div>
  );
}
