"use client";

import { useMemo, useState } from "react";
import { ManagementTableClient } from "./management-table-client";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { ManagementField } from "./management-table";
import type { AdminDictionary } from "@/server/auth/dictionaries";

type Props = {
  type: string;
  initialEntries: AdminDictionary[];
  actionColumnLabel: string;
};

const statusLabel = (status?: string) =>
  status === "disabled" ? "停用" : "正常";

const toRow = (entry: AdminDictionary): DataTableRow => ({
  key: entry.id,
  id: entry.id,
  code: entry.code,
  label: entry.label,
  status: entry.status,
  statusLabel: statusLabel(entry.status),
  order: entry.order,
  createdAt: entry.createdAt.toISOString().replace("T", " ").replace("Z", ""),
});

export function AdminDictEntryTable({
  type,
  initialEntries,
  actionColumnLabel,
}: Props) {
  const [entries, setEntries] = useState<AdminDictionary[]>(initialEntries);
  const rows = useMemo(() => entries.map(toRow), [entries]);

  const columns: DataTableColumn[] = [
    { accessorKey: "code", header: "编码", width: 160 },
    { accessorKey: "label", header: "名称", width: 200 },
    {
      accessorKey: "status",
      header: "状态",
      width: 120,
      cell: row => statusLabel(String(row.status)),
    },
    { accessorKey: "order", header: "排序", width: 100 },
    { accessorKey: "createdAt", header: "创建时间", width: 200 },
    { accessorKey: "actions", header: actionColumnLabel, width: 180 },
  ];

  const searchFields: SearchField[] = [
    { key: "code", label: "编码", placeholder: "输入编码" },
    { key: "label", label: "名称", placeholder: "输入名称" },
  ];

  const formFields: ManagementField[] = [
    { key: "code", label: "编码", placeholder: "如: active", required: true },
    { key: "label", label: "名称", placeholder: "如: 启用", required: true },
    {
      key: "status",
      label: "状态",
      type: "select",
      options: [
        { label: "正常", value: "active" },
        { label: "停用", value: "disabled" },
      ],
      defaultValue: "active",
    },
    {
      key: "order",
      label: "排序",
      placeholder: "1",
      defaultValue: "1",
    },
  ];

  const request = async (
    url: string,
    init?: RequestInit & { method?: "POST" | "PUT" | "DELETE" }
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

  const refresh = async () => {
    const data = await request(
      `/api/admin/dicts?type=${encodeURIComponent(type)}`
    );
    const next = (data?.data ?? []) as AdminDictionary[];
    setEntries(next);
    return next;
  };

  const createEntry = async (values: Record<string, string>) => {
    if (!values.code?.trim() || !values.label?.trim()) {
      throw new Error("编码和名称必填");
    }
    const payload = {
      type,
      code: values.code.trim(),
      label: values.label.trim(),
      status: (values.status as AdminDictionary["status"]) ?? "active",
      order: Number.isFinite(Number(values.order)) ? Number(values.order) : 1,
    };
    const data = await request("/api/admin/dicts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    await refresh();
    return toRow(data.data as AdminDictionary);
  };

  const updateEntry = async (key: string, values: Record<string, string>) => {
    const payload: Record<string, unknown> = {
      type,
      code: values.code?.trim(),
      label: values.label?.trim(),
      status: values.status as AdminDictionary["status"],
    };
    if (values.order !== undefined) {
      const orderValue = Number(values.order);
      if (Number.isFinite(orderValue)) {
        payload.order = orderValue;
      }
    }
    const data = await request(`/api/admin/dicts/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    await refresh();
    return toRow(data.data as AdminDictionary);
  };

  const deleteEntries = async (keys: Set<string>) => {
    for (const key of keys) {
      await request(`/api/admin/dicts/${key}`, { method: "DELETE" });
    }
    await refresh();
  };

  return (
    <ManagementTableClient
      columns={columns}
      initialRows={rows}
      searchFields={searchFields}
      toolbarActions={{
        create: "新增",
        bulkUpdate: "批量修改状态",
        bulkDelete: "批量删除",
        export: "导出",
      }}
      rowActionLabels={{
        edit: "编辑",
        delete: "删除",
        actionColumnLabel,
      }}
      formFields={formFields}
      entityName={`字典：${type}`}
      bulkUpdateField={{
        key: "status",
        label: "状态",
        type: "select",
        options: [
          { label: "正常", value: "active" },
          { label: "停用", value: "disabled" },
        ],
      }}
      columnMinWidth={120}
      onCreateRow={createEntry}
      onUpdateRow={updateEntry}
      onDeleteRows={deleteEntries}
    />
  );
}
